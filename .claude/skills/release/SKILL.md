---
name: release
description: Checklist de publicación de seba.software (solo humano) — verifica con --ci, regenera OG, actualiza fechas y deja el commit listo. No hace push.
disable-model-invocation: true
---
Publicar = lo que hay en `main` sale a https://seba.software. Seguí el orden:
1. `node tools/shot.mjs --ci` → tiene que terminar con "✓ sin fallos". Si no, parás y arreglás.
2. Leé `tools/.shots/desktop-1440-fold.png` y `mobile-390-fold.png`: ¿el hero se ve completo y correcto?
3. Si cambió titular/paleta: `node tools/og.mjs` y Read de `assets/og.png`.
4. Fechas: `<time>` del footer en `index.html`, `lastmod` en `sitemap.xml`. Versión (`vX.Y`) si el cambio es visible.
5. `git status` y `git diff --stat`: nada de `tools/.shots`, `node_modules` ni `.claude/settings.local.json`.
6. Proponé el mensaje de commit (imperativo, español, una línea + detalle) y **preguntá antes de `git push`** — el push despliega.
