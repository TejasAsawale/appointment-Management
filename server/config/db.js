import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// Use the "export" keyword directly before the function
export const connectDB = async () => {
    try {
        // Note: Ensure your .env variable is named DB_URL
        await mongoose.connect(process.env.DB_URL);
        console.log("✅ MongoDB Connected Successfully...");
    } catch (error) {
        console.error("❌ MongoDB Connection Error:", error.message);
        process.exit(1);
    }
};