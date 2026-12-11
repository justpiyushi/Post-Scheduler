import { isAxiosError } from "axios";

export function errorMessage(error: unknown, fallback: string) {
  if (isAxiosError<{ message?: string } | string>(error)) {
    const details = error.response?.data;
    if (typeof details === "string" && details) return details;
    if (details && typeof details === "object" && details.message) return details.message;
  }

  return error instanceof Error ? error.message : fallback;
}
