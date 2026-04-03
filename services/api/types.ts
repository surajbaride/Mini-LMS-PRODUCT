export type ApiSuccess<T> = {
  statusCode: number;
  data: T;
  success: true;
  message?: string;
};

export type ApiError = {
  statusCode: number;
  data: null;
  success: false;
  errors: unknown[];
  message?: string;
};

export type ApiEnvelope<T> = ApiSuccess<T> | ApiError;

export function isApiSuccess<T>(env: ApiEnvelope<T>): env is ApiSuccess<T> {
  return env.success === true;
}

