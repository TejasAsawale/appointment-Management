import React, { useState } from 'react';
import axios from 'axios';
import './ForgotPassword.css';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [msg, setMsg] = useState('');

    const handleSendLink = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/forgot-password', { email });
            setMsg('Magic Link sent to your Gmail!');
        } catch (err) {
            setMsg('Error sending link. Please try again.');
        }
    };

    return (
        <div className="forgot-container">
            <div className="forgot-card">
                <h3>Reset Password</h3>
                <p>Enter your email to receive a secure link.</p>
                <form onSubmit={handleSendLink}>
                    <input
                        type="email"
                        placeholder="example@gmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <button type="submit">Send Magic Link</button>
                </form>
                {msg && <p className="status-msg">{msg}</p>}
            </div>
        </div>
    );
};

export default ForgotPassword;