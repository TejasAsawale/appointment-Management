import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.GMAIL_USER, // Your gmail
        pass: process.env.GMAIL_PASS  // Your App Password
    }
});

export const sendMagicLink = async (email, link) => {
    const mailOptions = {
        from: process.env.GMAIL_USER,
        to: email,
        subject: 'Your Magic Login Link - ZenPoint',
        html: `
            <h1>Login to ZenPoint</h1>
            <p>Click the button below to reset your password or login.</p>
            <a href="${link}" style="padding: 10px 20px; background: #007bff; color: white; text-decoration: none; border-radius: 5px;">
                Reset Password
            </a>
            <p>This link expires in 15 minutes.</p>
        `
    };

    return transporter.sendMail(mailOptions);
};