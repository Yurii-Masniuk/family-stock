'use client';

import axios from 'axios';

export interface User {
  _id: string;
  email: string;
  name: string;
  picture: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResult {
  user: User;
  csrfToken: string;
  expiresAt: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface ApiEnvelope<T> {
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

type ApiOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
};

let csrfToken: string | null = null;

export const apiInstance = axios.create({
    withCredentials: true,
    baseURL: process.env.NEXT_PUBLIC_API_ORIGIN,
});

apiInstance.interceptors.request.use(config => {

    const method = (config.method ?? 'get').toUpperCase();
    if (config.url === '/auth/google') {
        config.headers.set('X-Requested-With', 'we-do-web');
    } else if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
        if (!csrfToken) {
            throw new Error('Спочатку відновіть сесію або увійдіть');
        }

        config.headers.set('X-CSRF-Token', csrfToken);
    }

    return config;
});

apiInstance.interceptors.response.use(
  response => response,
  (error: unknown) => {
    if (axios.isAxiosError<ApiEnvelope<unknown>>(error)) {
      // Мережева помилка: сервер не повернув HTTP-відповідь.
      if (!error.response) {
        return Promise.reject(error);
      }

      const { status, data } = error.response;

      return Promise.reject(
        new ApiError(
          data?.error?.message ?? `HTTP ${status}`,
          status,
          data?.error?.code,
        ),
      );
    }

    return Promise.reject(error);
  },
);

export async function api<T>(
  path: string,
  options: ApiOptions = {},
): Promise<T> {
  const response = await apiInstance.request<ApiEnvelope<T>>({
    url: path,
    method: options.method ?? 'GET',
    data: options.body,
    headers:
      options.body !== undefined
        ? { 'Content-Type': 'application/json' }
        : undefined,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  if (response.data?.data === undefined) {
    throw new Error('API повернув відповідь без data');
  }

  return response.data.data;
}

export async function restoreSession(): Promise<User> {
  csrfToken = null;

  const user = await api<User>('/auth/me');
  const csrf = await api<{ csrfToken: string }>('/auth/csrf');

  csrfToken = csrf.csrfToken;

  return user;
}

export async function signInWithGoogle(credential: string): Promise<User> {
  const result = await api<LoginResult>('/auth/google', {
    method: 'POST',
    body: { credential },
  });

  csrfToken = result.csrfToken;

  try {
    // Перевіряємо, чи браузер зберіг і надіслав cookie сесії.
    return await api<User>('/auth/me');
  } catch (error) {
    csrfToken = null;
    throw error;
  }
}

export async function signOut(): Promise<void> {
  try {
    await api<void>('/auth/logout', { method: 'POST' });
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) {
      throw error;
    }
  }

  csrfToken = null;
  window.google?.accounts.id.disableAutoSelect();
}