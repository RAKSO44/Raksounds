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

**Dónde se ve:** tarjeta "+N XP" con su desglose (`XpCard`) en los resultados y
el total en la cabecera del Home. La teoría no tiene pantalla de resultado: sus
puntos solo se notan en ese total.

Fuera por ahora: rachas, logros, ligas, diamantes y potenciadores.
