export interface ApiEnvelope<T, M = Record<string, unknown>> {
  data: T;
  meta: M;
  error: null | { code: string; message: string };
}

/**
 * Carries the server's error `code` as a real property (not just baked into
 * the message), so callers like `isConflict()` can keep doing duck-typed
 * inspection (`error.code === 'conflict'`) no matter which gateway function
 * threw — instead of each one choosing its own ad hoc throw shape and losing
 * the server's message along the way.
 */
export class ApiError extends Error {
  constructor(public readonly code: string, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Throws `ApiError` when the envelope carries one, otherwise returns `data`. */
export function unwrap<T, M>(response: ApiEnvelope<T, M>): T {
  if (response.error) throw new ApiError(response.error.code, response.error.message);
  return response.data;
}
