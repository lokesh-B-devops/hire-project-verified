import axios from 'axios';

const api = axios.create({
    baseURL: '', // Backend is serving frontend, so empty baseURL works
});

// Request interceptor to add the bearer token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
            console.log('API Request: Token attached', config.url);
        } else {
            console.log('API Request: No token found in localStorage', config.url);
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;
