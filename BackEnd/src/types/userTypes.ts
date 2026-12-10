
export type UserRole = "customer" | "admin";

export interface User {
  id: number;
  name: string;
  surname: string;
  email: string;
  contact_number: string | null;
  address: string | null;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

export interface RegisterUserInput {
  name: string;
  surname: string;
  email: string;
  password: string;
  contact_number?: string;
  address?: string;
}

export interface LoginUserInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}
