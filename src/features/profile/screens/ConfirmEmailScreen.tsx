import { useState } from 'react';
import { Redirect } from 'expo-router';

import { CODE_LENGTH } from '@/domain/account';
import { useAccountStore } from '@/shared/account';
import { PushButton, TextField } from '@/shared/design-system';
import { useScreenRouter } from '@/shared/navigation';

import { FormScreen } from '../components';
import { account } from '../hooks/useAccount';
import { useAccountRequest } from '../hooks/useAccountRequest';
import { PROBLEM_MESSAGES } from '../messages';

export function ConfirmEmailScreen() {
  const router = useScreenRouter();
  const { busy, running, failure, run } = useAccountRequest();
  // Se lee una vez: al confirmar deja de estar pendiente y la pantalla aún se ve.
  const [email] = useState(() => useAccountStore.getState().pendingEmail);
  const [code, setCode] = useState('');
  const [resent, setResent] = useState(false);
  if (email === null) return <Redirect href="/profile" />;

  const canSubmit = !busy && code.trim().length === CODE_LENGTH;
  const submit = async () => {
    if (!canSubmit) return;
    const result = await run(() => account.confirmEmail(email, code));
    // Lo opcional se ofrece justo ahora, y se puede dejar para después.
    if (result.ok) router.replace('/account/edit');
  };
  const resend = async () => {
    if (busy) return;
    setResent(false);
    const result = await run(() => account.resendCode(email), 'resend');
    setResent(result.ok);
  };

  return (
    <FormScreen
      title="Confirma tu correo"
      intro={`Escribe el código que enviamos a ${email}. Si no lo ves, mira en el correo no deseado.`}
      error={failure === null ? null : PROBLEM_MESSAGES[failure.problem]}
      actions={
        <>
          <PushButton
            tone="secondary"
            label="Confirmar"
            busy={running === 'main'}
            busyLabel="Confirmando"
            fullWidth
            yieldsToScroll
            disabled={!canSubmit}
            onPress={submit}
          />
          <PushButton
            variant="selectable"
            label="Enviar otro código"
            busy={running === 'resend'}
            busyLabel="Enviando"
            fullWidth
            yieldsToScroll
            onPress={resend}
          />
          <PushButton
            variant="selectable"
            label="Me equivoqué de correo"
            fullWidth
            yieldsToScroll
            onPress={() => {
              if (!busy) router.replace('/account/sign-up');
            }}
          />
        </>
      }
    >
      <TextField
        label="Código"
        hint={resent ? 'Listo: te enviamos un código nuevo. El anterior ya no sirve.' : undefined}
        value={code}
        onChangeText={setCode}
        maxLength={CODE_LENGTH}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        onSubmitEditing={submit}
      />
    </FormScreen>
  );
}
