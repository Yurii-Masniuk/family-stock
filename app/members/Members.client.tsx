'use client';

import { AxiosError } from 'axios';
import { ApiErrorResponse } from '@/types/families';
import MemberList from '@/features/Members/MemberList/components/MemberList';
import InviteMember from '@/features/Invitation/components/InviteMember';
import css from './page.module.css';
import { useAuthStore } from '@/shared/stores/auth';
import { useActiveFamilyId, useFamily } from '@/shared/hooks/useFamily';

const MembersPage = () => {
  const currentUserId = useAuthStore((s) => s.user?._id);

  const { isLoading, error } = useFamily();
  const activeFamilyId = useActiveFamilyId();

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

export default MembersPage;