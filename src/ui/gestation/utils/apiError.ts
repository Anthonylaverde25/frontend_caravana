/** Body of an API error (422 domain errors carry a code and context). */
export interface ApiErrorData {
  message?: string;
  code?: string;
  pending_female_ids?: number[];
  /** Field errors, by the key of what was sent. */
  errors?: Record<string, string[]>;
}

export function apiErrorData(error: unknown): ApiErrorData {
  const data = (error as { response?: { data?: ApiErrorData } } | null)?.response?.data;
  return data ?? {};
}
