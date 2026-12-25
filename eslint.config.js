// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const eslintConfigPrettier = require('eslint-config-prettier/flat');

/**
 * Las capas de `.claude/rules/architecture.md`, comprobadas en cada import. Un
 * archivo solo puede llevar UNA configuración de `no-restricted-imports` (la
 * última pisa a las demás), así que cada bloque trae todas sus reglas.
 */
const layers = (...names) =>
  names.flatMap((name) => [`@/${name}`, `@/${name}/**`, `../**/${name}/**`]);

const BARRELS = {
  group: ['@/domain/*/*', '@/shared/*/*', '@/features/*/*'],
  message: 'Importa del barrel del módulo (su index.ts), no de sus archivos internos.',
};

const restrict = (patterns, paths = []) => ({
  'no-restricted-imports': ['error', { patterns: [...patterns, BARRELS], paths }],
});

// Un doble toque abría dos pantallas: las features navegan con el router que
// solo actúa con su pantalla al frente.
const SCREEN_ROUTER = {
  name: 'expo-router',
  importNames: ['useRouter', 'router', 'Link'],
  message: 'Usa useScreenRouter de @/shared/navigation: descarta el doble toque.',
};

const OTHER_FEATURES = {
  group: layers('features', 'app'),
  message: 'Una feature no importa de otra ni de app/: lo común va en shared/ o domain/.',
};

module.exports = defineConfig([
  expoConfig,
  eslintConfigPrettier,
  {
    ignores: ['dist/*', '.expo/*', 'node_modules/*'],
  },
  {
    // Metro solo empaqueta un asset si se pide con `require`.
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-require-imports': [
        'warn',
        { allow: ['\\.(flac|mp3|wav|ttf|png|jpg|webp)$'] },
      ],
    },
  },
  {
    files: ['src/app/**/*.{ts,tsx}'],
    rules: restrict([
      {
        group: layers('domain', 'infrastructure'),
        message: 'app/ son wrappers finos: solo importan pantallas de features/.',
      },
    ]),
  },
  {
    files: ['src/features/**/*.{ts,tsx}'],
    rules: restrict(
      [
        OTHER_FEATURES,
        {
          group: layers('infrastructure'),
          message: 'La implementación se inyecta en un hook de la feature (hooks/).',
        },
      ],
      [SCREEN_ROUTER],
    ),
  },
  {
    // Los puntos de composición: aquí sí se elige la implementación.
    files: ['src/features/*/hooks/**/*.{ts,tsx}'],
    rules: restrict([OTHER_FEATURES], [SCREEN_ROUTER]),
  },
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: restrict([
      {
        group: layers('features', 'app', 'infrastructure'),
        message: 'shared/ no conoce a features/, app/ ni infrastructure/: recibe la interfaz.',
      },
    ]),
  },
  {
    files: ['src/infrastructure/**/*.{ts,tsx}'],
    rules: restrict([
      {
        group: layers('features', 'app', 'shared'),
        message: 'infrastructure/ solo importa interfaces y tipos de domain/.',
      },
    ]),
  },
  {
    // Regla de oro: domain/ es TypeScript puro, sin react-native ni expo
    files: ['src/domain/**/*.ts'],
    rules: restrict([
      {
        group: [
          'react-native',
          'react-native/*',
          '@react-native/*',
          'expo',
          'expo-*',
          '@expo/*',
          'react',
          'react-*',
        ],
        message: 'domain/ debe ser TypeScript puro: sin react, react-native ni expo.',
      },
      {
        group: layers('features', 'app', 'shared', 'infrastructure'),
        message: 'domain/ no importa de ninguna otra capa.',
      },
    ]),
  },
]);
