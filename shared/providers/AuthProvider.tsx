'use client';


import { useEffect } from 'react';
import { useAuthStore } from '../stores/auth';
import { getMe } from '../services/googleAuth';
import { useRouter } from 'next/navigation';

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const router = useRouter();
    const isAuth = useAuthStore((s) => s.isAuth);
    const setUser = useAuthStore((s) => s.setUser);
    const clearUser = useAuthStore((s) => s.clearUser);

    useEffect(() => {
        const fetchData = async () => {
            if (isAuth) return;
            try {
                const user = await getMe();
                setUser(user);
                router.push('/');
            } catch {
                clearUser();
                router.push('/login');
            };
        };
        fetchData();
    }, []);

    return children;
};

export default AuthProvider;