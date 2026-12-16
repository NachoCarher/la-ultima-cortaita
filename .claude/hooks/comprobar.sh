#!/usr/bin/env bash
# Hook «Stop»: antes de que el agente dé el turno por terminado, pasa
# `npm test` y `npm run build`. Si algo falla, sale con código 2 y el
# error vuelve al agente para que lo arregle.
#
# Solo comprueba cuando hay cambios nuevos en el código: guarda una huella
# del estado (commit + diff + archivos sin seguir) en .git y, si no ha
# cambiado desde la última comprobación buena, no repite nada.
set -u
cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}" || exit 0

entrada=$(cat)
# Si ya estamos reintentando tras un fallo de este mismo hook, no bloquear
# otra vez: evita bucles infinitos (el agente verá el error y avisará).
if printf '%s' "$entrada" | grep -q '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
  exit 0
fi

rutas=(src tests scripts index.html package.json vite.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json)
huella=$( {
  git rev-parse HEAD
  git diff HEAD -- "${rutas[@]}"
  git ls-files --others --exclude-standard -- "${rutas[@]}" | xargs -r sha1sum
} 2>/dev/null | sha1sum | cut -d' ' -f1)
marca="$(git rev-parse --git-dir 2>/dev/null)/claude-comprobado"
[ -f "$marca" ] && [ "$(cat "$marca")" = "$huella" ] && exit 0

if [ ! -d node_modules ]; then
  echo "Faltan las dependencias: ejecuta npm install --no-package-lock --registry=https://registry.npmjs.org/ y vuelve a comprobar." >&2
  exit 2
fi

if ! salida=$(npm test 2>&1); then
  { echo "npm test falla. Arréglalo antes de terminar:"; printf '%s\n' "$salida" | tail -40; } >&2
  exit 2
fi
if ! salida=$(npm run build 2>&1); then
  { echo "npm run build falla. Arréglalo antes de terminar:"; printf '%s\n' "$salida" | tail -40; } >&2
  exit 2
fi

echo "$huella" > "$marca"
exit 0
