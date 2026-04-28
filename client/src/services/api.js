import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:7001/api', // Your backend port
    withCredentials: true // Required for Cookies
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        // 403 means Access Token expired
        if (error.response.status === 403 && !originalRequest._retry) {
            originalRequest._retry = true;
            try {
                const { data } = await axios.post('/api/refresh-token');
                localStorage.setItem('token', data.accessToken);
                api.defaults.headers.common['Authorization'] = `Bearer ${data.accessToken}`;
                return api(originalRequest);
            } catch (err) {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;