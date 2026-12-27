import { useEffect } from 'react';

import { useTheme } from '@/shared/theme';

/**
 * El navegador pinta de celeste, con letra negra, los campos que rellena solo, y
 * sus colores no se pueden pisar: se aplaza el fondo sin fin y se fija la letra.
 */
export function useAutofillStyle(): void {
  const { colors } = useTheme();
  const text = colors.textPrimary;

  useEffect(() => {
    const sheet = document.createElement('style');
    sheet.textContent = `input:-webkit-autofill {
      -webkit-text-fill-color: ${text};
      caret-color: ${text};
      transition: background-color 100000s;
    }`;
    document.head.appendChild(sheet);
    return () => sheet.remove();
  }, [text]);
}
