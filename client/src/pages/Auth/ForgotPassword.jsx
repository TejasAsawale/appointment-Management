import { useState } from 'react';
import axios from 'axios';
import './ForgotPassword.css';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            // Logic: Send request to your Express server via the Vite proxy
            const response = await axios.post('/api/auth/forgot-password', { email });
            setMessage("Success! Check your Gmail for the reset link.");
        } catch (err) {
            setMessage(err.response?.data?.message || "Something went wrong. Try again.");
        } finally {
            setLoading(false);
        }
    };

    // Logic: Show Skeleton while loading
    if (loading) {
        return (
            <div className="auth-page">
                <div className="auth-card">
                    <div className="skeleton skeleton-title"></div>
                    <div className="skeleton skeleton-field"></div>
                    <div className="skeleton skeleton-field"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-page">
            <div className="auth-card">
                <h2>Forgot Password</h2>
                <p>Enter your email to receive a magic reset link.</p>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Email Address</label>
                        <input
                            type="email"
                            className="auth-input"
                            placeholder="name@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="btn-submit">
                        Send Reset Link
                    </button>
                </form>

                {message && <p className="status-message">{message}</p>}
            </div>
        </div>
    );
};

export default ForgotPassword;