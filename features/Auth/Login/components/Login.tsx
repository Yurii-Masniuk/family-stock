'use client';

import { useAuthStore } from '@/shared/stores/auth';
import { ApiErrorResponse } from '@/types/families';
import css from './Login.module.css';
import { login } from '@/shared/services/googleAuth';
import { AxiosError } from 'axios';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';

interface GoogleCredentialResponse {
  credential?: string;
};

interface GoogleAccountsWindow {
  google?: {
    accounts: {
      id: {
        initialize: (config: {
          client_id: string;
          callback: (response: GoogleCredentialResponse) => void;
        }) => void;
        renderButton: (
          parent: HTMLElement,
          options: {
            theme?: 'outline' | 'filled_blue' | 'filled_black';
            size?: 'large' | 'medium' | 'small';
            shape?: 'rectangular' | 'pill' | 'circle' | 'square';
            text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
            width?: number;
            locale?: string;
          }
        ) => void;
      };
    };
  };
};

const Login = () => {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const buttonContainerRef = useRef<HTMLDivElement | null>(null);

  const [isScriptLoaded, setIsScriptLoaded] = useState(
    () => typeof window !== 'undefined' && Boolean((window as unknown as GoogleAccountsWindow).google)
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errMessage, setErrMessage] = useState<string | null>(null);

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    const win = window as unknown as GoogleAccountsWindow;
    if (!isScriptLoaded || !win.google || !buttonContainerRef.current || !clientId) {
      return;
    }

    const handleCredentialResponse = async (response: GoogleCredentialResponse) => {
      if (!response.credential) {
        setErrMessage('Google не повернув токен авторизації.');
        return;
      };

      setErrMessage(null);
      setIsLoading(true);

      try {
        const result = await login(response.credential);
        setUser(result.user);
        router.push('/');
      } catch (error) {
        const err = error as AxiosError<ApiErrorResponse | { error?: string }>;
        const status = err.response?.status;
        const responseError = err.response?.data?.error;

        if (status === 401) {
          setErrMessage('Недійсний токен Google. Спробуйте увійти ще раз.');
        } else if (status === 403) {
          setErrMessage('Доступ заборонено. Перевірте налаштування Origin/заголовків.');
        } else if (typeof responseError === 'string') {
          setErrMessage(responseError);
        } else {
          setErrMessage(
            responseError?.message ||
            err.message ||
            'Не вдалося виконати вхід через Google.'
          );
        }
      } finally {
        setIsLoading(false);
      };
    };

    win.google.accounts.id.initialize({
      client_id: clientId,
      callback: handleCredentialResponse,
    });

    buttonContainerRef.current.innerHTML = '';
    win.google.accounts.id.renderButton(buttonContainerRef.current, {
      theme: 'outline',
      size: 'large',
      shape: 'pill',
      text: 'continue_with',
      width: 280,
      locale: 'uk',
    });
  }, [isScriptLoaded, clientId, router, setUser]);

  const displayError =
    errMessage || (!clientId ? 'Не вказано NEXT_PUBLIC_GOOGLE_CLIENT_ID у .env.local' : null);

  return (
    <section className={css.card}>
      <Script
        src="https://accounts.google.com/gsi/client?hl=uk"
        strategy="afterInteractive"
        onLoad={() => setIsScriptLoaded(true)}
        onError={() =>
          setErrMessage('Не вдалося завантажити сервіс авторизації Google.')
        }
      />

      <div className={css.iconWrapper} aria-hidden="true">
        <svg
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="8" cy="21" r="1" />
          <circle cx="19" cy="21" r="1" />
          <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
        </svg>
      </div>

      <div className={css.textBlock}>
        <h2 className={css.title}>Вітаємо у Family-Stock</h2>
        <p className={css.subtitle}>
          Увійдіть через Google, щоб синхронізувати списки покупок з родиною
        </p>
      </div>

      <div className={css.buttonArea}>
        <div
          ref={buttonContainerRef}
          className={`${css.googleBtnSlot} ${isLoading ? css.disabled : ''}`}
        />
        {isLoading && <p className={css.loadingText}>Виконується вхід...</p>}
      </div>

      {displayError && (
        <p className={css.errorText} role="alert">
          {displayError}
        </p>
      )}
    </section>
  );
};

export default Login;