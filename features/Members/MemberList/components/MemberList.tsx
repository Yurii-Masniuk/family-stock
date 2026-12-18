'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import {
  getFamilyById,
  getMemberProfiles,
  removeFamilyMember,
} from '@/shared/services/families';
import { ApiErrorResponse, Member } from '@/types/families';
import MemberItem from '../../MemberItem/components/MemberItem';
import css from './MemberList.module.css';

interface MemberListProps {
  familyId: string;
  currentUserId?: string;
};

const MemberList = ({ familyId, currentUserId }: MemberListProps) => {
    const queryClient = useQueryClient();

    const queryFamily = useQuery({
        queryKey: ['family', familyId],
        queryFn: () => getFamilyById(familyId),
        enabled: Boolean(familyId),
        retry: false,
    });

    const queryMembers = useQuery({
        queryKey: ['members', familyId],
        queryFn: () => getMemberProfiles(familyId),
        enabled: Boolean(familyId),
        retry: false,
    });

    const deleteMutation = useMutation({
        mutationFn: (userId: string) => removeFamilyMember({ familyId, userId }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['members', familyId] });
            queryClient.invalidateQueries({ queryKey: ['family', familyId] });
        },
    });

    const family = queryFamily.data?.data;
    const members: Member[] = Array.isArray(queryMembers.data?.data)
        ? queryMembers.data.data
        : [];
    const ownerId = family?.ownerId;

    const isLoading = queryFamily.isLoading || queryMembers.isLoading;
    const error = queryFamily.error || queryMembers.error || deleteMutation.error;

    const isCurrentUserAdmin = Boolean(
        currentUserId && ownerId && String(currentUserId) === String(ownerId)
    );

    const getErrorMessage = (): string | null => {
        if (!error) return null;
        const err = error as AxiosError<ApiErrorResponse | { error?: string; message?: string }>;
        const status = err.response?.status;
        const responseData = err.response?.data;
        const responseError = responseData?.error;
        const directMessage =
            responseData && 'message' in responseData
                ? responseData.message
                : undefined;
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
                return 'Родину або учасника не знайдено.';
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
                    directMessage ||
                    err.message ||
                    'Не вдалося завантажити список учасників.'
                );
            }
        }
    };

    const errMessage = getErrorMessage();

    return (
        <section className={css.card}>
            <div className={css.header}>
                <div>
                    <h3 className={css.title}>Учасники ({members.length})</h3>
                    <p className={css.subtitle}>Підключені учасники родини</p>
                </div>
            </div>

            {isLoading && <p className={css.stateText}>Завантаження...</p>}
            {errMessage && (
                <p className={css.errorText} role="alert">
                    {errMessage}
                </p>
            )}

            {!isLoading && !errMessage && members.length > 0 && (
                <ul className={css.memberList}>
                    {members.map((el) => (
                        <MemberItem
                            key={el._id}
                            element={el}
                            isCurrentUser={Boolean(
                                currentUserId && String(el._id) === String(currentUserId)
                            )}
                            isAdmin={Boolean(
                                ownerId && String(el._id) === String(ownerId)
                            )}
                            canManage={isCurrentUserAdmin}
                            onDelete={(userId) => deleteMutation.mutate(userId)}
                            isDeleting={
                                deleteMutation.isPending &&
                                deleteMutation.variables === el._id
                            }
                        />
                    ))}
                </ul>
            )}

            {!isLoading && !errMessage && members.length === 0 && (
                <p className={css.stateText}>Учасників ще немає</p>
            )}
        </section>
    );
};

export default MemberList;