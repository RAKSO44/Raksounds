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
- Corregir errores: +1 por cada uno (los que vuelven al final de una lección,
  "Reintentar fallos" y "Reintentar" en la entonación). Los ejercicios auditivos
  no tienen forma de corregir, así que ahí no hay.
- Con errores, precisión + correcciones no pasan de 4: si no, convendría
  fallar a propósito para corregir después.
- Repetir una lección completada no lleva extras, por el mismo motivo.

**Otras reglas**

- Fallar nunca resta. Abandonar no da nada ni se registra.
- Práctica única sin aprobar: 5. Si se aprueba con "Reintentar fallos", se
  completa hasta 15.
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
  Ocurre una vez, en menos de dos segundos, y "Continuar" nunca espera.
- El desglose por concepto no se muestra: recargaba la pantalla. Se sigue
  guardando (`T_Experiencia`).
- **Cabecera** de Home y Ejercicios (`XpTotal`): medalla y número al lado, sin
  fondo. Al volver con puntos nuevos, la cifra sube a la vista, una sola vez
  aunque se cambie de pestaña a mitad (al salir se da por vista). Es donde se nota la XP de una teoría, que no
  tiene pantalla de resultado; por eso en el Home aparece además el "+N".
  Este abre su hueco y lo cierra deslizando la medalla, que nunca salta.

Fuera por ahora: rachas, logros, ligas, diamantes y potenciadores.
