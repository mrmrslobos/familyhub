import { z } from 'zod';

// Extract a friendly error message from a Zod error. Returns the
// first issue message by default.
export function getZodErrorMessage(err: unknown): string {
  if (err instanceof z.ZodError && err.issues.length > 0) {
    return err.issues[0].message;
  }
  return 'Invalid input';
}