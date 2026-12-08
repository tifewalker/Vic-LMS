/**
 * Login identifiers: an email, a matric number or a tutor ID (VEC-TUT-0001).
 * Pure functions, unit tested.
 */

export type Identifier =
  | { kind: "email"; value: string }
  | { kind: "tutor_id"; value: string }
  | { kind: "matric_no"; value: string };

const TUTOR_ID = /^VEC-TUT-\d{4,}$/;

export function normaliseEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Matric numbers are stored trimmed and uppercase, with inner spaces removed. */
export function normaliseMatric(matric: string): string {
  return matric.trim().toUpperCase().replace(/\s+/g, "");
}

/** Longest matric or registration number accepted. */
export const MATRIC_MAX = 30;

/**
 * The auth password stored for a student whose password is their matric (or registration)
 * number. Supabase needs at least 6 characters, so a shorter number is padded with "#", which
 * can never appear in a matric number. The student still types just the number; the login
 * applies the same padding.
 */
export function studentPassword(matric: string): string {
  return matric.padEnd(6, "#");
}

export function parseIdentifier(raw: string): Identifier | null {
  const value = raw.trim();
  if (!value) return null;
  if (value.includes("@")) return { kind: "email", value: normaliseEmail(value) };
  const upper = value.toUpperCase();
  if (TUTOR_ID.test(upper)) return { kind: "tutor_id", value: upper };
  return { kind: "matric_no", value: normaliseMatric(value) };
}
