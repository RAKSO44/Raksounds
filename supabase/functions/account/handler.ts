import {
  isEmail,
  isValidEmail,
  normalizeIdentifier,
  passwordProblem,
  pauseSeconds,
  usernameProblem,
} from '../../../src/domain/account/rules.ts';

/**
 * Lo que la app no puede hacer por su cuenta: crear la cuenta con su perfil,
 * entrar contando los fallos, recuperar la contraseña y cambiar el nombre de
 * usuario. Aquí solo están las decisiones; Supabase va detrás de `Backend`.
 */

export interface AuthUser {
  readonly id: string;
  readonly email: string;
  readonly confirmed: boolean;
}

export interface Session {
  readonly accessToken: string;
  readonly refreshToken: string;
}

export interface Attempts {
  readonly failures: number;
  readonly pausedUntilMs: number;
}

export type SignUpOutcome = { userId: string } | 'email-taken' | EmailFailure | 'service';
type EmailFailure = 'too-many-emails' | 'email-not-sent';

export interface Backend {
  findByEmail(email: string): Promise<AuthUser | null>;
  findByUsername(username: string): Promise<AuthUser | null>;
  /** El usuario de la sesión que trae la petición, o `null`. */
  currentUserId(): Promise<string | null>;
  /** Crea el usuario sin confirmar y envía el código. */
  signUp(email: string, password: string): Promise<SignUpOutcome>;
  deleteUser(userId: string): Promise<void>;
  /** Perfil, contador de fallos y aceptación de la política vigente. */
  createAccountRows(userId: string, username: string): Promise<'done' | 'username-taken'>;
  signIn(email: string, password: string): Promise<Session | 'bad-credentials' | 'unconfirmed'>;
  attempts(userId: string): Promise<Attempts>;
  /** Suma un fallo y devuelve el total. */
  addFailure(userId: string): Promise<number>;
  pauseUntil(userId: string, untilMs: number): Promise<void>;
  clearAttempts(userId: string): Promise<void>;
  /** Cambia la contraseña con el código del correo. */
  resetPassword(
    email: string,
    code: string,
    password: string,
  ): Promise<{ userId: string } | 'invalid-code'>;
  renameUser(userId: string, username: string): Promise<'done' | 'username-taken'>;
}

/** Los `problem` son los de `AccountProblem`, en `src/domain/account`. */
export type Reply =
  | { readonly ok: true; readonly session?: Session }
  | {
      readonly ok: false;
      readonly problem: string;
      readonly waitSeconds?: number;
      readonly email?: string;
    };

type Body = Readonly<Record<string, unknown>>;

const DONE: Reply = { ok: true };
const fail = (problem: string): Reply => ({ ok: false, problem });
const text = (value: unknown): string => (typeof value === 'string' ? value : '');

async function register(body: Body, backend: Backend): Promise<Reply> {
  const email = normalizeIdentifier(text(body.email));
  const username = normalizeIdentifier(text(body.username));
  const password = text(body.password);
  if (
    !isValidEmail(email) ||
    usernameProblem(username) !== null ||
    passwordProblem(password) !== null ||
    body.isOldEnough !== true ||
    body.acceptsPolicy !== true
  ) {
    return fail('invalid-data');
  }

  const [byEmail, byUsername] = await Promise.all([
    backend.findByEmail(email),
    backend.findByUsername(username),
  ]);
  if (byEmail?.confirmed) return fail('email-taken');
  if (byUsername?.confirmed) return fail('username-taken');
  // Una cuenta sin confirmar no reserva nada. Hay que borrarla y no reutilizarla:
  // Supabase conservaría la contraseña del primer registro, quizá de otra persona.
  for (const id of new Set([byEmail?.id, byUsername?.id])) {
    if (id !== undefined) await backend.deleteUser(id);
  }

  const created = await backend.signUp(email, password);
  if (typeof created === 'string') return fail(created);
  try {
    if ((await backend.createAccountRows(created.userId, username)) === 'done') return DONE;
  } catch (error) {
    await backend.deleteUser(created.userId);
    throw error;
  }
  // Otra persona registró ese nombre a la vez.
  await backend.deleteUser(created.userId);
  return fail('username-taken');
}

async function signIn(body: Body, backend: Backend, now: number): Promise<Reply> {
  const identifier = normalizeIdentifier(text(body.identifier));
  const password = text(body.password);
  if (identifier === '' || password === '') return fail('invalid-data');

  const user = isEmail(identifier)
    ? await backend.findByEmail(identifier)
    : await backend.findByUsername(identifier);
  // La misma respuesta que con una contraseña equivocada: no se dice cuál falló.
  if (user === null) return fail('bad-credentials');

  const { failures, pausedUntilMs } = await backend.attempts(user.id);
  if (pausedUntilMs > now) return paused(Math.ceil((pausedUntilMs - now) / 1000));

  const outcome = await backend.signIn(user.email, password);
  if (outcome === 'bad-credentials') {
    const seconds = pauseSeconds(await backend.addFailure(user.id));
    if (seconds === 0) return fail('bad-credentials');
    await backend.pauseUntil(user.id, now + seconds * 1000);
    return paused(seconds);
  }
  if (failures > 0) await backend.clearAttempts(user.id);
  // Solo aquí se devuelve el correo: la contraseña ya demostró que es su cuenta.
  if (outcome === 'unconfirmed') return { ok: false, problem: 'unconfirmed', email: user.email };
  return { ok: true, session: outcome };
}

const paused = (waitSeconds: number): Reply => ({ ok: false, problem: 'paused', waitSeconds });

async function resetPassword(body: Body, backend: Backend): Promise<Reply> {
  const email = normalizeIdentifier(text(body.email));
  const code = text(body.code).trim();
  const password = text(body.password);
  // Antes de gastar el código, que solo sirve una vez.
  if (!isValidEmail(email) || code === '' || passwordProblem(password) !== null) {
    return fail('invalid-data');
  }
  const outcome = await backend.resetPassword(email, code, password);
  if (outcome === 'invalid-code') return fail(outcome);
  await backend.clearAttempts(outcome.userId);
  return DONE;
}

async function changeUsername(body: Body, backend: Backend): Promise<Reply> {
  const userId = await backend.currentUserId();
  if (userId === null) return fail('session-ended');
  const username = normalizeIdentifier(text(body.username));
  if (usernameProblem(username) !== null) return fail('invalid-data');

  const holder = await backend.findByUsername(username);
  if (holder?.id === userId) return DONE;
  if (holder?.confirmed) return fail('username-taken');
  if (holder != null) await backend.deleteUser(holder.id);
  const outcome = await backend.renameUser(userId, username);
  return outcome === 'done' ? DONE : fail(outcome);
}

export async function handleAccount(body: Body, backend: Backend, now: number): Promise<Reply> {
  switch (body.action) {
    case 'register':
      return register(body, backend);
    case 'sign-in':
      return signIn(body, backend, now);
    case 'reset-password':
      return resetPassword(body, backend);
    case 'change-username':
      return changeUsername(body, backend);
    default:
      return fail('invalid-data');
  }
}
