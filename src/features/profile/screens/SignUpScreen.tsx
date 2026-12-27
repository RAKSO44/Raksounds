import { useState } from 'react';

import {
  isValidEmail,
  normalizeIdentifier,
  passwordProblem,
  USERNAME_MAX_LENGTH,
  usernameProblem,
} from '@/domain/account';
import { useAccountStore } from '@/shared/account';
import { CheckRow, PushButton, TextField } from '@/shared/design-system';
import { useScreenRouter } from '@/shared/navigation';

import { FormScreen } from '../components';
import { account } from '../hooks/useAccount';
import { useAccountRequest } from '../hooks/useAccountRequest';
import { PASSWORD_MESSAGES, PROBLEM_MESSAGES, USERNAME_MESSAGES } from '../messages';

export function SignUpScreen() {
  const router = useScreenRouter();
  const { busy, failure, run } = useAccountRequest();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [acceptsPolicy, setAcceptsPolicy] = useState(false);
  /** Un campo vacío solo se reclama al intentar enviar; uno a medias, mientras se escribe. */
  const [tried, setTried] = useState(false);

  const cleanEmail = normalizeIdentifier(email);
  const wrongUsername = usernameProblem(normalizeIdentifier(username));
  const wrongPassword = passwordProblem(password);
  const isValid =
    isValidEmail(cleanEmail) && wrongUsername === null && wrongPassword === null && acceptsPolicy;

  const shows = (text: string) => tried || text !== '';

  const submit = async () => {
    setTried(true);
    if (!isValid || busy) return;
    const result = await run(() =>
      account.register({ email: cleanEmail, username, password, acceptsPolicy }),
    );
    if (!result.ok) return;
    useAccountStore.getState().setPendingEmail(cleanEmail);
    router.replace('/account/confirm');
  };

  return (
    <FormScreen
      title="Crear cuenta"
      error={
        failure !== null
          ? PROBLEM_MESSAGES[failure.problem]
          : tried && !acceptsPolicy
            ? 'Debes aceptar la política de privacidad.'
            : null
      }
      actions={
        <PushButton
          tone="secondary"
          label="Crear cuenta"
          busy={busy}
          busyLabel="Creando"
          fullWidth
          yieldsToScroll
          onPress={submit}
        />
      }
    >
      <TextField
        label="Correo"
        error={shows(email) && !isValidEmail(cleanEmail) ? 'Escribe un correo válido.' : null}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
      />
      <TextField
        label="Nombre de usuario"
        error={shows(username) && wrongUsername !== null ? USERNAME_MESSAGES[wrongUsername] : null}
        value={username}
        onChangeText={setUsername}
        maxLength={USERNAME_MAX_LENGTH}
        autoComplete="username-new"
        textContentType="username"
      />
      <TextField
        label="Contraseña"
        error={shows(password) && wrongPassword !== null ? PASSWORD_MESSAGES[wrongPassword] : null}
        password
        value={password}
        onChangeText={setPassword}
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <CheckRow
        label="Acepto la"
        link={{ text: 'política de privacidad', onPress: () => router.push('/privacidad') }}
        checked={acceptsPolicy}
        onChange={setAcceptsPolicy}
        hasError={tried && !acceptsPolicy}
      />
    </FormScreen>
  );
}
