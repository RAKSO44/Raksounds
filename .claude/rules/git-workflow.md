# Flujo de git

## Flujo estándar del usuario (2026-12-24)

Es su forma normal de trabajar, **no un bloqueo**: si pide otra cosa (un commit
directo en `develop` o en `main`, un fast-forward), se hace sin objetar.

1. Se trabaja siempre en una rama `feature/...` creada desde el `develop` más
   actual, una por tema.
2. Commits y push en esa rama.
3. `develop` la absorbe con **`git merge --no-ff`** y se hace push. **Nunca
   fast-forward** salvo que lo pida: quiere ver en el historial el recorrido de
   cada rama. Mensaje por defecto (`Merge branch 'feature/x' into develop`).
4. Se termina en `develop`, al día. Las ramas ya integradas no se borran sin que
   lo pida.
5. `main` es producción: solo recibe merges de `develop` (también `--no-ff`) con
   su etiqueta de versión, y solo cuando el usuario lo pide. Sin commits directos.

"Gestiona las ramas, commit y push, luego merge a develop" significa los pasos
1 a 4 completos, sin volver a preguntar por cada uno. No incluye `main`.

## Reglas

- **No hacer commit, push ni crear ramas por iniciativa propia.** Cuando el
  usuario pide gestionar las ramas se sigue el flujo de arriba; si pide solo un
  commit y no está claro en qué rama, se pregunta antes.
- `develop` es normalmente la rama de **integración** (`origin/HEAD ->
  origin/develop`): el trabajo suele vivir en ramas de feature que luego se
  integran ahí, aunque a veces el usuario pide commitear directo en `develop`.
  Eso es una indicación puntual, no una regla general.
- `main` solo recibe merges de `develop` cuando el usuario lo pide. Nunca se
  commitea directo en `main`: si `main` y `develop` divergen, los arreglos
  terminan duplicados de dos formas distintas y el merge entra en conflicto.
- Si hay que sacar trabajo de una rama vieja, `git cherry <destino> <rama>`
  confirma con `-` que el commit ya está integrado antes de borrarla con `-D`.
- El repo es **público**. `docs/commands.md` está en `.gitignore` porque tiene
  credenciales: nunca subirlo, ni subir datos personales (teléfono, etc.).
- Formato de commits: skill `commit` (Conventional Commits, en inglés).
