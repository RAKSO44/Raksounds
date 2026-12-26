# Perfil y cuenta

La cuenta es **opcional**: la app funciona completa sin ella y sin internet. Tablas,
pausas y reglas del nombre de usuario: `docs/base-de-datos/cuenta.md`.

## Estado

| Paso | Estado |
|---|---|
| Registro, entrada, recuperación y edición del perfil | Construido y función `account` desplegada; probado con una cuenta real (2026-12-25) |
| Subir y bajar el progreso; avisar al cerrar sesión de lo que falta subir | Pendiente. El login no se publica sin esto |
| Preguntar si se añade el progreso previo sin cuenta | Pendiente |
| Cambiar de correo y eliminar la cuenta | Pendiente |

## Pantallas

- **Perfil** es la última pestaña. Sin sesión: crear cuenta, iniciar sesión, recuperar la
  contraseña y, si quedó un registro a medias, "Escribir mi código". Con sesión: los datos
  y "Editar perfil", sin estadísticas todavía.
- **Crear cuenta**: correo, nombre de usuario, contraseña (6 o más), "Tengo 14 años o más"
  y aceptar la política. Los errores salen al enviar, no mientras se escribe.
- **Confirmar el correo**: código de 6 dígitos. Al confirmarlo se entra y se ofrece
  completar nombre, apellidos e instrumentos, todo opcional.
- **Iniciar sesión** con correo o nombre de usuario. El mensaje no dice cuál de los dos
  datos falló. En pausa se ve la cuenta atrás, y solo bloquea esa cuenta.
- **Recuperar la contraseña**: código al correo y contraseña nueva, que puede ser la misma.
  No dice si el correo tiene cuenta. Funciona también durante la pausa.
- **Cerrar sesión** está en Configuración y sale al instante, también sin internet.

## Cómo funciona

- El perfil se guarda en el dispositivo (`shared/account`) para verlo sin internet, y se
  pone al día en segundo plano al abrir Perfil. Solo se borra si el servidor rechaza la
  sesión; un fallo de red nunca la cierra.
- La app habla con Supabase desde `src/infrastructure/supabase/`, detrás de
  `IAccountService` (`domain/account`).
- Registrarse, entrar, cambiar la contraseña y cambiar el nombre de usuario pasan por la
  Edge Function `account` (`supabase/functions/account/`): son lo que la app no puede
  decidir por sí misma. `handler.ts` tiene las decisiones y sus pruebas.
