import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Redirect } from 'expo-router';

import {
  NAME_MAX_LENGTH,
  normalizeIdentifier,
  Profile,
  USERNAME_MAX_LENGTH,
  usernameProblem,
} from '@/domain/account';
import { useAccountStore } from '@/shared/account';
import { PushButton, TextField } from '@/shared/design-system';
import { useScreenRouter } from '@/shared/navigation';
import { typography, useTheme } from '@/shared/theme';

import { FormScreen, InstrumentPicker } from '../components';
import { account } from '../hooks/useAccount';
import { useAccountRequest } from '../hooks/useAccountRequest';
import { PROBLEM_MESSAGES, USERNAME_MESSAGES } from '../messages';

export function EditProfileScreen() {
  // Se lee una vez: una puesta al día en segundo plano no debe pisar lo escrito.
  const [profile] = useState(() => useAccountStore.getState().profile);
  return profile === null ? <Redirect href="/profile" /> : <EditProfileForm profile={profile} />;
}

function EditProfileForm({ profile }: { profile: Profile }) {
  const { colors } = useTheme();
  const router = useScreenRouter();
  const { busy, failure, run } = useAccountRequest();
  const [username, setUsername] = useState(profile.username);
  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [instruments, setInstruments] = useState(profile.instruments);
  const cleanUsername = normalizeIdentifier(username);
  const wrongUsername = usernameProblem(cleanUsername);

  const save = async () => {
    // Un guardado a medias pudo dejar ya cambiado el nombre de usuario.
    const current = useAccountStore.getState().profile ?? profile;
    const result = await run(() =>
      account.saveProfile(current, cleanUsername, {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        instruments,
      }),
    );
    if (result.ok) router.back();
  };

  return (
    <FormScreen
      title="Editar perfil"
      intro="Solo el nombre de usuario es obligatorio."
      error={failure === null ? null : PROBLEM_MESSAGES[failure.problem]}
      actions={
        <PushButton
          tone="secondary"
          label={busy ? 'Guardando…' : 'Guardar'}
          fullWidth
          yieldsToScroll
          disabled={busy || wrongUsername !== null}
          onPress={save}
        />
      }
    >
      <TextField
        label="Nombre de usuario"
        error={wrongUsername === null ? null : USERNAME_MESSAGES[wrongUsername]}
        value={username}
        onChangeText={setUsername}
        maxLength={USERNAME_MAX_LENGTH}
      />
      <TextField
        label="Nombre"
        value={firstName}
        onChangeText={setFirstName}
        maxLength={NAME_MAX_LENGTH}
        autoCapitalize="words"
        autoComplete="given-name"
        textContentType="givenName"
      />
      <TextField
        label="Apellidos"
        value={lastName}
        onChangeText={setLastName}
        maxLength={NAME_MAX_LENGTH}
        autoCapitalize="words"
        autoComplete="family-name"
        textContentType="familyName"
      />
      <Text style={[styles.label, { color: colors.textPrimary }]}>¿Qué cantas o tocas?</Text>
      <InstrumentPicker selected={instruments} onChange={setInstruments} />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  label: {
    ...typography.chip,
  },
});
