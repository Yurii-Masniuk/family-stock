// import { LoginResult, User } from "@/types/auth";
// import { proxyServer } from "./server-config";

// const setToken = (token: string) => {
//   proxyServer.defaults.headers.common["x-csrf-token"] = token;
// };

// export const login = async (credential: string): Promise<LoginResult> => {
//   const res = await proxyServer.post<{ data: LoginResult }>(
//     "/auth/google",
//     { credential },
//     {
//       headers: {
//         "X-Requested-With": "we-do-web",
//       },
//     }
//   );
//   const result = res.data.data;
//   setToken(result.csrfToken);
//   return result;
// };

// export const getMe = async (): Promise<User> => {
//   const res = await proxyServer.get<{ data: User }>("/auth/me");
//   const tokenRes = await proxyServer.get<{ data: { csrfToken: string } }>(
//     "/auth/csrf"
//   );
//   setToken(tokenRes.data.data.csrfToken);
//   return res.data.data;
// };

// export const logout = async (): Promise<void> => {
//   await proxyServer.post("/auth/logout");
//   delete proxyServer.defaults.headers.common["x-csrf-token"];
// };

import { LoginResult, User } from "@/types/auth";
import { proxyServer } from "./server-config";

/**
 * Встановлює CSRF-токен у дефолтні заголовки axios-клієнта.
 */
const setToken = (token: string) => {
  proxyServer.defaults.headers.common["x-csrf-token"] = token;
};

/**
 * Видаляє CSRF-токен із дефолтних заголовків axios-клієнта.
 */
const clearToken = () => {
  delete proxyServer.defaults.headers.common["x-csrf-token"];
};

// In-flight проміси для дедуплікації паралельних запитів
let meInFlight: Promise<User> | null = null;
let csrfInFlight: Promise<string> | null = null;

/**
 * Гарантує наявність актуального CSRF-токена.
 * Якщо токен уже є і не передано `force = true`, повторний запит не виконується.
 */
export const ensureCsrfToken = async (force = false): Promise<string> => {
  const existing = proxyServer.defaults.headers.common["x-csrf-token"];
  if (!force && typeof existing === "string" && existing.length > 0) {
    return existing;
  }

  if (csrfInFlight) {
    return csrfInFlight;
  }

  csrfInFlight = proxyServer
    .get<{ data: { csrfToken: string } }>("/auth/csrf")
    .then((tokenRes) => {
      const token = tokenRes.data.data.csrfToken;
      setToken(token);
      return token;
    })
    .finally(() => {
      csrfInFlight = null;
    });

  return csrfInFlight;
};

/**
 * Авторизація через Google credential та збереження CSRF-токена.
 */
export const login = async (credential: string): Promise<LoginResult> => {
  try {
    const res = await proxyServer.post<{ data: LoginResult }>(
      "/auth/google",
      { credential },
      {
        headers: {
          "X-Requested-With": "we-do-web",
        },
      }
    );
    const result = res.data.data;
    if (result?.csrfToken) {
      setToken(result.csrfToken);
    }
    return result;
  } catch (error) {
    clearToken();
    throw error;
  }
};

/**
 * Отримує поточного користувача та за потреби підтягує CSRF-токен.
 * Паралельні виклики зливаються в один запит.
 */
export const getMe = async (): Promise<User> => {
  if (meInFlight) {
    return meInFlight;
  }

  meInFlight = (async () => {
    try {
      const res = await proxyServer.get<{ data: User }>("/auth/me");
      await ensureCsrfToken();
      return res.data.data;
    } catch (error) {
      throw error;
    }
  })().finally(() => {
    meInFlight = null;
  });

  return meInFlight;
};

/**
 * Вихід із системи та очищення CSRF-токена.
 */
export const logout = async (): Promise<void> => {
  try {
    await proxyServer.post("/auth/logout");
  } finally {
    clearToken();
  }
};