import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { hapticPressIn } from '@/shared/haptics';
import {
  borders,
  controls,
  navigation,
  radii,
  spacing,
  useIsWideScreen,
  useTheme,
} from '@/shared/theme';

import { AppIcon, BookIcon, HeadphonesIcon, MapIcon } from './icons/AppIcons';

/** Ícono propio de cada pestaña. Perfil tendrá el suyo cuando exista. */
const TAB_ICONS: Record<string, AppIcon | undefined> = {
  index: MapIcon,
  library: BookIcon,
  exercises: HeadphonesIcon,
};

/**
 * Forma mínima de las props que Expo Router (react-navigation) pasa a un
 * `tabBar` personalizado. Se tipa localmente porque expo-router no expone
 * `BottomTabBarProps` públicamente.
 */
export interface TabBarProps {
  state: { index: number; routes: { key: string; name: string }[] };
  descriptors: Record<
    string,
    { options: { title?: string; tabBarItemStyle?: { display?: string } } }
  >;
  navigation: {
    navigate: (name: string) => void;
    emit: (event: { type: 'tabPress'; target: string; canPreventDefault: true }) => {
      defaultPrevented: boolean;
    };
  };
}

/**
 * Barra de navegación estilo Duolingo: solo íconos, sin texto, siempre a color;
 * la elegida se distingue por su recuadro, no por apagar las demás. Por debajo del
 * breakpoint ancho es el tab bar inferior de siempre (también en web — un
 * celular no debe ver nada distinto de la app); a partir de ahí se convierte
 * en un riel fijo a la izquierda. `tabBarPosition: 'left'` (fijado en
 * `(tabs)/_layout.tsx`) ya hace que bottom-tabs use `flexDirection: 'row'` y
 * le dé el resto del ancho al contenido, así que este componente solo decide
 * su propia forma — no hace falta tocar el layout del contenido.
 */
export function DuolingoTabBar({ state, descriptors, navigation }: TabBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const isWide = useIsWideScreen();

  // Las rutas ocultas (href: null) llegan con tabBarItemStyle display: 'none'.
  const visibleRoutes = state.routes.filter(
    (route) => descriptors[route.key]?.options.tabBarItemStyle?.display !== 'none',
  );

  return (
    <View
      testID="duolingo-tab-bar"
      style={[
        isWide ? styles.rail : styles.bar,
        isWide
          ? {
              backgroundColor: colors.tabBar,
              borderRightColor: colors.tabBarBorder,
              paddingTop: insets.top + spacing.sm,
            }
          : {
              backgroundColor: colors.tabBar,
              borderTopColor: colors.tabBarBorder,
              paddingBottom: insets.bottom + spacing.sm,
            },
      ]}
    >
      {visibleRoutes.map((route) => {
        const focused = state.routes[state.index]?.key === route.key;
        const label = descriptors[route.key]?.options.title ?? route.name;
        const Icon = TAB_ICONS[route.name];

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="button"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            // Vibra al tocar, no al soltar: así se siente como un botón.
            onPressIn={hapticPressIn}
            onPress={onPress}
            style={isWide ? styles.railItem : styles.item}
          >
            {({ pressed }) => (
              <View
                style={[
                  styles.box,
                  focused && {
                    backgroundColor: colors.tabSelected,
                    borderColor: colors.tabSelectedBorder,
                  },
                ]}
              >
                <View style={pressed && styles.pressed}>
                  {Icon === undefined ? (
                    <MaterialCommunityIcons
                      name="account-circle"
                      size={controls.appIconSize}
                      color={colors.tabInactive}
                    />
                  ) : (
                    <Icon />
                  )}
                </View>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: borders.thin,
    paddingTop: spacing.sm,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  box: {
    width: controls.tabBoxWidth,
    height: controls.tabBoxHeight,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
    borderWidth: borders.regular,
    borderColor: 'transparent',
  },
  pressed: {
    transform: [{ translateY: controls.iconPressDrop }],
  },
  rail: {
    width: navigation.railWidth,
    height: '100%',
    borderRightWidth: borders.thin,
    alignItems: 'stretch',
  },
  railItem: {
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
