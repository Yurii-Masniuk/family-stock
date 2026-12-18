'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { getFamilies } from '@/shared/services/families';
import { ApiErrorResponse } from '@/types/families';
import MemberList from '@/features/Members/MemberList/components/MemberList';
import InviteMember from '@/features/Invitation/components/InviteMember';
import { ACTIVE_FAMILY_STORAGE_KEY } from '@/features/MyFamilies/FamilyList/components/FamilyList';
import css from './page.module.css';
import { useAuthStore } from '@/shared/stores/auth';

const Page = () => {
  const currentUserId = useAuthStore((s) => s.user?._id);
  
  const { data: familiesRes, isLoading, error } = useQuery({
    queryKey: ['families'],
    queryFn: () => getFamilies({ limit: 50 }),
    retry: false,
  });

  const activeFamilyId = useMemo(() => {
    const families = familiesRes?.data ?? [];
    if (families.length === 0) return null;

    try {
      const savedId =
        typeof window !== 'undefined'
          ? window.localStorage.getItem(ACTIVE_FAMILY_STORAGE_KEY)
          : null;
      const matched = savedId
        ? families.find((fam) => fam._id === savedId)
        : undefined;
      return matched?._id ?? families[0]._id;
    } catch {
      return families[0]._id;
    }
  }, [familiesRes]);

  if (isLoading) {
    return <div className={css.page}>Завантаження...</div>;
  }

  if (error) {
    const err = error as AxiosError<ApiErrorResponse | { error?: string }>;
    const status = err.response?.status;
    const message =
      status === 401
        ? 'Сесія закінчилася. Будь ласка, увійдіть у систему.'
        : status && status >= 500
          ? 'Помилка на сервері. Спробуйте пізніше.'
          : 'Не вдалося завантажити дані родини.';

    return (
      <div className={css.page}>
        <p className={css.errorText} role="alert">
          {message}
        </p>
      </div>
    );
  }

  if (!activeFamilyId) {
    return (
      <div className={css.page}>Спочатку створіть або оберіть родину</div>
    );
  }

  return (
    <div className={css.page}>
      <MemberList familyId={activeFamilyId} currentUserId={currentUserId} />
      <InviteMember familyId={activeFamilyId} currentUserId={currentUserId} />
    </div>
  );
};

export default Page;