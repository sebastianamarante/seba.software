---
name: a11y-check
description: Auditoría WCAG 2.2 AA de seba.software — corre la suite self-test en 3 viewports y completa con revisión manual de semántica, foco, orden de lectura y reduce-motion. Usar tras cambios de markup o estilos.
allowed-tools: Bash(node tools/*) Read Grep Glob
---
1. `node tools/shot.mjs --ci`. Anotá cada check que no sea ✓ (nombre, valor, detalle) por viewport.
2. Revisión manual sobre `index.html` y `styles/main.css` (Grep/Read):
   - Landmarks únicos y con nombre (`aria-labelledby`), skip link funcional, `lang`, títulos jerárquicos.
   - Todo SVG decorativo con `aria-hidden`; `<use href="#grulla">` solo dentro de contenedores ocultos o con nombre.
   - Estados dinámicos (`[data-estado]`, `aria-live`, `aria-busy`) coherentes con lo que muestra `js/selftest.js`.
   - `:focus-visible` con contraste en cara blanca y azul; `scroll-margin-block-start` en anclas (2.4.11).
   - `@media (prefers-reduced-motion: no-preference)` envuelve **todo** lo animado; sin motion la página se ve completa (2.3.3).
   - Objetivos ≥ 24×24 (2.5.8): incluí cualquier enlace nuevo en la lista de `test_objetivos_tactiles_24px`.
3. Informe: **Crítico / Debería / Detalle**, con `archivo:línea` y la corrección exacta. Si todo pasa, decilo en una línea con los números.
