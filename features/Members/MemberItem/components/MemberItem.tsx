'use client';

import { Member } from '@/types/families';
import css from './MemberItem.module.css';

interface MemberItemProps{
    element: Member;
    isCurrentUser?: boolean;
    isAdmin?: boolean;
    canManage?: boolean;
    onDelete?: (userId: string) => void;
    isDeleting?: boolean;
};

const MemberItem = ({
    element,
    isCurrentUser = false,
    isAdmin = false,
    canManage = false,
    onDelete,
    isDeleting = false,
}: MemberItemProps) => {
    const initial = element.name?.trim().charAt(0).toUpperCase() || '?';

    return (
        <li className={css.memberItem}>
            <div className={css.avatar}> {element.picture
                /* eslint-disable-next-line @next/next/no-img-element */
                ? (<img src={element.picture} alt={element.name} className={css.avatarImg} referrerPolicy="no-referrer" />)
                : (<span className={css.avatarFallback}>{initial}</span>)}
            </div>

            <div className={css.info}>
                <div className={css.nameRow}>
                    <h4 className={css.name}>
                        {element.name}
                        {isCurrentUser && <span className={css.youBadge}> (Ви)</span>}
                    </h4>
                </div>

                <p className={css.role}>
                    {isAdmin ? 'Адміністратор' : 'Учасник'}
                </p>
            </div>
          
            <div className={css.action}>
                {isAdmin ? (
                    <span
                        className={css.adminIcon}
                        title="Адміністратор родини"
                        aria-label="Адміністратор родини"
                    >
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <polyline points="16 11 18 13 22 9" />
                        </svg>
                    </span>
                ) : (
                    canManage &&
                    onDelete && (
                        <button
                            type="button"
                            onClick={() => onDelete(element._id)}
                            disabled={isDeleting}
                            className={css.deleteBtn}
                            title="Видалити учасника"
                            aria-label={`Видалити учасника ${element.name}`}
                        >
                            <svg
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M3 6h18" />
                                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                                <line x1="10" y1="11" x2="10" y2="17" />
                                <line x1="14" y1="11" x2="14" y2="17" />
                            </svg>
                        </button>
                    )
                )}
            </div>

        </li>
    );
};

export default MemberItem;