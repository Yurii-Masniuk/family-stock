'use client';

import { useEffect, useMemo, useState } from 'react';
import { useIsFetching, useQuery, useQueryClient } from '@tanstack/react-query';
import { getFamilies } from '@/shared/services/families';
import { getShoppingItems } from '@/shared/services/shopping';
import css from './Header.module.css';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/shared/stores/auth';
import { logout } from '@/shared/services/googleAuth';
import { ACTIVE_FAMILY_STORAGE_KEY } from '@/features/MyFamilies/FamilyList/components/FamilyList';

interface HeaderProps {
  activeCount?: number;
  membersCount?: number;
  onSync?: () => void;
}

const getMembersLabel = (count: number): string => {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return `${count} учасник`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} учасники`;
  }
  return `${count} учасників`;
};

const getStoredFamilyId = (): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(ACTIVE_FAMILY_STORAGE_KEY);
  } catch {
    return null;
  }
};

const Header = ({ activeCount, membersCount, onSync }: HeaderProps) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isFetchingCount = useIsFetching();
  const isAuth = useAuthStore((s) => s.isAuth);
  const clearUser = useAuthStore((s) => s.clearUser);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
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


  const familiesQuery = useQuery({
    queryKey: ['families'],
    queryFn: () => getFamilies(),
    retry: false,
  });

  const activeFamily = useMemo(() => {
    const families = familiesQuery.data?.data ?? [];
    if (families.length === 0) return undefined;
    const matched = storedFamilyId
      ? families.find((fam) => fam._id === storedFamilyId)
      : undefined;
    return matched ?? families[0];
  }, [familiesQuery.data, storedFamilyId]);

  const activeFamilyId = activeFamily?._id ?? '';

  const shoppingQuery = useQuery({
    queryKey: ['shoppingItems', activeFamilyId],
    queryFn: () => getShoppingItems(activeFamilyId, { limit: 100 }),
    enabled: Boolean(activeFamilyId),
    retry: false,
  });

  const computedActiveCount = useMemo(() => {
    if (typeof activeCount === 'number') return activeCount;
    const items = shoppingQuery.data?.data ?? [];
    return items.filter((item) => !item.purchasedAt).length;
  }, [activeCount, shoppingQuery.data]);

  const computedMembersCount = useMemo(() => {
    if (typeof membersCount === 'number') return membersCount;
    return activeFamily?.members?.length ?? 0;
  }, [membersCount, activeFamily]);

  const isSyncing =
    familiesQuery.isFetching || shoppingQuery.isFetching || isFetchingCount > 0;

  const handleSync = () => {
    if (onSync) {
      onSync();
      return;
    };

    queryClient.invalidateQueries({ queryKey: ['families'] });
    if (activeFamilyId) {
      queryClient.invalidateQueries({ queryKey: ['shoppingItems', activeFamilyId], });
      queryClient.invalidateQueries({ queryKey: ['products', activeFamilyId], });
      queryClient.invalidateQueries({ queryKey: ['members', activeFamilyId], });
    };
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
    } catch {
      // Навіть якщо сервер повернув помилку сесії, локально очищаємо стан
    } finally {
      clearUser();
      queryClient.clear();
      setIsLoggingOut(false);
      router.push('/login');
      router.refresh();
    };
  };

  return (
    <header className={css.header}>
      <div className={css.contentWrapper}>
        <div className={css.titleGroup}>
          <span className={css.cartIconBox} aria-hidden="true">
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="8" cy="21" r="1" />
              <circle cx="19" cy="21" r="1" />
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            </svg>
          </span>

          <h1 className={css.title}>Домашні Покупки</h1>
          <span className={css.badge}>{computedActiveCount}</span>
        </div>

        <div className={css.bottomRow}>
          <div className={css.statusRow}>
            <span className={css.statusDot} aria-hidden="true" />
            <span className={css.statusText}>
              {isSyncing ? 'Оновлення...' : 'Синхронізовано'} •{' '}
              {getMembersLabel(computedMembersCount)}
            </span>
          </div>

          <div className={css.actions}>
            <button
              type="button"
              onClick={handleSync}
              disabled={isSyncing || isLoggingOut}
              className={css.actionButton}
              title="Оновити список"
              aria-label="Оновити список"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={isSyncing ? css.spinIcon : ''}
              >
                <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                <path d="M21 3v5h-5" />
                <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                <path d="M8 16H3v5" />
              </svg>
            </button>

            {isAuth && (
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className={css.actionButton}
                title="Вийти з акаунту"
                aria-label="Вийти з акаунту"
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;