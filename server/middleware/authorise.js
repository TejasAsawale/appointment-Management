import jwt from 'jsonwebtoken';
import redisClient from '../config/redis.js';

const authorise = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: "Access denied. No token provided." });
        }

        const token = authHeader.split(' ')[1];

        // 1. Check if token is blacklisted in Redis (from a Logout action)
        const isBlacklisted = await redisClient.get(`blacklist_${token}`);
        if (isBlacklisted) {
            return res.status(401).json({ message: "Token invalidated. Please login again." });
        }

        // 2. Verify JWT using the ACCESS_TOKEN_SECRET
        jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, decoded) => {
            if (err) {
                // If it's expired, the frontend interceptor will catch this 403
                return res.status(403).json({ message: "Access token expired or invalid" });
            }

            // 3. Attach user data to request
            req.userId = decoded.id; 
            next();
        });
    } catch (error) {
        console.error("Auth Middleware Error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export default authorise;