// 'use client';

// import { usePathname, useRouter } from 'next/navigation';
// import css from './Footer.module.css';
// import { useState } from 'react';
// import Link from 'next/link';

// interface NavItem {
//   href: string,
//   label: string,
//   icon: React.ReactNode,
// };

// const Footer = () => {
//   const pathname = usePathname();

//   const navLinks: NavItem[] = [
//     {
//       href: '/',
//       label: 'Список',
//       icon: (
//         <svg
//           width="20"
//           height="20"
//           viewBox="0 0 24 24"
//           fill="none"
//           stroke="currentColor"
//           strokeWidth="2.2"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//         >
//           <circle cx="8" cy="21" r="1" />
//           <circle cx="19" cy="21" r="1" />
//           <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
//         </svg>
//       ),
//     },
//     {
//       href: '/create-product',
//       label: 'Створення',
//       icon: (
//         <svg
//           width="20"
//           height="20"
//           viewBox="0 0 24 24"
//           fill="none"
//           stroke="currentColor"
//           strokeWidth="2.2"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//         >
//           <circle cx="12" cy="12" r="10" />
//           <path d="M8 12h8" />
//           <path d="M12 8v8" />
//         </svg>
//       ),
//     },
//     {
//       href: '/members',
//       label: 'Учасники',
//       icon: (
//         <svg
//           width="20"
//           height="20"
//           viewBox="0 0 24 24"
//           fill="none"
//           stroke="currentColor"
//           strokeWidth="2.2"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//         >
//           <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
//           <circle cx="9" cy="7" r="4" />
//           <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
//           <path d="M16 3.13a4 4 0 0 1 0 7.75" />
//         </svg>
//       ),
//     },
//     {
//       href: '/my-families',
//       label: 'Родина',
//       icon: (
//         <svg
//           width="20"
//           height="20"
//           viewBox="0 0 24 24"
//           fill="none"
//           stroke="currentColor"
//           strokeWidth="2.2"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//         >
//           <path d="M3 10.5L12 3l9 7.5" />
//           <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
//           <path d="M10 21v-6h4v6" />
//         </svg>
//       ),
//     },
//   ];
  
//   return (
//     <footer className={css.footer}>
//       <nav className={css.nav} aria-label="Головна навігація">
//         {navLinks.map((item) => {
//           const isActive =
//             item.href === '/'
//               ? pathname === '/'
//               : pathname === item.href || pathname.startsWith(`${item.href}/`);

//           return (
//             <Link
//               key={item.href}
//               href={item.href}
//               className={`${css.navItem} ${isActive ? css.active : ''}`}
//             >
//               <span className={css.iconWrapper}>{item.icon}</span>
//               <span className={css.label}>{item.label}</span>
//             </Link>
//           );
//         })}
//       </nav>
//     </footer>
//   );
// };

// export default Footer;

'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/shared/stores/auth';
import css from './Footer.module.css';

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const Footer = () => {
  const pathname = usePathname();
  const isAuth = useAuthStore((s) => s.isAuth);

  if (!isAuth || pathname === '/login') {
    return null;
  }

  const navLinks: NavItem[] = [
    {
      href: '/',
      label: 'Список',
      icon: (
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
          <circle cx="8" cy="21" r="1" />
          <circle cx="19" cy="21" r="1" />
          <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
        </svg>
      ),
    },
    {
      href: '/create-product',
      label: 'Створення',
      icon: (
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
          <circle cx="12" cy="12" r="10" />
          <path d="M8 12h8" />
          <path d="M12 8v8" />
        </svg>
      ),
    },
    {
      href: '/members',
      label: 'Учасники',
      icon: (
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
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
    },
    {
      href: '/my-families',
      label: 'Родина',
      icon: (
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
          <path d="M10 21v-6h4v6" />
        </svg>
      ),
    },
  ];

  return (
    <footer className={css.footer}>
      <nav className={css.nav} aria-label="Головна навігація">
        {navLinks.map((item) => {
          const isActive =
            item.href === '/'
              ? pathname === '/'
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`${css.navItem} ${isActive ? css.active : ''}`}
            >
              <span className={css.iconWrapper}>{item.icon}</span>
              <span className={css.label}>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </footer>
  );
};

export default Footer;