# Roadmap pedagógico (Home) — Módulos 1–6 hechos; el resto, solo cuando se pida

El documento fuente es `docs/roadmap/roadmap.md`: visión, metodología
(microlecciones estilo Duolingo), las 7 etapas (de la 0 a la 6) / 35 módulos y la forma de
trabajo. **Léelo entero antes de tocar cualquier cosa del roadmap.**

Estado: implementados **Módulo 1 y Módulo 2** (Etapa 0, Introducción) y el
**Módulo 3** (Figuras musicales, teoría y práctica en 3 lecciones más una mixta,
`docs/roadmap/etapa-1/modulo-3.md`), el **Módulo 4** (Compases y métrica, con la
misma división: `modulo-4.md`), el **Módulo 5** (Silencios, igual:
`modulo-5.md`) y el **Módulo 6** (Prolongaciones, igual: `modulo-6.md`. Hasta el 2026-11-25 eran un solo Módulo 4; ese número es
ahora "Compases y métrica")
(`docs/roadmap/etapa-0/`: especificación de partida + `modulos-1-2.md` con
las decisiones, que prevalecen). El **Módulo 16** (El compás de 6/8, teoría y
práctica) salió del 4 el 2026-12-24: `etapa-4/modulo-16.md`. Los demás módulos
hasta el 40 (Etapas 0 a 7) aparecen en la ruta como "Próximamente" con su título y el temario del
roadmap (pedido por el usuario el 2026-11-17), pero SIN contenido: su teoría
y práctica no se escriben hasta que el usuario pida trabajarlos. Desde el
2026-12-09 su tarjeta se despliega para ver el temario y el aviso
"Próximamente" sale al pulsar Teoría o Ejercicios. **Patrones rítmicos 1 y 2
(Módulos 17 y 18)** ya tienen `ModuleId` (`THEORY_PAGES` vacío y sin
práctica), pero salen igual que los demás "Próximamente": neutros, sin
color. Nada en la ruta se bloquea.

**Orden (2026-12-24):** ritmo básico → escala mayor → intervalos → más ritmo →
acordes → armonía → lectura. Cada módulo declara en `stages.ts` lo que necesita
(`requires`) y un test impide usar un tema antes de enseñarlo. Los números salen
del orden: en código se usa el `id`, nunca el número. Un módulo o nivel nuevo de
la sección Ejercicios se enlaza en `exerciseGuide.ts`.

## Reglas que no se negocian (resumen del documento)

- Se trabaja **un módulo (o parte de uno) a la vez**, solo el pedido. No
  desarrollar módulos de forma automática ni inventar contenido educativo de
  módulos que no se están trabajando.
- **Módulo ≠ microlección.** Un módulo se divide en tantas microlecciones como
  haga falta; cada microlección introduce 1–3 conceptos (idealmente 1–2).
- Estructura de microlección: explicación breve (1–2 páginas) → ejemplo →
  práctica (~15 ejercicios, referencia, no regla) → refuerzo.
- **Repetición con variedad controlada**: la mecánica principal se mantiene
  estable en toda la lección; la variación refuerza, no introduce conceptos.
  Una microlección NO es un examen.
- Dificultad gradual y prerrequisitos respetados: nunca usar un concepto que
  aún no se enseñó.
- Desde el Módulo 4 (Lección 2), todo compás muestra su indicador o el enunciado
  dice cuál es, salvo que reconocerlo sea el ejercicio (`meterShown.test.ts`).
- Feedback inmediato con corrección breve y útil.
- Oído relativo integrado desde el inicio (nota de referencia de la app);
  nunca exigir oído absoluto.
- No enseñar instrumentos, técnica vocal ni acústica: el teclado es solo una
  herramienta didáctica.
- Ninguna mecánica nueva sin justificación pedagógica. Si falta una decisión
  pedagógica importante, **preguntar antes de asumirla**.
- La lista de ejercicios propuestos por módulo no es definitiva. Las decisiones
  tomadas durante el desarrollo prevalecen sobre el documento; se
  documentan en `docs/roadmap/` (un archivo por módulo) solo cuando el usuario lo pida.

## Flujo por módulo

Para crear, rehacer o dividir un módulo se usa la skill **`crear-modulo`**: investigar,
proponer, esperar el OK, construir y revisar; primero la teoría y después la práctica.
En resumen:

1. Elegir módulo → 2. conceptos y prerrequisitos → 3. dividir en
microlecciones → 4. diseñar explicación → 5. definir ejercicios repetitivos →
6. implementar → 7. probar progresión, respuestas y feedback → 8. revisar y
ajustar antes de seguir. Cada módulo debe poder probarse sin los posteriores.

## Encaje con la arquitectura (cuando se empiece)

- Contenido y generación de ejercicios → `domain/lessons/` (TS puro,
  testeado): un `<tema>Practice.ts` por módulo con su plantilla de 15
  posiciones, registrado en `practice.ts` y en `stages.ts`. La UI →
  `features/home/` (páginas de teoría en `components/theory/theoryPages.ts`).
- Una mecánica nueva (p. ej. `build-rhythm` para figuras) se añade como un
  tipo más de `LessonExercise` y una vista en `components/practice/`.
- Reutilizar lo que ya existe antes de crear: generadores de
  `domain/ear-training/` (intervalos ≈ Módulos 7 y 11 a 13), `music-theory/`
  (escalas/arpegios ≈ Módulos 9, 14, 15, 22). `AnswerOption`,
  `AnswerFeedbackSheet`, `ExerciseProgressBar` y `BottomActionBar` ya viven en
  `shared/design-system/`; `RoundSummaryView` sigue en Ejercicios.
