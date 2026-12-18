'use client';

import { useEffect } from 'react';
import { useAuthStore } from '../stores/auth';
import { getMe } from '../services/googleAuth';
import { usePathname, useRouter } from 'next/navigation';

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const router = useRouter();
    const pathname = usePathname();
    const isAuth = useAuthStore((s) => s.isAuth);
    const setUser = useAuthStore((s) => s.setUser);
    const clearUser = useAuthStore((s) => s.clearUser);

    useEffect(() => {
        const fetchData = async () => {
            if (isAuth) return;
            try {
                const user = await getMe();
                setUser(user);
                if (pathname === '/login') {
                    router.replace('/');
                }
            } catch {
                clearUser();
                if (pathname !== '/login') {
                    router.replace('/login');
                }
            };
        };
        fetchData();
    }, [isAuth, pathname, router, setUser, clearUser]);

    return children;
};

export default AuthProvider;