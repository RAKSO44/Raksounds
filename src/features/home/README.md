# features/home/

La ruta de aprendizaje (roadmap pedagógico). Hoy: Etapas 0 a 7 en la ruta (desde la 0, Introducción), con
lección en los Módulos 1, 2, 3, 4 y 16 y teoría en el 5 y el 6 (el resto, "Próximamente":
neutros, se abren para ver el temario y avisan al pulsar Teoría o Ejercicios).

- `screens/HomeScreen` — tarjeta fija por etapa (`StageBanner`) y un
  `ModuleRow` por módulo: círculo que se abre en tarjeta con Teoría y
  Ejercicios. Nada se bloquea.
- `screens/TheoryScreen` — hasta 3 hojas (`components/theory/theoryPages.ts`)
  con pie ← n → (`TheoryPager`); definiciones con `TooltipHost`.
- `screens/PracticeScreen` → `PracticeResultScreen` — 15 ejercicios y su
  resultado; cada mecánica tiene su vista en `components/practice/`.
- `hooks/useClipPlayer` — hace sonar los `Clip` del dominio (piano o
  metrónomo) y avisa de cada evento para encender la luz o la ficha.
- El progreso (MMKV) vive en `shared/lesson-progress/`: también lo lee Ejercicios.

Lo que se pregunta y qué es correcto vive en
`domain/lessons/`. Decisiones pedagógicas: `docs/roadmap/etapa-0/`.
