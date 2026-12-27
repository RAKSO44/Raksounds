import { useState } from 'react';

import { useScreenRouter } from '@/shared/navigation';

import { signOut, uploadAndSignOut } from './signOut';

type SignOutStep = 'idle' | 'asking' | 'uploading' | 'pending';

/** Los pasos de cerrar sesión: confirmar, subir lo pendiente y volver a Perfil. */
export function useSignOut() {
  const router = useScreenRouter();
  const [step, setStep] = useState<SignOutStep>('idle');

  return {
    step,
    ask: () => setStep('asking'),
    cancel: () => setStep('idle'),
    confirm: async () => {
      setStep('uploading');
      if ((await uploadAndSignOut()) === 'pending') setStep('pending');
      else router.dismissTo('/profile');
    },
    /** Sin subir lo pendiente, que queda en el dispositivo. */
    leaveAnyway: () => {
      setStep('idle');
      void signOut();
      router.dismissTo('/profile');
    },
  };
}
