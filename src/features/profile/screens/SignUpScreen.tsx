import { useState } from 'react';
import { Linking } from 'react-native';

import {
  isValidEmail,
  normalizeIdentifier,
  PASSWORD_MIN_LENGTH,
  passwordProblem,
  USERNAME_MAX_LENGTH,
  usernameProblem,
} from '@/domain/account';
import { PRIVACY_POLICY_URL, useAccountStore } from '@/shared/account';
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
  const [isOldEnough, setIsOldEnough] = useState(false);
  const [acceptsPolicy, setAcceptsPolicy] = useState(false);
  /** Los errores se muestran al intentar enviar, no mientras se escribe por primera vez. */
  const [tried, setTried] = useState(false);

  const cleanEmail = normalizeIdentifier(email);
  const wrongUsername = usernameProblem(normalizeIdentifier(username));
  const wrongPassword = passwordProblem(password);
  const isValid =
    isValidEmail(cleanEmail) &&
    wrongUsername === null &&
    wrongPassword === null &&
    isOldEnough &&
    acceptsPolicy;

  const submit = async () => {
    setTried(true);
    if (!isValid || busy) return;
    const result = await run(() =>
      account.register({ email: cleanEmail, username, password, isOldEnough, acceptsPolicy }),
    );
    if (!result.ok) return;
    useAccountStore.getState().setPendingEmail(cleanEmail);
    router.replace('/account/confirm');
  };

  const missingChecks = tried && !(isOldEnough && acceptsPolicy);

  return (
    <FormScreen
      title="Crear cuenta"
      error={
        failure !== null
          ? PROBLEM_MESSAGES[failure.problem]
          : missingChecks
            ? 'Marca las dos casillas para crear la cuenta.'
            : null
      }
      actions={
        <PushButton
          tone="secondary"
          label={busy ? 'Creando…' : 'Crear cuenta'}
          fullWidth
          yieldsToScroll
          disabled={busy}
          onPress={submit}
        />
      }
    >
      <TextField
        label="Correo"
        hint="Te enviaremos un código para confirmarlo."
        error={tried && !isValidEmail(cleanEmail) ? 'Escribe un correo válido.' : null}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
      />
      <TextField
        label="Nombre de usuario"
        hint="Letras sin tilde, números, punto y guion bajo."
        error={tried && wrongUsername !== null ? USERNAME_MESSAGES[wrongUsername] : null}
        value={username}
        onChangeText={setUsername}
        maxLength={USERNAME_MAX_LENGTH}
        autoComplete="username-new"
        textContentType="username"
      />
      <TextField
        label="Contraseña"
        hint={`Al menos ${PASSWORD_MIN_LENGTH} caracteres.`}
        error={tried && wrongPassword !== null ? PASSWORD_MESSAGES[wrongPassword] : null}
        password
        value={password}
        onChangeText={setPassword}
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <CheckRow
        label="Tengo 14 años o más"
        checked={isOldEnough}
        onChange={setIsOldEnough}
        hasError={tried && !isOldEnough}
      />
      <CheckRow
        label="Acepto la política de privacidad"
        checked={acceptsPolicy}
        onChange={setAcceptsPolicy}
        hasError={tried && !acceptsPolicy}
      />
      <PushButton
        variant="selectable"
        size="compact"
        label="Leer la política de privacidad"
        icon="open-in-new"
        iconPlacement="start"
        yieldsToScroll
        onPress={() => Linking.openURL(PRIVACY_POLICY_URL)}
      />
    </FormScreen>
  );
}
