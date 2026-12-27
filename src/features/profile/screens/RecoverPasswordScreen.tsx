import { useState } from 'react';

import {
  CODE_LENGTH,
  isValidEmail,
  normalizeIdentifier,
  PASSWORD_MIN_LENGTH,
  passwordProblem,
} from '@/domain/account';
import { PushButton, TextField } from '@/shared/design-system';
import { useScreenRouter } from '@/shared/navigation';

import { FormScreen } from '../components';
import { account } from '../hooks/useAccount';
import { useAccountRequest } from '../hooks/useAccountRequest';
import { PASSWORD_MESSAGES, PROBLEM_MESSAGES } from '../messages';

type Step = 'email' | 'password' | 'done';

export function RecoverPasswordScreen() {
  const router = useScreenRouter();
  const { busy, running, failure, run } = useAccountRequest();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const cleanEmail = normalizeIdentifier(email);
  const wrongPassword = passwordProblem(password);
  const error = failure === null ? null : PROBLEM_MESSAGES[failure.problem];

  const sendCode = async () => {
    if (busy || !isValidEmail(cleanEmail)) return;
    const source = step === 'email' ? 'main' : 'resend';
    if ((await run(() => account.sendRecoveryCode(cleanEmail), source)).ok) setStep('password');
  };
  const canSave = !busy && code.trim().length === CODE_LENGTH && wrongPassword === null;
  const save = async () => {
    if (!canSave) return;
    if ((await run(() => account.resetPassword(cleanEmail, code, password))).ok) setStep('done');
  };

  if (step === 'done') {
    return (
      <FormScreen
        title="Recuperar contraseña"
        intro="Listo, ya puedes entrar con tu contraseña."
        actions={
          <PushButton
            tone="secondary"
            label="Iniciar sesión"
            fullWidth
            onPress={() => router.replace('/account/sign-in')}
          />
        }
      >
        {null}
      </FormScreen>
    );
  }

  if (step === 'email') {
    return (
      <FormScreen
        title="Recuperar contraseña"
        intro="Escribe el correo de tu cuenta y te enviaremos un código."
        error={error}
        actions={
          <PushButton
            tone="secondary"
            label="Enviar código"
            busy={busy}
            busyLabel="Enviando"
            fullWidth
            yieldsToScroll
            disabled={!isValidEmail(cleanEmail)}
            onPress={sendCode}
          />
        }
      >
        <TextField
          label="Correo"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoComplete="email"
          textContentType="emailAddress"
          onSubmitEditing={sendCode}
        />
      </FormScreen>
    );
  }

  return (
    <FormScreen
      title="Recuperar contraseña"
      // No se dice si la cuenta existe: cualquiera puede escribir el correo de otro.
      intro={`Si hay una cuenta con ${cleanEmail}, te llegará un código. Mira también en el correo no deseado.`}
      error={error}
      actions={
        <>
          <PushButton
            tone="secondary"
            label="Guardar contraseña"
            busy={running === 'main'}
            busyLabel="Guardando"
            fullWidth
            yieldsToScroll
            disabled={!canSave}
            onPress={save}
          />
          <PushButton
            variant="selectable"
            label="Enviar otro código"
            fullWidth
            yieldsToScroll
            busy={running === 'resend'}
            busyLabel="Enviando"
            onPress={sendCode}
          />
        </>
      }
    >
      <TextField
        label="Código"
        value={code}
        onChangeText={setCode}
        maxLength={CODE_LENGTH}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
      />
      <TextField
        label="Contraseña nueva"
        hint={`Al menos ${PASSWORD_MIN_LENGTH} caracteres. Puede ser la misma de antes.`}
        error={password !== '' && wrongPassword === 'long' ? PASSWORD_MESSAGES.long : null}
        password
        value={password}
        onChangeText={setPassword}
        autoComplete="new-password"
        textContentType="newPassword"
        onSubmitEditing={save}
      />
    </FormScreen>
  );
}
