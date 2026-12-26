# Experiencia (XP)

Decidido con el usuario el 2026-12-23. Referencia: Duolingo (paga bien lo nuevo
y poco lo repetido). Reglas en `src/domain/experience/rules.ts`; tablas en
`docs/base-de-datos/experiencia.md`.

| Actividad | Primera vez | Repetir |
|---|---|---|
| Teoría de un módulo | 5 | 0 (queda registrada) |
| Lección, o práctica única (Módulos 1 y 2) | 15 + extras | 5 |
| Práctica mixta | 10 + extras | 10 + extras |
| Ronda de Ejercicios | 10 + extras (5 por debajo del 50 %) | igual |
| Superar un nivel (80 % o más) | +10, una vez por tipo y nivel | 0 |

**Extras**

- Precisión: +5 sin errores, +3 con 80 % o más a la primera.
- Corregir errores con "Reintentar": +1 por cada uno.
- Con errores, precisión + correcciones no pasan de 4: si no, convendría
  fallar a propósito para corregir después.
- Repetir una lección completada no lleva esos extras, por el mismo motivo.
- **Repasar fallos** (concepto `Repaso`, decidido con el usuario el 2026-12-25): +1
  por fallo resuelto en el repaso final, se hubiera corregido antes o no, también al
  repetir una lección y en las rondas. Máximo 5 por intento, y nunca más que los
  fallos que tuvo: repasar dos veces lo mismo no paga dos veces. Antes casi siempre
  daba 0. Se acepta que ronda + repaso supere por poco a una ronda perfecta.

**Otras reglas**

- Fallar nunca resta. Abandonar no da nada; se guarda solo para las métricas
  (`docs/base-de-datos/metricas-y-uso.md`).
- Lección o práctica sin completar (menos del 80 % resuelto, con los corregidos): 5.
  Si se completa con "Repasar fallos", llega hasta 15.
- "Solo este nivel" (entonación) da la ronda, pero no supera el nivel.
- Las rondas no bajan al repetirse: el oído y la voz se entrenan repitiendo. Si
  un día hay ligas, habrá que ponerles un tope diario.
- El historial empezó vacío: lo completado antes vuelve a pagar como nuevo.

## Cómo se muestra (2026-12-24, decidido con el usuario)

Se descartaron dos versiones: una tarjeta más entre las estadísticas (genérica)
y una pantalla aparte solo para el premio (no se quiere un paso extra).

- **Símbolo:** la medalla `XpMedal`, dibujo propio. No es un diamante: esos se
  reservan para Perfil.
- **Resultados** (lección, práctica y rondas): todo en la MISMA pantalla. Arriba
  lo ganado (`ResultHero`: cae la medalla, salen unas notas, sube la cifra) con
  el titular; debajo las estadísticas, una por tarjeta de color (`ResultStat`).
  Ocurre una vez, en unos tres segundos como mucho, y "Continuar" nunca espera.
- **Los bonus se suman aparte** (2026-12-25, a pedido del usuario): la cifra sube
  hasta lo que vale la actividad (`Base`) y luego, de uno en uno, asoma debajo cada
  bonus con su nombre ("+3 Precisión") y el total lo suma. Las líneas se quedan,
  chicas, y tienen su sitio reservado para no empujar nada. Es bonus todo lo que no
  es `Base`, también la primera vez ("Nivel superado" en las rondas). `splitAwards`.
- **Cabecera** de Home y Ejercicios (`XpTotal`): medalla y número al lado, sin
  fondo. Al volver con puntos nuevos, la cifra sube a la vista, una sola vez
  aunque se cambie de pestaña a mitad (al salir se da por vista). Es donde se nota la XP de una teoría, que no
  tiene pantalla de resultado; por eso en el Home aparece además el "+N".
  Este abre su hueco y lo cierra deslizando la medalla, que nunca salta.

Fuera por ahora: rachas, logros, ligas, diamantes y potenciadores.
