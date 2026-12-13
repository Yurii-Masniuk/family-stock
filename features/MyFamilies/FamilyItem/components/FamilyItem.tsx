'use client';

import { Family } from '@/types/families';
import css from './FamilyItem.module.css';

interface FamilyItemProps{
  family: Family;
  isSelected: boolean;
  onSelect: (family: Family) => void;
  onDelete: (familyId: string) => void;
  isDeleting: boolean;
};

const FamilyItem = ({
  family,
  isSelected,
  onSelect,
  onDelete,
  isDeleting = false
}: FamilyItemProps) => {
  
  const membersCount = Array.isArray(family.members) ? family.members.length : 0;
  
  return (
    <li
      className={`${css.familyItem} ${isSelected ? css.familyItemActive : ''}`}
    >
      <div className={css.familyInfo}>
        <div className={css.familyTitleRow}>
          <span className={css.familyName}>{family.name}</span>
          {isSelected && <span className={css.activePill}>Активна</span>}
        </div>
        <span className={css.familyMeta}>Учасників: {membersCount}</span>
      </div>

      <div className={css.actions}>
        <button
          type="button"
          onClick={() => onSelect(family)}
          disabled={isSelected || isDeleting}
          className={`${css.selectBtn} ${isSelected ? css.selectBtnCurrent : ''
            }`}
        >
          {isSelected ? 'Обрано' : 'Обрати'}
        </button>

        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(family._id)}
            disabled={isDeleting}
            className={css.deleteBtn}
            title="Видалити родину"
            aria-label={`Видалити родину ${family.name}`}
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
        )}
      </div>
    </li>
  );
};

export default FamilyItem;