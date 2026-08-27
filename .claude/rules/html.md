---
paths:
  - "**/*.html"
---
# Reglas HTML (seba.software)
- Semántica primero: `header/nav/main/section[aria-labelledby]/footer`, un solo `h1`, sin saltos de nivel, listas con `role="list"` cuando se les quita el estilo (Safari).
- **CSP estricta en `<meta>`:** nada inline. Ni `style=""`, ni handlers, ni `<script>` inline (excepto `application/ld+json`). Si necesitás estilo, es una clase en `main.css`.
- SVG decorativo → `aria-hidden="true"`; SVG informativo → `<title>` o `aria-label`. La marca se instancia con `<use href="#grulla"/>`.
- Enlaces externos (LinkedIn, GitHub, repos): `target="_blank" rel="noopener"` (+ `rel="me"` en perfiles propios) y un `<span class="visually-hidden">(se abre en una pestaña nueva)</span>`. Decisión del usuario tras feedback: los internos (`#…`, `/en/`) se quedan en la misma pestaña.
- **Nada de mayúsculas con tracking ni numeración decorativa**: los números solo en secuencias reales (pasos del diagrama, índice de trabajos). Etiquetas mono en minúscula (como código); eyebrows en Archivo, sentence case. **Sin guion largo (—) en ningún texto**: comas, dos puntos, paréntesis o punto y seguido. Es la firma visual de las webs generadas por IA y hay que evitarla.
- Copy: español rioplatense (voseo), frases cortas, cero jerga vacía ("soluciones integrales") y cero métricas inventadas. Cada hecho sobre Sebastián tiene que ser verificable (LinkedIn/GitHub).
- Al cambiar contenido: `<time>` del footer, `sitemap.xml` (`lastmod`), `llms.txt`, JSON-LD y `og:*` si cambia el titular. Regenerar `assets/og.png` con `node tools/og.mjs`.
- `js/selftest.js` inspecciona el DOM real: si agregás elementos interactivos, asegurate de que entren en `test_objetivos_tactiles_24px` (≥ 24×24) y en `test_contraste_de_texto`.
