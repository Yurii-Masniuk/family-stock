'use client';

import CreateProduct from '@/features/Products/CreateProduct/components/CreateProduct';
import css from './page.module.css';
import { ACTIVE_FAMILY_STORAGE_KEY } from '@/features/MyFamilies/FamilyList/components/FamilyList';
import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getFamilies } from '@/shared/services/families';
import { AxiosError } from 'axios';
import { ApiErrorResponse } from '@/types/families';

const getStoredFamilyId = (): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(ACTIVE_FAMILY_STORAGE_KEY);
  } catch {
    return null;
  }
};

const Page = () => {
  const [storedFamilyId, setStoredFamilyId] = useState<string | null>(getStoredFamilyId);

  useEffect(() => {
    const syncStoredId = () => setStoredFamilyId(getStoredFamilyId());
    window.addEventListener('storage', syncStoredId);
    window.addEventListener('active-family-changed', syncStoredId);
    return () => {
      window.removeEventListener('storage', syncStoredId);
      window.removeEventListener('active-family-changed', syncStoredId);
    };
  }, []);

  const { data: familiesRes, isLoading, error } = useQuery({
    queryKey: ['families'],
    queryFn: () => getFamilies({ limit: 50 }),
    retry: false,
  });

  const activeFamilyId = useMemo(() => {
    const families = familiesRes?.data ?? [];
    if (families.length === 0) return null;
    const matched = storedFamilyId ? families.find((fam) => fam._id === storedFamilyId) : undefined;
    return matched?._id ?? families[0]._id;
  }, [familiesRes, storedFamilyId]);

  if (isLoading) {
    return <div className={css.page}>Завантаження...</div>;
  };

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
      <CreateProduct familyId={activeFamilyId} />
    </div>
  );
};
export default Page;