import type { ApiEnvelope } from "./types";
import { http } from "./http";

export type RandomUser = {
  name?: { first?: string; last?: string };
  email?: string;
  picture?: { thumbnail?: string; medium?: string; large?: string };
  login?: { uuid?: string };
};

export type RandomProduct = {
  id?: number;
  title?: string;
  description?: string;
  thumbnail?: string;
  /** Some API shapes use plural or alternate keys */
  images?: string[] | string;
  image?: string;
  photo?: string;
  url?: string;
  price?: number;
  rating?: number;
  brand?: string;
  category?: string;
};

export async function fetchInstructors(limit = 20) {
  const res = await http.get<ApiEnvelope<{ data: RandomUser[] }>>(
    "/public/randomusers",
    { params: { limit } }
  );
  return res.data;
}

export async function fetchCourses(limit = 30, skip = 0) {
  const res = await http.get<ApiEnvelope<{ data: RandomProduct[] }>>(
    "/public/randomproducts",
    { params: { limit, skip } }
  );
  return res.data;
}

