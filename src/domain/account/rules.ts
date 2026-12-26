/**
 * Reglas de la cuenta. Las usan la app (para avisar antes de enviar) y la Edge
 * Function `account` (que es quien decide): por eso este archivo no importa nada.
 */

export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 20;
export const PASSWORD_MIN_LENGTH = 6;
/** Supabase cifra con bcrypt, que no admite más de 72 bytes. */
export const PASSWORD_MAX_BYTES = 72;
/** `T_Perfil.Nombre` y `T_Perfil.Apellidos`. */
export const NAME_MAX_LENGTH = 100;
export const CODE_LENGTH = 6;

/** Los correos y los nombres de usuario no distinguen mayúsculas: se guardan en minúsculas. */
export const normalizeIdentifier = (text: string): string => text.trim().toLowerCase();

/** Un nombre de usuario no admite `@`, así que basta para distinguirlo de un correo. */
export const isEmail = (identifier: string): boolean => identifier.includes('@');

/** Comprobación mínima: si el correo existe de verdad lo dice el código que se le envía. */
export const isValidEmail = (email: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export type UsernameProblem = 'length' | 'characters' | 'edges' | 'letter';

/** Qué falla en un nombre de usuario ya normalizado, o `null` si vale. */
export function usernameProblem(username: string): UsernameProblem | null {
  if (!/^[a-z0-9._]*$/.test(username)) return 'characters';
  if (username.length < USERNAME_MIN_LENGTH || username.length > USERNAME_MAX_LENGTH) {
    return 'length';
  }
  if (!/^[a-z0-9].*[a-z0-9]$/.test(username)) return 'edges';
  return /[a-z]/.test(username) ? null : 'letter';
}

export type PasswordProblem = 'short' | 'long';

export function passwordProblem(password: string): PasswordProblem | null {
  if (password.length < PASSWORD_MIN_LENGTH) return 'short';
  // Cada letra con tilde o emoji ocupa varios bytes; así se cuentan sin TextEncoder.
  const bytes = encodeURIComponent(password).replace(/%[0-9A-F]{2}/g, '_').length;
  return bytes > PASSWORD_MAX_BYTES ? 'long' : null;
}

const MINUTE = 60;

/** Segundos de pausa tras ese número de fallos seguidos. */
export function pauseSeconds(failures: number): number {
  if (failures < 5) return 0;
  if (failures === 5) return MINUTE;
  if (failures === 6) return 5 * MINUTE;
  if (failures === 7) return 15 * MINUTE;
  return 60 * MINUTE;
}
