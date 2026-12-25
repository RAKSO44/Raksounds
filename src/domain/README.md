# domain/

Lógica de negocio pura de Raksound. **Regla de oro: TypeScript puro.**

- ❌ Prohibido importar `react`, `react-native`, `expo` o cualquier componente de UI.
- ✅ Solo funciones puras y tipos. 100% testeable con Jest sin emulador.
- ESLint aplica esta regla automáticamente (`no-restricted-imports`).

Subcarpetas (cada una con su `index.ts`):

- `music-theory/` — notas, fórmulas de escalas y arpegios, teclado.
- `rhythm/` — figuras, silencios, prolongaciones, compases y su dibujo.
- `lessons/` — la ruta del Home: etapas, progreso y ejercicios de cada módulo.
- `ear-training/` — rondas de oído: intervalos, niveles, resumen.
- `singing/` — rondas de entonación: acordes, calificación, afinación en vivo.
- `pitch/` — detección de la altura de la voz.
- `experience/` — cuánta XP da cada actividad y sus tablas.
- `review/` — "Repasar fallos": lo que se repasa de una tanda.
- `random/` — azar reproducible. Todo lo que se genera recibe su `RandomSource`.
- `audio/` — interfaces del audio (sin implementación).
