import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './ResetPassword.css';

const ResetPassword = () => {
    const { token } = useParams();
    const [newPassword, setNewPassword] = useState('');
    const [msg, setMsg] = useState('');
    const navigate = useNavigate();

    const handleReset = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`/api/reset-password/${token}`, { password: newPassword });
            setMsg('Password updated! Redirecting to login...');
            setTimeout(() => navigate('/login'), 3000);
        } catch (err) {
            setMsg('Link expired or invalid.');
        }
    };

    return (
        <div className="reset-container">
            <form className="reset-card" onSubmit={handleReset}>
                <h3>New Password</h3>
                <input
                    type="password"
                    placeholder="Enter new password"
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                />
                <button type="submit">Update Password</button>
                {msg && <p>{msg}</p>}
            </form>
        </div>
    );
};

export default ResetPassword;