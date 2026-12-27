# Perfil y cuenta

La cuenta es **opcional**: la app funciona completa sin ella y sin internet. Tablas,
pausas y reglas del nombre de usuario: `docs/base-de-datos/cuenta.md`.

## Estado

| Paso | Estado |
|---|---|
| Registro, entrada, recuperación y edición del perfil | Construido y función `account` desplegada; probado con una cuenta real (2026-12-25) |
| Progreso separado por cuenta y pregunta por el hecho sin ella | Construido y recorrido en navegador con un servidor simulado (2026-12-25); falta en un teléfono |
| Subir el progreso, bajarlo en otro dispositivo y avisar al cerrar sesión | Construido y recorrido en navegador contra una copia local de la base (2026-12-25). Función `sync` desplegada y probada en web con una cuenta real (2026-12-26): subió, y se recuperó al volver a entrar. Falta en un teléfono. El login no se publica sin esto |
| Cambiar de correo y eliminar la cuenta | Pendiente |

## Pantallas

- **Perfil** es la última pestaña. Sin sesión: lo que se gana con la cuenta, "Iniciar
  sesión" como botón principal, crear cuenta y recuperar la contraseña como
  enlaces y, si quedó un registro a medias, "Escribir mi código". Con sesión: los datos y
  "Editar perfil", sin estadísticas todavía.
- **Crear cuenta**: correo, nombre de usuario, contraseña (6 o más), "Tengo 14 años o más"
  y aceptar la política. Los errores salen al enviar, no mientras se escribe.
- **Confirmar el correo**: código de 6 dígitos. Al confirmarlo se entra y se ofrece
  completar nombre, apellidos e instrumentos, todo opcional.
- **Iniciar sesión** con correo o nombre de usuario. El mensaje no dice cuál de los dos
  datos falló. En pausa se ve la cuenta atrás, y solo bloquea esa cuenta.
- **Recuperar la contraseña**: código al correo y contraseña nueva, que puede ser la misma.
  No dice si el correo tiene cuenta. Funciona también durante la pausa.
- **Cerrar sesión** es el botón rojo al final de Configuración. Antes sube lo
  pendiente (espera 10 s como mucho); si algo no sube, avisa y deja elegir entre quedarse
  y cerrar igual.

## El progreso y la cuenta

Decidido el 2026-12-25, tras contrastarlo con las guías de Android, Firebase y PowerSync:

- **Un cajón por cuenta y otro sin cuenta**, en el dispositivo: XP, ruta, avisos ya dados,
  última etapa y uso. Los ajustes (tema…) son del dispositivo y no cambian.
- Al **cerrar sesión** la app muestra lo hecho sin cuenta, quizá desde cero. Lo de la
  cuenta vuelve al entrar en ella y nunca se mezcla con otra.
- Al **entrar o crear cuenta**, si hay progreso sin cuenta, Perfil pregunta si se añade.
  Nunca es automático. "Añadir" lo pasa a la cuenta y vacía el cajón sin cuenta; "Ahora
  no" lo deja aparte y se pregunta la próxima vez que se entre. Hay que responder: ni el
  fondo ni el "atrás" cierran el panel (2026-12-26).
- El nombre de usuario se muestra siempre sin arroba (2026-12-26).
  Si solo hay uso (escalas tocadas, abandonos), no se pregunta y se queda aparte.
- **Unir nunca quita**: lo completado en cualquiera queda completado. La XP se suma tal
  como se ganó, así que la "primera vez" de algo hecho en ambos lados cuenta dos veces.
- **Sube solo**: al abrir la app, al volver a ella y 2 s después de una actividad con XP.
  Si falla, reintenta a los 30 s y cada vez más espaciado, hasta 15 min.
- **Baja** al entrar, al abrir y cada hora: XP y ruta. El uso solo sube.
- **Al cerrar sesión con todo subido** se borra la copia del dispositivo. Si se cierra con
  algo pendiente, queda en el cajón de esa cuenta y sube al volver a entrar con ella.
- Lo completado antes de que hubiera XP sube con 0 puntos y sin su mejor puntaje.

## Cómo funciona

- `shared/account/owner.ts` dice de quién es el progreso. Un store con progreso usa
  `ownedStorage`, `mergeOwned` y `followOwner`, y cambia solo de cajón. Las claves sin
  cuenta son las de siempre, así que lo anterior al login no se migra.
- `domain/sync` decide qué subir (`planUpload`) y cómo unir lo que baja (`history`);
  `shared/sync` lo ejecuta, de una en una, y `useProgressSync` lo monta en la raíz.
- La Edge Function `sync` (`supabase/functions/sync/`) valida y guarda con la sesión de
  quien llama, sin permisos de administrador. Una actividad no válida se rechaza entera
  y sigue en el dispositivo.
- El perfil se guarda en el dispositivo (`shared/account`) para verlo sin internet, y se
  pone al día en segundo plano al abrir Perfil. Solo se borra si el servidor rechaza la
  sesión; un fallo de red nunca la cierra.
- La app habla con Supabase desde `src/infrastructure/supabase/`, detrás de
  `IAccountService` (`domain/account`).
- Registrarse, entrar, cambiar la contraseña y cambiar el nombre de usuario pasan por la
  Edge Function `account` (`supabase/functions/account/`): son lo que la app no puede
  decidir por sí misma. `handler.ts` tiene las decisiones y sus pruebas.
