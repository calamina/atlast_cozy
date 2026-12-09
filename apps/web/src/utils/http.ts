import { ApiErrorSchema } from "api-contract";

export const API_BASE_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:3000").replace(
  /\/$/,
  "",
);

export async function getRequestError(response: Response, requestName: string): Promise<Error> {
  const payload: unknown = await response.json();
  const error = ApiErrorSchema.safeParse(payload);
  if (error.success) {
    return new Error(error.data.message, { cause: error.data.code });
  }

  return new Error(`${requestName} request failed (HTTP ${response.status}).`);
}
