'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { createFamily } from '@/shared/services/families';
import { ApiErrorResponse, CreateFamilyPayload } from '@/types/families';
import { ACTIVE_FAMILY_STORAGE_KEY } from '../../FamilyList/components/FamilyList';
import css from './CreateFamily.module.css';

const CreateFamily = () => {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');

  const mutation = useMutation({
    mutationFn: (payload: CreateFamilyPayload) => createFamily(payload),
    onSuccess: (createdRes) => {
      const createdId = createdRes?.data?._id;
      setName('');

      try {
        if (createdId && typeof window !== 'undefined') {
          window.localStorage.setItem(ACTIVE_FAMILY_STORAGE_KEY, createdId);
        }
      } catch {
        // Ігноруємо помилку доступу до localStorage
      }

      queryClient.invalidateQueries({ queryKey: ['families'] });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || mutation.isPending) return;

    mutation.mutate({ name: trimmed });
  };

  const getErrorMessage = (): string | null => {
    if (!mutation.error) return null;
    const err = mutation.error as AxiosError<ApiErrorResponse | { error?: string }>;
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
  const isLoading = mutation.isPending;

  return (
    <section className={css.card}>
      <div className={css.header}>
        <span className={css.headerIcon} aria-hidden="true">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 10.5L12 3l9 7.5" />
            <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
            <path d="M12 11v6" />
            <path d="M9 14h6" />
          </svg>
        </span>
        <div>
          <h3 className={css.title}>Створити нову родину</h3>
          <p className={css.subtitle}>
            Окремий список покупок та свої учасники
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className={css.form}>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Наприклад: Дача або Батьки"
          className={css.input}
          disabled={isLoading}
          aria-label="Назва нової родини"
        />

        <button
          type="submit"
          className={css.submitBtn}
          disabled={!name.trim() || isLoading}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>{isLoading ? 'Створення...' : 'Створити'}</span>
        </button>
      </form>

      {errMessage && (
        <p className={css.errorText} role="alert">
          {errMessage}
        </p>
      )}
    </section>
  );
};

export default CreateFamily;