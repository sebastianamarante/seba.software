#!/usr/bin/env bash
# PostToolUse: chequeo de sintaxis JS inmediato + recordatorio de verificación visual para HTML/CSS.
INPUT=$(cat)
F=$(printf '%s' "$INPUT" | python3 -c 'import sys,json;print(json.load(sys.stdin).get("tool_input",{}).get("file_path",""))' 2>/dev/null)
case "$F" in
  *.js|*.mjs)
    if ! node --check "$F" 2>/tmp/claude-node-check; then
      echo "Error de sintaxis en $F:" >&2; cat /tmp/claude-node-check >&2; exit 2
    fi ;;
  *.html|*.css)
    printf '{"hookSpecificOutput":{"hookEventName":"PostToolUse","additionalContext":"Cambió %s. Antes de dar por terminado: node tools/shot.mjs y leer las capturas en tools/.shots (mobile-390, desktop-1440, dark). La suite self-test debe quedar 18/18."}}\n' "$F" ;;
esac
exit 0
