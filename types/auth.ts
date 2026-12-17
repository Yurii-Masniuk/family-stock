export interface User {
  _id: string;
  email: string;
  name: string;
  picture: string | null;
  createdAt: string;
  updatedAt: string;
};

export interface LoginResult {
  user: User;
  csrfToken: string;
  expiresAt: string;
};