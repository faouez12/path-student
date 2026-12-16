export class ApiClientError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
  }
}

type ErrorPayload = {
  error?: {
    code?: string;
    message?: string;
  };
  message?: string;
};

/**
 * Typed JSON fetch wrapper sending cookies automatically and normalizing backend errors.
 */
export async function apiFetch<T>(
  input: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(input, {
    credentials: "include",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    let payload: ErrorPayload = {};
    try {
      payload = (await response.json()) as ErrorPayload;
    } catch {
      // ignore non-json error response
    }
    const code = payload.error?.code ?? "HTTP_ERROR";
    const message =
      payload.error?.message ??
      payload.message ??
      `Request failed (${response.status})`;
    throw new ApiClientError(response.status, code, message);
  }

  return (await response.json()) as T;
}
