'use client';

import { useState } from 'react';
import { Family } from '@/types/families';
import css from './FamilyItem.module.css';

interface FamilyItemProps {
  family: Family;
  isSelected: boolean;
  onSelect: (family: Family) => void;
  onRename?: (familyId: string, name: string) => void;
  onDelete: (familyId: string) => void;
  isRenaming?: boolean;
  isDeleting: boolean;
};

const FamilyItem = ({
  family,
  isSelected,
  onSelect,
  onRename,
  onDelete,
  isRenaming = false,
  isDeleting = false,
}: FamilyItemProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(family.name);

  const membersCount = Array.isArray(family.members) ? family.members.length : 0;
  const isBusy = isRenaming || isDeleting;

  const handleStartEdit = () => {
    setDraftName(family.name);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setDraftName(family.name);
    setIsEditing(false);
  };

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = draftName.trim();
    if (!trimmed || !onRename || isBusy) return;

    if (trimmed === family.name.trim()) {
      setIsEditing(false);
      return;
    }

    onRename(family._id, trimmed);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      handleCancelEdit();
    }
  };

  return (
    <li
      className={`${css.familyItem} ${isSelected ? css.familyItemActive : ''}`}
    >
      <div className={css.familyInfo}>
        {isEditing ? (
          <form onSubmit={handleSave} className={css.editForm}>
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              onKeyDown={handleKeyDown}
              className={css.editInput}
              disabled={isBusy}
              autoFocus
              aria-label="Нова назва родини"
            />
            <button
              type="submit"
              disabled={!draftName.trim() || isBusy}
              className={css.saveBtn}
              title="Зберегти назву"
              aria-label="Зберегти назву"
            >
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
            </button>
            <button
              type="button"
              onClick={handleCancelEdit}
              disabled={isBusy}
              className={css.cancelBtn}
              title="Скасувати"
              aria-label="Скасувати редагування"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </form>
        ) : (
          <div className={css.familyTitleRow}>
            <span className={css.familyName}>{family.name}</span>
            {isSelected && <span className={css.activePill}>Активна</span>}
          </div>
        )}
        <span className={css.familyMeta}>Учасників: {membersCount}</span>
      </div>

      {!isEditing && (
        <div className={css.actions}>
          {!isSelected && (
            <button
              type="button"
              onClick={() => onSelect(family)}
              disabled={isBusy}
              className={css.selectBtn}
            >
              Обрати
            </button>
          )}

          {onRename && (
            <button
              type="button"
              onClick={handleStartEdit}
              disabled={isBusy}
              className={css.editBtn}
              title="Перейменувати родину"
              aria-label={`Перейменувати родину ${family.name}`}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(family._id)}
              disabled={isBusy}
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
      )}
    </li>
  );
};

export default FamilyItem;