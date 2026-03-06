import React, { createContext, useContext, useState, useCallback } from 'react';
import { AuthState } from './types';
import { setAuthHeader, clearAuthHeader } from './api';

interface AuthContextType {
    auth: AuthState | null;
    login: (username: string, password: string) => Promise<boolean>;
    logout: () => void;
    isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType>(null!);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [auth, setAuth] = useState<AuthState | null>(() => {
        const stored = localStorage.getItem('auth');
        if (stored) {
            const parsed = JSON.parse(stored);
            setAuthHeader(parsed.credentials);
            return parsed;
        }
        return null;
    });

    const login = useCallback(async (username: string, password: string) => {
        const credentials = btoa(`${username}:${password}`);
        setAuthHeader(credentials);
        try {
            const res = await fetch('/api/employees/auth-check', {
                headers: { Authorization: `Basic ${credentials}` }
            });
            const data = await res.json();
            if (data.authenticated) {
                const authState: AuthState = {
                    authenticated: true,
                    username: data.username,
                    role: data.role,
                    credentials
                };
                setAuth(authState);
                localStorage.setItem('auth', JSON.stringify(authState));
                return true;
            }
        } catch { }
        clearAuthHeader();
        return false;
    }, []);

    const logout = useCallback(() => {
        setAuth(null);
        clearAuthHeader();
        localStorage.removeItem('auth');
    }, []);

    const isAdmin = auth?.role === 'Admin';

    return (
        <AuthContext.Provider value={{ auth, login, logout, isAdmin }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
