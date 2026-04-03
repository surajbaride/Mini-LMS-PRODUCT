import { http } from "./http";
import type { ApiEnvelope } from "./types";

/** FreeAPI returns 4xx with a JSON body; default Axios would throw and hide `errors` / `message`. */
function allowClientErrorStatuses(status: number) {
  return status >= 200 && status < 500;
}

export type LoginRequest = {
  email?: string;
  username?: string;
  password: string;
};

export type RegisterRequest = {
  email: string;
  username: string;
  password: string;
};

export type User = {
  _id: string;
  email?: string;
  username?: string;
  avatar?: {
    url?: string;
  };
};

export type AuthPayload = {
  user: User;
  accessToken?: string;
  refreshToken?: string;
  token?: string;
};

export async function login(req: LoginRequest) {
  const res = await http.post<ApiEnvelope<AuthPayload>>("/users/login", req, {
    validateStatus: allowClientErrorStatuses,
  });
  return res.data;
}

export async function register(req: RegisterRequest) {
  const res = await http.post<ApiEnvelope<AuthPayload>>("/users/register", req, {
    validateStatus: allowClientErrorStatuses,
  });
  return res.data;
}

export async function getCurrentUser() {
  const res = await http.get<ApiEnvelope<User>>("/users/current-user");
  return res.data;
}

