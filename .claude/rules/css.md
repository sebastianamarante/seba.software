---
paths:
  - "**/*.css"
---
# Reglas CSS (seba.software)
- Un solo archivo, `styles/main.css`, con `@layer reset, tokens, base, layout, components, motion, utilities`. Poné cada regla en su capa; no uses `!important` salvo en `print`.
- Colores **solo** vía tokens de `:root` (`oklch` + `light-dark()`); cada sección hereda `--bg/--fg/--mute/--line/--acc/--reverso` de `.cara-blanca` o `.cara-azul`. Un color nuevo = un token nuevo con comentario.
- Texto sobre cara blanca que use verde/rojo → usar `--ok-ink` / `--fallo-ink` (contraste ≥ 4.5:1). `--ok`/`--fallo` son solo para fondo azul.
- Tipografía: Archivo (variable; el eje `wdth` es parte del lenguaje: títulos comprimidos 78–96%, el titular se "pliega" al scrollear) y JetBrains Mono para etiquetas/`.mono`. No agregar familias.
- Movimiento: por defecto nada se mueve. Todo lo animado va en `@layer motion` dentro de `@media (prefers-reduced-motion: no-preference)`; lo scroll-driven además dentro de `@supports (animation-timeline: view())`. Un momento orquestado > efectos dispersos.
- Layout: grid explícito; cuando un ítem tenga `grid-row/column` fijos, fijalos también en los que comparten fila (evita que el auto-placement los empuje). Container queries (`@container`) para variantes internas de una card.
- Prohibido: gradientes violeta, glassmorphism, sombras genéricas en cards, border-radius grandes, "3 columnas de features". Referencia: notación de diagramas de origami (valle = trazo discontinuo amarillo, montaña = punteado celeste, borde = trazo sólido).
- Mobile-first con `@media (width >= …)`; WCAG 2.2: objetivos ≥ 24×24, `scroll-margin-block-start` en anclas (header sticky), `:focus-visible` visible en ambas caras.
