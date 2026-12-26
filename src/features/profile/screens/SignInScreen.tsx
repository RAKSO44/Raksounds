import { useRef, useState } from 'react';
import { TextInput } from 'react-native';

import { normalizeIdentifier } from '@/domain/account';
import { useAccountStore } from '@/shared/account';
import { PushButton, TextField } from '@/shared/design-system';
import { useScreenRouter } from '@/shared/navigation';

import { FormScreen } from '../components';
import { account } from '../hooks/useAccount';
import { useAccountRequest } from '../hooks/useAccountRequest';
import { useCountdown } from '../hooks/useCountdown';
import { clock, PROBLEM_MESSAGES } from '../messages';

export function SignInScreen() {
  const router = useScreenRouter();
  const { busy, failure, run } = useAccountRequest();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  // La pausa es de una cuenta: con otro correo o usuario se puede probar ya.
  const [pausedIdentifier, setPausedIdentifier] = useState<string | null>(null);
  const pause = useCountdown();
  const isPaused = pause.seconds > 0 && pausedIdentifier === normalizeIdentifier(identifier);
  const passwordRef = useRef<TextInput>(null);
  const canSubmit = !busy && !isPaused && identifier.trim() !== '' && password !== '';

  const submit = async () => {
    if (!canSubmit) return;
    const result = await run(() => account.signIn(identifier, password));
    if (result.ok) return router.dismissTo('/profile');
    if (result.problem === 'paused' && result.waitSeconds !== undefined) {
      setPausedIdentifier(normalizeIdentifier(identifier));
      pause.start(result.waitSeconds);
    }
    if (result.problem === 'unconfirmed' && result.email !== undefined) {
      useAccountStore.getState().setPendingEmail(result.email);
      // El código del registro pudo vencer. Si este correo no sale, allí se pide otro.
      await account.resendCode(result.email).catch(() => undefined);
      router.replace('/account/confirm');
    }
  };

  const error = isPaused
    ? `${PROBLEM_MESSAGES.paused} Vuelve a probar en ${clock(pause.seconds)}, o recupera tu contraseña.`
    : failure !== null && failure.problem !== 'paused'
      ? PROBLEM_MESSAGES[failure.problem]
      : null;

  return (
    <FormScreen
      title="Iniciar sesión"
      error={error}
      actions={
        <>
          <PushButton
            tone="secondary"
            label={busy ? 'Entrando…' : 'Entrar'}
            fullWidth
            yieldsToScroll
            disabled={!canSubmit}
            onPress={submit}
          />
          <PushButton
            variant="selectable"
            label="Olvidé mi contraseña"
            fullWidth
            yieldsToScroll
            onPress={() => router.push('/account/recover')}
          />
        </>
      }
    >
      <TextField
        label="Correo o nombre de usuario"
        value={identifier}
        onChangeText={setIdentifier}
        keyboardType="email-address"
        autoComplete="username"
        textContentType="username"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <TextField
        ref={passwordRef}
        label="Contraseña"
        password
        value={password}
        onChangeText={setPassword}
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
    </FormScreen>
  );
}
