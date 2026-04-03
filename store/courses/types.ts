import type { RandomProduct } from "../../services/api/public";

export type Course = {
  id: string;
  title: string;
  description: string;
  thumbnail?: string;
  instructorName: string;
  raw: RandomProduct;
};
