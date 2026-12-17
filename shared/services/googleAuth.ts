// import { LoginResult, User } from "@/types/auth";
// import { proxyServer } from "./server-config"

// const setToken = (token: string) => {
//   proxyServer.defaults.headers.common['x-csrf-token'] = token;
// };

// export const login = async (credential: string) => {
//   const res = await proxyServer.post<LoginResult>('/auth/google', { credential }, {
//     headers: {
//       'X-Requested-With': "we-do-web",
//     },
//   });
//   setToken(res.data.csrfToken);
//   console.log(res.data);  
//   return res.data;
// };

// export const getMe = async () => { 
//   const res = await proxyServer.get<User>('/auth/me');
//   const token = await proxyServer.get<{csrfToken:string}>('/auth/csrf');
//   setToken(token.data.csrfToken);
//   return res.data;
// };

// export const logout = async () => { 
//   await proxyServer.post('/auth/logout');
//   delete proxyServer.defaults.headers.common['x-csrf-token'];
// };

import { LoginResult, User } from "@/types/auth";
import { proxyServer } from "./server-config";

const setToken = (token: string) => {
  proxyServer.defaults.headers.common["x-csrf-token"] = token;
};

export const login = async (credential: string): Promise<LoginResult> => {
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
  setToken(result.csrfToken);
  return result;
};

export const getMe = async (): Promise<User> => {
  const res = await proxyServer.get<{ data: User }>("/auth/me");
  const tokenRes = await proxyServer.get<{ data: { csrfToken: string } }>(
    "/auth/csrf"
  );
  setToken(tokenRes.data.data.csrfToken);
  return res.data.data;
};

export const logout = async (): Promise<void> => {
  await proxyServer.post("/auth/logout");
  delete proxyServer.defaults.headers.common["x-csrf-token"];
};