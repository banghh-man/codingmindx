import "server-only";

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

export function validEmail(value: string) {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

const windowMs = 60_000;
const attempts = new Map<string, { count: number; expires: number }>();

export function allowLocalAuthAttempt(email: string) {
  const now = Date.now();
  for (const [key, attempt] of attempts) {
    if (attempt.expires <= now) attempts.delete(key);
  }
  const key = normalizeEmail(email);
  const attempt = attempts.get(key);
  if (attempt) {
    if (attempt.count >= 10) return false;
    attempt.count++;
    return true;
  }
  if (attempts.size >= 100) return false;
  attempts.set(key, { count: 1, expires: now + windowMs });
  return true;
}
