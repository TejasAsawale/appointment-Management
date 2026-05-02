import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:7001/api',
    withCredentials: true, // Crucial: This sends the Refresh Token cookie automatically
});

// Request Interceptor: Attach the Access Token to every outgoing request
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor: Handle the "Token Expired" scenario
api.interceptors.response.use(
    (response) => response, // If request is successful, just return it
    async (error) => {
        const originalRequest = error.config;

        // If status is 401 and we haven't tried to refresh yet
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                // 1. Call the /refresh-token route
                // We use standard axios here to avoid an infinite loop
                const res = await axios.post(
                    'http://localhost:7001/api/refresh-token',
                    {},
                    { withCredentials: true }
                );

                const { accessToken } = res.data;

                // 2. Save the new token
                localStorage.setItem('token', accessToken);

                // 3. Update the header and retry the original request
                originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                return api(originalRequest);
            } catch (refreshError) {
                // If refresh token is also expired, log the user out
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;