'use client';

import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { createInvitation, getFamilyById } from '@/shared/services/families';
import { ApiErrorResponse, Invitation } from '@/types/families';
import css from './InviteMember.module.css';

interface InviteMemberProps {
    familyId: string;
    currentUserId?: string;
};

const InviteMember = ({ familyId, currentUserId }: InviteMemberProps) => {
    const [expiresInDays, setExpiresInDays] = useState<number>(7);
    const [invitation, setInvitation] = useState<Invitation | null>(null);
    const [copied, setCopied] = useState(false);

    const { data: familyResponse } = useQuery({
        queryKey: ['family', familyId],
        queryFn: () => getFamilyById(familyId),
        enabled: Boolean(familyId),
    });

    const ownerId = familyResponse?.data?.ownerId;

    const isAdmin = currentUserId ? Boolean(ownerId && currentUserId === ownerId) : true;
    // Після підключення Google Auth, змінити на false

    const mutation = useMutation({
        mutationFn: () => createInvitation(familyId, { expiresInDays }),
        onSuccess: (res) => {
            setInvitation(res.data);
            setCopied(false);
        },
    });

    if (!isAdmin) {
        return null;
    };

    const inviteLink = invitation
        ? invitation.url.startsWith('http')
            ? invitation.url
            : `${typeof window !== 'undefined' ? window.location.origin : ''}/invite/${invitation.token}`
        : '';

    const handleCopy = async () => {
        if (!inviteLink) return;
        try {
            await navigator.clipboard.writeText(inviteLink);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        } catch {
            // Резервний варіант, якщо clipboard API заблоковано
        };
    };

    const handleShare = async () => {
        if (!inviteLink || typeof navigator === 'undefined' || !navigator.share) return;
        try {
            await navigator.share({
                title: 'Запрошення до сімейного списку покупок',
                text: 'Приєднуйся до нашої родини у Family-stock!',
                url: inviteLink,
            });
        } catch {
            // Користувач скасував поширення
        };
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
                return 'Некоректний термін дії запрошення.';
            case 401:
                return 'Сесія закінчилася. Будь ласка, увійдіть у систему.';
            case 403:
                return errorCode === 'OWNER_REQUIRED'
                    ? 'Створювати запрошення може лише адміністратор родини.'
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
                    'Не вдалося створити посилання-запрошення.'
                );
            };
        };
    };

    const errMessage = getErrorMessage();
    const isLoading = mutation.isPending;

    const formattedExpireDate = invitation?.expiresAt
        ? new Date(invitation.expiresAt).toLocaleDateString('uk-UA', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        })
        : null;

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
                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <line x1="19" y1="8" x2="19" y2="14" />
                        <line x1="22" y1="11" x2="16" y2="11" />
                    </svg>
                </span>
                <h3 className={css.title}>Додати нового учасника</h3>
            </div>

            <div className={css.controlsRow}>
                <label className={css.selectLabel}>
                    <span className={css.labelText}>Термін дії посилання:</span>
                    <select
                        className={css.select}
                        value={expiresInDays}
                        onChange={(e) => setExpiresInDays(Number(e.target.value))}
                        disabled={isLoading}
                    >
                        <option value={1}>1 день</option>
                        <option value={3}>3 дні</option>
                        <option value={7}>7 днів</option>
                        <option value={30}>30 днів</option>
                    </select>
                </label>
            </div>

            <button
                type="button"
                className={css.inviteBtn}
                onClick={() => mutation.mutate()}
                disabled={isLoading}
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
                <span>
                    {isLoading
                        ? 'Створення посилання...'
                        : invitation
                            ? 'Оновити посилання-запрошення'
                            : 'Запросити до списку'}
                </span>
            </button>

            {errMessage && <p className={css.errorText}>{errMessage}</p>}

            {invitation && (
                <div className={css.resultBox}>
                    <div className={css.linkRow}>
                        <input
                            type="text"
                            readOnly
                            value={inviteLink}
                            className={css.linkInput}
                            onFocus={(e) => e.target.select()}
                            aria-label="Посилання для запрошення"
                        />
                        <button
                            type="button"
                            onClick={handleCopy}
                            className={`${css.copyBtn} ${copied ? css.copyBtnSuccess : ''}`}
                            title="Скопіювати посилання"
                        >
                            {copied ? (
                                <>
                                    <svg
                                        width="15"
                                        height="15"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                    <span>Скопійовано</span>
                                </>
                            ) : (
                                <>
                                    <svg
                                        width="15"
                                        height="15"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                                        <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                                    </svg>
                                    <span>Копіювати</span>
                                </>
                            )}
                        </button>
                    </div>

                    <div className={css.metaRow}>
                        {formattedExpireDate && (
                            <span className={css.expireText}>
                                Дійсне до: {formattedExpireDate}
                            </span>
                        )}

                        {typeof navigator !== 'undefined' && 'share' in navigator && (
                            <button
                                type="button"
                                onClick={handleShare}
                                className={css.shareBtn}
                            >
                                Поділитися
                            </button>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
};

export default InviteMember;