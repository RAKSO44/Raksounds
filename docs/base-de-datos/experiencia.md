# Modelo de datos de la experiencia

Hoy es una base **local** (MMKV, elegido por el usuario el 2026-12-23 frente a
SQLite), con las mismas tablas que irán a Supabase. Nombres y auditoría según
`.claude/rules/base-de-datos.md`. Tipos en `src/domain/experience/tables.ts`.
Como MMKV solo guarda texto, FK, UNIQUE e identidad los comprueba `insertRow.ts`.

```
T_Seccion ──< T_ActividadGrupo ──< T_Actividad ──< T_ActividadRealizada ──< T_Experiencia
                 T_ActividadTipo ──<┘                    T_ExperienciaConcepto ──<┘
```

| Tabla | Qué es | Ejemplo |
|---|---|---|
| `T_Seccion` | Parte de la app | Ruta, Ejercicios |
| `T_ActividadGrupo` | Módulo o tipo de ejercicio | FigurasMusicales, EntonacionNota |
| `T_ActividadTipo` | Clase de actividad | Teoria, Leccion, PracticaMixta, Nivel |
| `T_Actividad` | Lo concreto que se hace | FigurasMusicalesLeccion1 |
| `T_ActividadRealizada` | Cada vez que se terminó algo | 12 ejercicios, 11 aciertos, 1 corregido |
| `T_ExperienciaConcepto` | Por qué se ganan puntos | Base, PrimeraVez, Precision, Correccion, Repaso |
| `T_Experiencia` | Puntos de una actividad por un concepto | 10 por PrimeraVez |

- `T_ActividadRealizada` y `T_Experiencia` solo crecen: no se editan ni se borran.
- El total, la XP por módulo, las rachas o el "hace cuánto no repasa" **se
  calculan** (`queries.ts`; `xpByGroup` es la base del futuro panel).
- Los puntos sí se guardan, aunque salgan de una regla: cambiarla después no
  debe alterar lo ya ganado.
- Un `Codigo` publicado no se cambia: une cada teléfono con el catálogo. Los
  catálogos se siembran por `Codigo`, así que añadir una lección no mueve Id.

## Al pasar a Supabase

- `T_ActividadRealizada` gana `IdUsuarioAuth` (RLS), y su UNIQUE pasa a ser
  `IdUsuarioAuth` + `IdentificadorLocal`: reenviar una fila no la duplica.
- Los Id locales no se suben: las FK se resuelven por `Codigo` y por
  `IdentificadorLocal`. `UsuarioCreacion` deja de ser `Local`.
- Tipos: transacciones `BIGINT`, catálogos `INTEGER`, `FechaLocal` `DATE`, demás
  fechas `TIMESTAMPTZ`, `IdentificadorLocal` `UUID`.
- El panel de estudiantes necesita una política de lectura propia para el
  docente: con la RLS normal cada quien solo ve lo suyo.
- Si los puntos llegan a competir (ligas), los calcula una Edge Function: el
  teléfono podría mentir.

## Límites conocidos

- No se guarda QUÉ se falló (qué intervalo, qué figura), solo cuántos.
- MMKV reescribe todo el historial en cada actividad: sirve como etapa previa,
  no para años de uso.
- `DuracionMs` cuenta el tiempo con la pantalla abierta, pausas incluidas.
- La teoría de Patrones rítmicos 1 y 2 (Módulos 17 y 18) ya está en el catálogo aunque aún no exista.
