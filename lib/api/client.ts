/**
 * Typed HTTP client error preserving HTTP status code and structured server message.
 */
export class ApiClientError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
  }
}

/**
 * Performs a typed JSON fetch request with structured error extraction.
 */
export async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: string };
    throw new ApiClientError(
      errBody.error || `Request failed with status ${res.status}`,
      res.status
    );
  }
  return (await res.json()) as T;
}
