import Patient from '../models/patientModel.js';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import redisClient from '../config/redis.js';
import { sendMagicLink } from '../config/mailer.js';

// Helper function to generate both tokens
const generateTokens = (id) => {
    const accessToken = jwt.sign({ id }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '15m' });
    const refreshToken = jwt.sign({ id }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: '7d' });
    return { accessToken, refreshToken };
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const patient = await Patient.findOne({ email });

        if (!patient || !(await patient.comparePassword(password))) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const { accessToken, refreshToken } = generateTokens(patient._id);

        // 1. Store Refresh Token in Redis (Security control)
        await redisClient.setEx(`refresh_token:${patient._id}`, 7 * 24 * 60 * 60, refreshToken);

        // 2. Set Refresh Token as a secure HttpOnly cookie
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', // true in production
            sameSite: 'Strict',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        // 3. Send Access Token and user info to frontend
        res.status(200).json({ 
            accessToken, 
            patient: { name: patient.name, email: patient.email } 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const refreshToken = async (req, res) => {
    try {
        const token = req.cookies.refreshToken;
        if (!token) return res.status(401).json({ message: "No refresh token" });

        // Verify the token
        const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
        
        // Check if token exists in Redis (to handle forced logouts)
        const storedToken = await redisClient.get(`refresh_token:${decoded.id}`);
        if (storedToken !== token) {
            return res.status(403).json({ message: "Invalid refresh token session" });
        }

        // Generate a new access token
        const accessToken = jwt.sign({ id: decoded.id }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '15m' });

        res.status(200).json({ accessToken });
    } catch (error) {
        res.status(403).json({ message: "Refresh token expired or invalid" });
    }
};

export const logout = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        const accessToken = authHeader?.split(' ')[1];
        const refreshToken = req.cookies.refreshToken;

        // 1. Blacklist the Access Token in Redis
        if (accessToken) {
            const decoded = jwt.decode(accessToken);
            const expiry = decoded.exp - Math.floor(Date.now() / 1000);
            if (expiry > 0) {
                await redisClient.setEx(`blacklist_${accessToken}`, expiry, 'true');
            }
        }

        // 2. Remove Refresh Token from Redis
        if (refreshToken) {
            const decoded = jwt.decode(refreshToken);
            await redisClient.del(`refresh_token:${decoded.id}`);
        }

        // 3. Clear the cookie
        res.clearCookie('refreshToken');
        
        res.status(200).json({ message: "Logged out successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const patient = await Patient.findOne({ email });

        if (!patient) return res.status(404).json({ message: "User not found" });

        const resetToken = crypto.randomBytes(32).toString('hex');
        patient.resetToken = resetToken;
        patient.resetTokenExpiry = Date.now() + 15 * 60 * 1000;
        await patient.save();

        const link = `http://localhost:5173/reset-password/${resetToken}`;
        await sendMagicLink(email, link);

        res.status(200).json({ message: "Magic link sent to your email" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};