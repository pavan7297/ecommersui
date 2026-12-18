import { HttpErrorResponse } from '@angular/common/http';

interface ApiErrorBody {
  error?: string;
  message?: string;
  details?: Record<string, string>;
}

export function apiMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (!(err instanceof HttpErrorResponse)) {
    return fallback;
  }

  if (err.status === 0) {
    return 'Cannot reach the Vibhava Foods server. Make sure the backend is running on port 2367.';
  }

  const body = err.error as unknown;

  if (typeof body === 'string' && body.trim()) {
    return body;
  }

  if (body && typeof body === 'object') {
    const parsed = body as ApiErrorBody;
    if (parsed.details && typeof parsed.details === 'object') {
      const first = Object.values(parsed.details).find((value) => typeof value === 'string' && value.trim());
      if (first) return first;
    }
    if (parsed.error) return parsed.error;
    if (parsed.message) return parsed.message;
  }

  if (err.status === 401) return 'Your session has expired. Please sign in again.';
  if (err.status === 403) return 'You do not have permission to do that.';
  if (err.status === 404) return 'That item could not be found.';

  return fallback;
}
