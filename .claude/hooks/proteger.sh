#!/usr/bin/env bash
# PreToolUse: bloquea ediciones a archivos que definen el deploy o son binarios.
INPUT=$(cat)
F=$(printf '%s' "$INPUT" | python3 -c 'import sys,json;print(json.load(sys.stdin).get("tool_input",{}).get("file_path",""))' 2>/dev/null)
case "$F" in
  *CNAME|*.nojekyll|*/fonts/*.woff2|*.png|*.woff2)
    echo "Bloqueado: $F define el deploy o es binario. Pedile al usuario si de verdad hay que tocarlo." >&2
    exit 2 ;;
esac
exit 0
