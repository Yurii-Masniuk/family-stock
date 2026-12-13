'use client';

import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { deleteFamily, getFamilies } from '@/shared/services/families';
import { ApiErrorResponse, Family } from '@/types/families';
import FamilyItem from '../../FamilyItem/components/FamilyItem';
import css from './FamilyList.module.css';

export const ACTIVE_FAMILY_STORAGE_KEY = 'family_stock_active_family_id';

const getInitialStoredFamilyId = (): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(ACTIVE_FAMILY_STORAGE_KEY);
  } catch {
    return null;
  }
};

const FamilyList = () => {

  const queryClient = useQueryClient();
  const [storedFamilyId, setStoredFamilyId] = useState<string | null>(getInitialStoredFamilyId);
  const [selectionNotice, setSelectionNotice] = useState<string | null>(null);

  const familiesQuery = useQuery({
    queryKey: ['families'],
    queryFn: () => getFamilies({ limit: 50 }),
    retry: false,
  });

  const deleteMutation = useMutation({
    mutationFn: (familyId: string) => deleteFamily(familyId),
    onSuccess: (_, deletedFamilyId) => {
      if (storedFamilyId === deletedFamilyId) {
        setStoredFamilyId(null);
        try {
          if (typeof window !== 'undefined') {
            window.localStorage.removeItem(ACTIVE_FAMILY_STORAGE_KEY);
          }
        } catch {
          // Ігноруємо помилку доступу до localStorage
        }
      }
      setSelectionNotice(null);
      queryClient.invalidateQueries({ queryKey: ['families'] });
    },
  });

  const families: Family[] = useMemo(
    () => familiesQuery.data?.data ?? [],
    [familiesQuery.data]
  );

  const activeFamilyId = useMemo(() => {
    if (families.length === 0) return null;
    const matched = storedFamilyId ? families.find((fam) => fam._id === storedFamilyId) : undefined;
    return matched?._id ?? families[0]._id;
  },
    [families, storedFamilyId]);

  const handleSelectFamily = (family: Family) => {
    setStoredFamilyId(family._id);
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(ACTIVE_FAMILY_STORAGE_KEY, family._id);
      }
    } catch {
      // Ігноруємо помилку доступу до localStorage
    }
    setSelectionNotice(`Активною родиною обрано: «${family.name}»`);
    queryClient.invalidateQueries({ queryKey: ['families'] });
  };

  const error = familiesQuery.error || deleteMutation.error;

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
          'Не вдалося завантажити список родин.'
        );
      }
    }
  };

  const errMessage = getErrorMessage();

  return (
    <section className={css.card}>
      <div className={css.header}>
        <div>
          <h3 className={css.title}>Мої родини ({families.length})</h3>
          <p className={css.subtitle}>
            Оберіть родину, з якою зараз працюєте у списках
          </p>
        </div>
      </div>

      {selectionNotice && (
        <p className={css.noticeText} role="status">
          {selectionNotice}
        </p>
      )}

      {familiesQuery.isLoading && (
        <p className={css.stateText}>Завантаження...</p>
      )}

      {errMessage && (
        <p className={css.errorText} role="alert">
          {errMessage}
        </p>
      )}

      {!familiesQuery.isLoading && !errMessage && families.length > 0 && (
        <ul className={css.familyList}>
          {families.map((family) => (
            <FamilyItem
              key={family._id}
              family={family}
              isSelected={family._id === activeFamilyId}
              onSelect={handleSelectFamily}
              onDelete={(familyId) => deleteMutation.mutate(familyId)}
              isDeleting={
                deleteMutation.isPending &&
                deleteMutation.variables === family._id
              }
            />
          ))}
        </ul>
      )}

      {!familiesQuery.isLoading && !errMessage && families.length === 0 && (
        <p className={css.stateText}>
          У вас поки немає родин. Створіть першу родину нижче.
        </p>
      )}
    </section>
  );
};

export default FamilyList;