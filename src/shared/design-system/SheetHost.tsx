import { createContext, ReactNode, useContext, useLayoutEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

const SheetHostContext = createContext<((sheet: ReactNode) => void) | null>(null);

/**
 * Sitio donde se pinta el `BottomSheet` abierto: encima de TODA la pantalla de
 * la pila (barra de pestañas incluida), pero dentro de ella. Por eso la
 * siguiente pantalla entra por encima del panel y lo tapa. Un `Modal` es otra
 * ventana, siempre delante de la app: había que bajarlo antes de navegar.
 *
 * Se monta una vez, envolviendo cada pantalla (`screenLayout` en `app/_layout`).
 */
export function SheetHost({ children }: { children: ReactNode }) {
  const [sheet, setSheet] = useState<ReactNode>(null);

  return (
    <SheetHostContext value={setSheet}>
      <View style={styles.fill}>
        {/* Con un panel abierto, el lector de pantalla no sale de él. */}
        <View style={styles.fill} aria-hidden={sheet !== null}>
          {children}
        </View>
        {sheet}
      </View>
    </SheetHostContext>
  );
}

/** Pinta `sheet` en el `SheetHost` más cercano; sin él (tests), donde se llama. */
export function useSheetHost(sheet: ReactNode): ReactNode {
  const show = useContext(SheetHostContext);
  useLayoutEffect(() => show?.(sheet), [show, sheet]);
  useLayoutEffect(() => () => show?.(null), [show]);
  return show === null ? sheet : null;
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
