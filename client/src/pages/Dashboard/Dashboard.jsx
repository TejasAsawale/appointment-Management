import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './Dashboard.css';

const Dashboard = () => {
    const [user, setUser] = useState(null);
    const [stats, setStats] = useState({ total: 0, pending: 0, accepted: 0 });
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            // This calls the backend to clear the Refresh Cookie and blacklist the Access Token
            await api.post('/logout');
        } catch (err) {
            console.error("Logout error", err);
        } finally {
            // Always clear local storage and redirect regardless of backend success
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            navigate('/login');
        }
    };

    useEffect(() => {
        const storedUser = JSON.parse(localStorage.getItem('user'));
        if (storedUser) setUser(storedUser);

        const fetchStats = async () => {
            try {
                // If token is expired, our 'api' interceptor handles it here!
                const res = await api.get('/appointments/patient');
                const appointments = res.data;

                setStats({
                    total: appointments.length,
                    pending: appointments.filter(a => a.status === 'Pending').length,
                    accepted: appointments.filter(a => a.status === 'Accepted').length,
                });
            } catch (err) {
                console.error("Failed to load dashboard stats");
                // If the error is 401/403, the interceptor will have already redirected to login
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className="dashboard-container">
                <Skeleton type="title" />
                <div className="stats-grid">
                    <Skeleton type="card" count={3} />
                </div>
                <div className="quick-actions">
                    <Skeleton type="btn" count={2} />
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <div className="header-top">
                    <h1>Welcome, {user?.name || 'Patient'}</h1>
                    <button onClick={handleLogout} className="logout-btn">Logout</button>
                </div>
                <p>Manage your health appointments and medical records here.</p>
            </header>

            <div className="stats-grid">
                <div className="stat-card">
                    <h3>Total</h3>
                    <p className="stat-number">{stats.total}</p>
                </div>
                <div className="stat-card yellow">
                    <h3>Pending</h3>
                    <p className="stat-number">{stats.pending}</p>
                </div>
                <div className="stat-card green">
                    <h3>Accepted</h3>
                    <p className="stat-number">{stats.accepted}</p>
                </div>
            </div>

            <div className="quick-actions">
                <button onClick={() => navigate('/book-appointment')} className="action-btn">
                    Book New Appointment
                </button>
                <button onClick={() => navigate('/my-appointments')} className="action-btn secondary">
                    View My Appointments
                </button>
            </div>
        </div>
    );
};

export default Dashboard;