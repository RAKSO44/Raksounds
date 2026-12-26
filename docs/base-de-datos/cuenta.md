# Base de datos de la cuenta (login)

Aplicada el 2026-12-25: 15 migraciones, de `20261225110000` a `20261225111400`.
Correo y contraseña viven **solo** en Supabase Auth; aquí está todo lo demás.

## Tablas

| Tabla | Guarda | Quién escribe |
|---|---|---|
| `catalogo.T_Instrumento` | Voz, piano, guitarras, bajo y batería | Migraciones |
| `usuario.T_Perfil` | Nombre de usuario, nombre y apellidos | La persona (nombre y apellidos); la Edge Function (nombre de usuario) |
| `usuario.T_UsuarioInstrumento` | Instrumentos marcados | La persona |
| `usuario.T_PoliticaVersion` | Versión y enlace; la vigente es la de mayor `Id` | Migraciones |
| `usuario.T_PoliticaAceptacion` | Quién aceptó qué versión; `FechaCreacion` es cuándo | Edge Function |
| `usuario.T_AccesoIntento` | Fallos seguidos y fin de la pausa | Edge Function |

Borrar la cuenta en `auth.users` borra todas sus filas (`ON DELETE CASCADE`).

## Reglas

- **Nombre de usuario**: único, de 3 a 20 caracteres; letras sin tilde, números, punto y
  guion bajo. Empieza y termina en letra o número y lleva al menos una letra. Se guarda
  en minúsculas. Editable. El formato lo valida la Edge Function; la base, que sea único.
- **Una cuenta sin confirmar no reserva** ni el correo ni el nombre de usuario: al
  registrarse otra vez se borra y se crea de nuevo. Además, Supabase conservaría la
  contraseña del primer registro, que pudo hacer otra persona.
- **Pausas por fallos seguidos**: 5 = 1 min, 6 = 5 min, 7 = 15 min, 8 o más = 1 h. La
  duración la decide la Edge Function. Durante la pausa no se cuentan más fallos.
- **Instrumentos**: para guardar una selección se llama a `Insertar` y después a
  `Actualizar`, con la misma lista.

## Edge Function `account`

`supabase/functions/account/`, con `verify_jwt = false`: se usa antes de tener sesión, y
`change-username` comprueba la sesión por su cuenta. Usa las claves que Supabase le da en
el servidor; ninguna está en el repo. Comparte las reglas con la app importando
`src/domain/account/rules.ts`. Responde siempre 200 con `{ ok, ... }`.

## Excepciones a las reglas (aprobadas el 2026-12-25)

1. **Funciones solo para `service_role`** que reciben `p_IdUsuarioAuth`: antes de iniciar
   sesión no hay `auth.uid()`. `authenticated` no puede ejecutarlas.
2. **`service_role` lee `id`, `email` y `email_confirmed_at` de `auth.users`**, para saber
   de qué cuenta es un correo. Se prefirió a una función `SECURITY DEFINER`.
3. **`Nombre` y `Apellidos` vacíos se guardan como `''`**: "No Aplica" se vería en el perfil.
4. **`TotalFallo` es un contador guardado**: no se registra cada intento, así que no se
   puede calcular.

`get_advisors` avisa de que `T_AccesoIntento` tiene RLS sin políticas: es a propósito,
nadie puede ver ni cambiar su contador.
