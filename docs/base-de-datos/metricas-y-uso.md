# Base de datos en Supabase: progreso, métricas y uso

Diseñado el 2026-12-25. Migraciones en `supabase/migrations/`; las consultas que
responden cada métrica, en `consultas-metricas.sql`. La parte local (XP) está en
`experiencia.md`.

## Cómo encaja

```
App (funciona sin internet)          Supabase
 domain/  reglas y calificación
 MMKV     lo pendiente de subir ──>  Edge Function  valida, código → Id
                                       └─ api."SP_..."  solo INSERT / SELECT / UPDATE
                                            └─ uso, progreso, catalogo  (tablas, con RLS)
```

- **Sin cuenta, todo queda en el teléfono.** Al crearla sube también lo anterior.
- **Reenviar no duplica**: cada fila lleva un UUID creado en el dispositivo
  (`IdentificadorLocal`) o una clave natural, y los `INSERT` omiten lo que ya está.
- Los SPs reciben un arreglo por columna: una tanda entera sube en pocas llamadas,
  sin bucles ni JSON dentro de la base.

## Tablas

| Tabla | Una fila por | Para saber |
|---|---|---|
| `uso.T_Sesion` | Tramo con la app en pantalla | Tiempo por día, plataforma, versión, hora local |
| `uso.T_EscalaPracticada` | Escala tocada en la Librería | Qué escalas se estudian, en qué nota base |
| `progreso.T_ActividadRealizada` | Teoría, lección o ronda empezada | Qué se repite, qué se abandona, cuánto dura |
| `progreso.T_Respuesta` | Respuesta, reintentos incluidos | Errores, tiempo y repeticiones por ejercicio |
| `progreso.T_RespuestaLeccion` | Respuesta de la ruta | Qué figura o compás se confunde con cuál |
| `progreso.T_RespuestaIntervalo` | Respuesta de identificación | Qué intervalo se confunde con cuál |
| `progreso.T_RespuestaEntonacionIntervalo` | Intervalo cantado | Afinación por intervalo |
| `progreso.T_RespuestaEntonacionAcorde` | Nota de un acorde cantada | Afinación por función y tipo de acorde |
| `progreso.T_Experiencia` | Puntos por un concepto | XP y de dónde viene |

En `catalogo` hay 15 listas fijas. `T_EjercicioTipo` dice QUÉ se pide ("Nombrar un
silencio"): el mismo tipo sale en varias lecciones, y así se compara la destreza y no
el número de ejercicio, que cambia si se reordena una lección.

## Lo que NO se guarda, porque se calcula

- Total de XP, aciertos, errores, porcentajes, rachas, mejor resultado.
- El día y la hora locales: fecha UTC + `T_Sesion.ZonaHoraria`.
- Si un módulo está completado: la teoría, si tiene una actividad terminada; una
  lección o práctica, si cobró `PrimeraVez`. La mixta no se completa.
- Qué nota se cantó: sale de la pedida y de los cents.

Sí se guardan, aunque lo parezcan: `Puntos` y el resultado de una respuesta (cambiar
una regla no debe reescribir el pasado) y `TotalEjercicio` (en una actividad abandonada
no se puede deducir). La `Semilla` permite volver a generar los mismos ejercicios,
mientras no cambie su generador.

## Excepciones a las reglas, y por qué

1. **Sin auditoría en `T_Respuesta` y sus cuatro detalles.** Son las tablas que más
   crecen, nunca se modifican y su dueño y su fecha son los de la actividad: repetirlos
   sería duplicar. Las demás llevan la auditoría completa.
2. **`IdUsuarioAuth` solo en las tablas principales.** En los detalles y en
   `T_Experiencia` el dueño se obtiene por la actividad, y la RLS lo comprueba con un
   `EXISTS` por clave primaria. Es una subconsulta correlacionada: en una política no
   se puede usar `JOIN`.
3. **`ON DELETE CASCADE` también entre las tablas del usuario**, no solo hacia
   `auth.users`: sin eso, borrar la cuenta fallaría.
4. **Sin índice en las FK a catálogos de 2 o 3 filas** (plataforma, estado,
   resultado): no filtran nada y encarecen cada escritura. `get_advisors` lo avisará.
5. **Sin política ni permiso de `UPDATE`** salvo en `T_Sesion` (avanza `FechaFin`):
   el historial no se edita.

## En el teléfono

`domain/usage/` define los registros y sus códigos; `shared/usage/` los guarda en MMKV
(en web, `localStorage`), aparte de la XP y con una clave por registro: guardar uno no
reescribe los demás. Se unen a su fila de experiencia por el mismo UUID.

- **Una actividad nace `Abandonada`** y pasa a `Terminada` al llegar al final. Si el
  sistema cierra la app a mitad, lo guardado ya es verdad. Al sincronizar hay que dejar
  fuera la que esté en curso: en el servidor no se puede corregir.
- **El tiempo es activo**: el reloj (`activeClock`) se para con la app en segundo plano.
- **La sesión** se anota cada 15 s y sigue siendo la misma si se sale menos de 30 s (el
  permiso del micrófono también saca la app de pantalla). Recargar la web empieza otra.
- **Una escala** cuenta de la primera nota a la última. Más de 30 s sin tocar, u otra
  escala o nota base, empieza otra fila.
- **Repeticiones**: volver a oír lo ya oído. Los pulsos sin fin (metrónomos, TAP) no
  cuentan: se dejan sonando.
- **Cantar**: un reintento detenido a medias no se califica y no tiene fila, pero sí
  cuenta en `NumeroIntento`.
- Todo ejercicio de la ruta declara su `skill` (`T_EjercicioTipo.Codigo`): TypeScript lo
  exige, y `usageCodes.test.ts` comprueba que exista en las migraciones.

## Límites conocidos

- En web caben unos 5 MB. Si se llenan, se deja de guardar métricas; la app sigue.

- La Edge Function es la entrada normal, pero quien tenga cuenta puede llamar a los SPs
  por su lado y falsear **sus propios** datos (la RLS impide tocar los de otros). Basta
  para métricas; si la XP llega a competir, los puntos los calcula el servidor.
- La XP registrada antes de este cambio sube sin el detalle de sus respuestas: cuenta
  para la XP y el progreso, no para las métricas de ejercicios.
- Para que un docente vea a sus estudiantes harán falta roles y una política de lectura
  propia. Se añaden sin tocar estas tablas.

## Falta para que funcione

1. Exponer el esquema `api` (Dashboard → Data API → Exposed schemas). Las migraciones
   se aplicaron el 2026-12-25 con `npx supabase db push --remote`.
2. Edge Function de sincronización, login y borrado de cuenta. Las tablas de la cuenta
   ya existen (`cuenta.md`).
3. Política de privacidad: ahora se guarda el uso.
