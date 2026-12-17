import { useState } from 'react';
import { AuthContext } from './authContext.js';
import api from '../services/api';

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        try {
            const savedUser = localStorage.getItem('sweety_user');
            return savedUser ? JSON.parse(savedUser) : null;
        } catch {
            return null;
        }
    });

    const [token, setToken] = useState(() =>
        localStorage.getItem('sweety_token')
    );

    const register = async (name, email, password) => {
        const response = await api.post('/auth/register', {
            name,
            email,
            password
        });

        return response.data;
    };

    const login = async (email, password) => {
        const response = await api.post('/auth/login', {
            email,
            password
        });

        const { token, user } = response.data;

        localStorage.setItem('sweety_token', token);
        localStorage.setItem('sweety_user', JSON.stringify(user));

        setToken(token);
        setUser(user);

        return response.data;
    };

    const logout = () => {
        localStorage.removeItem('sweety_token');
        localStorage.removeItem('sweety_user');

        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{
            user,
            token,
            register,
            login,
            logout,
            isAuthenticated: Boolean(token && user)
        }}>
            {children}
        </AuthContext.Provider>
    );
}