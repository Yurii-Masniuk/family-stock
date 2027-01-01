'use client';

import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { getFamilies } from '@/shared/services/families';
import { ApiErrorResponse } from '@/types/families';
import QuickAddProduct from '@/features/QuickAddProduct/components/QuickAddProduct';
import CategoryFilter from '@/features/CategoryFilter/components/CategoryFilter';
import ProductsList from '@/features/Products/ProductsList/components/ProductsList';
import css from './page.module.css';
import { ACTIVE_FAMILY_STORAGE_KEY } from '@/features/MyFamilies/FamilyList/components/FamilyList';

const getStoredFamilyId = (): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(ACTIVE_FAMILY_STORAGE_KEY);
  } catch {
    return null;
  }
};

const PageMainClientPage = () => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [storedFamilyId, setStoredFamilyId] = useState<string | null>(getStoredFamilyId);

  useEffect(() => {
    const syncStoredId = () => {
      setStoredFamilyId(getStoredFamilyId());
      setSelectedCategoryId(null);
    };
    syncStoredId();
    window.addEventListener('storage', syncStoredId);
    window.addEventListener('active-family-changed', syncStoredId);
    return () => {
      window.removeEventListener('storage', syncStoredId);
      window.removeEventListener('active-family-changed', syncStoredId);
    };
  }, []);

  const { data: familiesRes, isLoading, error } = useQuery({
    queryKey: ['families'],
    queryFn: () => getFamilies(),
    retry: false,
  });

   const activeFamilyId = useMemo(() => {
    const families = familiesRes?.data ?? [];
    if (families.length === 0) return null;
    const matched = storedFamilyId
      ? families.find((fam) => fam._id === storedFamilyId)
      : undefined;
    return matched?._id ?? families[0]._id;
  }, [familiesRes, storedFamilyId]);

  const getErrorMessage = (): string | null => {
    if (!error) return null;
    const err = error as AxiosError<ApiErrorResponse | { error?: string }>;
    const status = err.response?.status;
    const responseError = err.response?.data?.error;
    const errorCode =
      typeof responseError === 'object' ? responseError?.code : undefined;

    switch (status) {
      case 400:
        return 'Некоректний запит. Перевірте введені дані.';
      case 401:
        return 'Сесія закінчилася. Будь ласка, увійдіть у систему.';
      case 403:
        return errorCode === 'OWNER_REQUIRED'
          ? 'Цю дію може виконати лише адміністратор родини.'
          : 'У вас недостатньо прав для цієї дії.';
      case 404:
        return 'Родину не знайдено.';
      case 409:
        return 'Конфлікт даних: такий запис уже існує.';
      case 413:
        return 'Перевищено допустимий розмір даних.';
      default: {
        if (status && status >= 500) {
          return 'Помилка на сервері. Спробуйте пізніше.';
        }
        if (typeof responseError === 'string') return responseError;
        return (
          responseError?.message ||
          err.message ||
          'Не вдалося завантажити дані родини.'
        );
      }
    }
  };

   if (isLoading) {
    return <div className={css.Home}>Завантаження...</div>;
  }

  const errMessage = getErrorMessage();

  if (errMessage) {
    return (
      <div className={css.Home}>
        <p style={{ color: '#ef4444', fontSize: '14px', padding: '12px' }}>
          {errMessage}
        </p>
      </div>
    );
  }

  if (!activeFamilyId) {
    return (
      <div className={css.Home}>Спочатку створіть або оберіть родину</div>
    );
  }

  return (
    <div className={css.Home}>
      <QuickAddProduct key={`quick-${activeFamilyId}`} familyId={activeFamilyId} />
      <CategoryFilter
        key={`cat-${activeFamilyId}`}
        familyId={activeFamilyId}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={setSelectedCategoryId}
      />
      <ProductsList
        key={`list-${activeFamilyId}`}
        familyId={activeFamilyId}
        selectedCategoryId={selectedCategoryId}
      />
    </div>
  );
};

export default PageMainClientPage;