'use client';

import { useAuthStore } from '@/shared/stores/auth';
import css from './Join.module.css';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { acceptInvitation } from '@/shared/services/invitations';

const Join = () => {
    const router = useRouter();
    const isAuth = useAuthStore((s) => s.isAuth);
    const params = useSearchParams();
    const token = params.get('token') as string;

    useEffect(() => {
        async function fetchData() {
            if (!isAuth) return;
            await acceptInvitation(token);
            router.push('/my-families');
        }
        fetchData();
    }, [isAuth]);

  return (
    <div className={css['join']}>
      {token}
    </div>
  );
};

export default Join;