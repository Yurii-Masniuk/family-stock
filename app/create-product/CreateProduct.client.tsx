'use client';

import { AxiosError } from 'axios';
import { useAuthStore } from '@/shared/stores/auth';
import { ApiErrorResponse } from '@/types/families';
import CreateProduct from '@/features/Products/CreateProduct/components/CreateProduct';
import ProductsCatalog from '@/features/Products/ProductsCatalog/components/ProductsCatalog';
import css from './page.module.css';
import { useFamily } from '@/shared/hooks/useFamily';
import { useProductActiveFamilyId } from '@/shared/hooks/useProduct';

const Page = () => {
  const currentUserId = useAuthStore((s) => s.user?._id);
  const { isLoading, error } = useFamily();
  const activeFamilyId = useProductActiveFamilyId();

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
      <CreateProduct familyId={activeFamilyId} />
      <ProductsCatalog
        key={activeFamilyId}
        familyId={activeFamilyId}
        currentUserId={currentUserId}
      />
    </div>
  );
};

export default Page;