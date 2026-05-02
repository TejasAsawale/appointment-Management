import Patient from '../models/patientModel.js';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import redisClient from '../config/redis.js';
import { sendMagicLink } from '../config/mailer.js';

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
        await redisClient.setEx(`refresh_token:${patient._id}`, 7 * 24 * 60 * 60, refreshToken);
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'Strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
        res.status(200).json({ accessToken, patient: { name: patient.name, email: patient.email } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const refreshToken = async (req, res) => {
    try {
        const token = req.cookies.refreshToken;
        if (!token) return res.status(401).json({ message: "No refresh token" });
        const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
        const storedToken = await redisClient.get(`refresh_token:${decoded.id}`);
        if (storedToken !== token) {
            await redisClient.del(`refresh_token:${decoded.id}`);
            return res.status(403).json({ message: "Token reuse detected. Please log in again." });
        }
        const { accessToken, refreshToken: newRefreshToken } = generateTokens(decoded.id);
        await redisClient.setEx(`refresh_token:${decoded.id}`, 7 * 24 * 60 * 60, newRefreshToken);
        res.cookie('refreshToken', newRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'Strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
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
        if (accessToken) {
            const decoded = jwt.decode(accessToken);
            const expiry = decoded.exp - Math.floor(Date.now() / 1000);
            if (expiry > 0) {
                await redisClient.setEx(`blacklist_${accessToken}`, expiry, 'true');
            }
        }
        if (refreshToken) {
            const decoded = jwt.decode(refreshToken);
            if (decoded?.id) await redisClient.del(`refresh_token:${decoded.id}`);
        }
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
        if (!patient) return res.status(200).json({ message: "If that email exists, a reset link has been sent" });
        const resetToken = crypto.randomBytes(32).toString('hex');
        patient.resetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
        patient.resetTokenExpiry = Date.now() + 15 * 60 * 1000;
        await patient.save();
        const link = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
        await sendMagicLink(email, link);
        res.status(200).json({ message: "If that email exists, a reset link has been sent" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};