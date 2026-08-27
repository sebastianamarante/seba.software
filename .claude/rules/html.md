---
paths:
  - "**/*.html"
---
# Reglas HTML (seba.software)
- Semántica primero: `header/nav/main/section[aria-labelledby]/footer`, un solo `h1`, sin saltos de nivel, listas con `role="list"` cuando se les quita el estilo (Safari).
- **CSP estricta en `<meta>`:** nada inline. Ni `style=""`, ni handlers, ni `<script>` inline (excepto `application/ld+json`). Si necesitás estilo, es una clase en `main.css`.
- SVG decorativo → `aria-hidden="true"`; SVG informativo → `<title>` o `aria-label`. La marca se instancia con `<use href="#grulla"/>`.
- Enlaces externos con `rel="noopener"` (y `rel="me"` para perfiles propios). Sin `target="_blank"` salvo pedido explícito.
- Copy: español rioplatense (voseo), frases cortas, cero jerga vacía ("soluciones integrales") y cero métricas inventadas. Cada hecho sobre Sebastián tiene que ser verificable (LinkedIn/GitHub).
- Al cambiar contenido: `<time>` del footer, `sitemap.xml` (`lastmod`), `llms.txt`, JSON-LD y `og:*` si cambia el titular. Regenerar `assets/og.png` con `node tools/og.mjs`.
- `js/selftest.js` inspecciona el DOM real: si agregás elementos interactivos, asegurate de que entren en `test_objetivos_tactiles_24px` (≥ 24×24) y en `test_contraste_de_texto`.
