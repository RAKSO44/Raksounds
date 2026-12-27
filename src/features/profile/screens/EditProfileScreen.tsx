import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Redirect } from 'expo-router';

import {
  hasProfileChanges,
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

import { FormScreen, InstrumentPicker, SignOutButton } from '../components';
import { account } from '../hooks/useAccount';
import { useAccountRequest } from '../hooks/useAccountRequest';
import { useSignOut } from '../hooks/useSignOut';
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
  const signOut = useSignOut();
  const [username, setUsername] = useState(profile.username);
  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [instruments, setInstruments] = useState(profile.instruments);
  const cleanUsername = normalizeIdentifier(username);
  const wrongUsername = usernameProblem(cleanUsername);

  const details = { firstName: firstName.trim(), lastName: lastName.trim(), instruments };
  // Lo guardado ahora: un guardado a medias pudo dejar ya cambiado el nombre de usuario.
  const current = useAccountStore((state) => state.profile) ?? profile;
  const unchanged = !hasProfileChanges(current, cleanUsername, details);

  const save = async () => {
    const result = await run(() => account.saveProfile(current, cleanUsername, details));
    if (result.ok) router.back();
  };

  return (
    <FormScreen
      title="Editar perfil"
      error={failure === null ? null : PROBLEM_MESSAGES[failure.problem]}
      actions={
        <>
          <PushButton
            tone="secondary"
            label="Guardar"
            busy={busy}
            busyLabel="Guardando"
            fullWidth
            yieldsToScroll
            // Guardar mientras se cierra la sesión volvería a dejar puesto el perfil.
            disabled={wrongUsername !== null || unchanged || signOut.step === 'uploading'}
            onPress={save}
          />
          <SignOutButton signOut={signOut} disabled={busy} />
        </>
      }
    >
      <TextField
        label="Nombre de usuario"
        required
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
      <Text style={[styles.label, { color: colors.textPrimary }]}>Instrumento(s)</Text>
      <InstrumentPicker selected={instruments} onChange={setInstruments} />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  label: {
    ...typography.chip,
  },
});
