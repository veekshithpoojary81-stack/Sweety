import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        'Content-Type': 'application/json'
    },
    timeout: 10000
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('sweety_token');

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,

    (error) => {
        const status = error.response?.status;
        const requestUrl = error.config?.url;

        const isAuthRequest =
            requestUrl === '/auth/login' ||
            requestUrl === '/auth/register';

        if (status === 401 && !isAuthRequest) {
            localStorage.removeItem('sweety_token');
            localStorage.removeItem('sweety_user');

            window.location.replace('/login');
        }

        return Promise.reject(error);
    }
);

export default api;