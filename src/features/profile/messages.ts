import {
  AccountProblem,
  PASSWORD_MIN_LENGTH,
  PasswordProblem,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  UsernameProblem,
} from '@/domain/account';

export const PROBLEM_MESSAGES: Record<AccountProblem, string> = {
  offline: 'No hay conexión a internet. Conéctate y vuelve a intentarlo.',
  'bad-credentials': 'El correo, el usuario o la contraseña no son correctos.',
  paused: 'Demasiados intentos seguidos.',
  unconfirmed: 'Te falta confirmar el correo.',
  'email-taken': 'Ya hay una cuenta con ese correo. Prueba a iniciar sesión.',
  'username-taken': 'Ese nombre de usuario ya está en uso. Elige otro.',
  'invalid-code': 'El código no es correcto o ya venció. Revísalo o pide otro.',
  'too-many-emails': 'Se enviaron demasiados correos. Espera un momento y vuelve a pedirlo.',
  'email-not-sent': 'No pudimos enviar el correo. Revisa que esté bien escrito.',
  'invalid-data': 'Revisa los datos: hay algo que no es válido.',
  'session-ended': 'Tu sesión terminó. Vuelve a entrar.',
  service: 'Algo falló de nuestro lado. Inténtalo de nuevo en un momento.',
};

export const USERNAME_MESSAGES: Record<UsernameProblem, string> = {
  length: `Debe tener entre ${USERNAME_MIN_LENGTH} y ${USERNAME_MAX_LENGTH} caracteres.`,
  characters: 'Solo letras sin tilde, números, punto y guion bajo.',
  edges: 'Debe empezar y terminar en letra o número.',
  letter: 'Debe llevar al menos una letra.',
};

export const PASSWORD_MESSAGES: Record<PasswordProblem, string> = {
  short: `Debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`,
  long: 'Es demasiado larga.',
};

/** 299 → "4:59". */
export const clock = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
