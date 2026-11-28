'use client';

import css from './Header.module.css';

interface HeaderProps{
  activeCount?: number,
  membersCount?: number,
  onSync?: ()=>void,
};

const Header = ({ activeCount = 4, membersCount = 3, onSync, }: HeaderProps) => {
  
  
  return (
    <header className={css.header}>
      <div className={css.titleGroup}>
        <h1 className={css.title}>Домашні Покупки</h1>
        <span className={css.badge}>{activeCount}</span>
      </div>
        
      <div className={css.bottomRow}>
        <div className={css.statusRow}>
          <span className={css.statusDot} aria-hidden="true" />
          <span className={css.statusText}>
            Синхронізовано • {membersCount} учасники
          </span>
        </div>

        <div className={css.actions}>
          <button
            type="button"
            onClick={onSync}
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
            >
              <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
              <path d="M21 3v5h-5" />
              <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
              <path d="M8 16H3v5" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;