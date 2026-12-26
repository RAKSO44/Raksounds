import { InstrumentCode } from './instruments';

/** Lo que puede salir mal, para que la pantalla lo explique. */
export type AccountProblem =
  /** No se llegó al servidor. */
  | 'offline'
  | 'bad-credentials'
  /** Demasiados fallos seguidos: hay que esperar `waitSeconds`. */
  | 'paused'
  /** La contraseña es correcta, pero falta el código del correo. */
  | 'unconfirmed'
  | 'email-taken'
  | 'username-taken'
  | 'invalid-code'
  /** Se pidieron demasiados correos seguidos. */
  | 'too-many-emails'
  | 'email-not-sent'
  | 'invalid-data'
  /** La sesión ya no vale: hay que volver a entrar. */
  | 'session-ended'
  | 'service';

export type AccountResult<T = null> =
  | { readonly ok: true; readonly value: T }
  | {
      readonly ok: false;
      readonly problem: AccountProblem;
      /** Con `paused`. */
      readonly waitSeconds?: number;
      /** Con `unconfirmed`: a qué correo se envió el código. */
      readonly email?: string;
    };

export interface Profile {
  readonly userId: string;
  readonly email: string;
  readonly username: string;
  /** Vacío si no lo indicó. */
  readonly firstName: string;
  readonly lastName: string;
  readonly instruments: readonly InstrumentCode[];
}

export interface Registration {
  readonly email: string;
  readonly password: string;
  readonly username: string;
  readonly isOldEnough: boolean;
  readonly acceptsPolicy: boolean;
}

export type ProfileDetails = Pick<Profile, 'firstName' | 'lastName' | 'instruments'>;

/** La cuenta en el servidor. Todo lo demás de la app funciona sin ella. */
export interface IAccountService {
  /** Crea la cuenta y envía el código de confirmación. */
  register(registration: Registration): Promise<AccountResult>;
  /** Confirma el correo y deja la sesión iniciada. */
  confirmEmail(email: string, code: string): Promise<AccountResult>;
  resendCode(email: string): Promise<AccountResult>;
  /** `identifier` es el correo o el nombre de usuario. */
  signIn(identifier: string, password: string): Promise<AccountResult>;
  sendRecoveryCode(email: string): Promise<AccountResult>;
  resetPassword(email: string, code: string, password: string): Promise<AccountResult>;
  loadProfile(): Promise<AccountResult<Profile>>;
  changeUsername(username: string): Promise<AccountResult>;
  saveDetails(details: ProfileDetails): Promise<AccountResult>;
  /** Cierra la sesión de este dispositivo, también sin internet. */
  signOut(): Promise<void>;
}
