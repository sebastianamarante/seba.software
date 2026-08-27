# seba.software

Sitio personal de Sebastián Amarante (Senior QA Automation Engineer, Buenos Aires).
Vanilla HTML/CSS/JS, **sin build, sin frameworks, sin dependencias en runtime, sin terceros**.
Deploy: GitHub Pages desde `main` (raíz; `CNAME` = seba.software). Todo lo que se commitea se publica.

## Concepto (no lo rompas)
- La página es una hoja de papel de origami: **cara azul** (`.cara-azul`) y **cara blanca** (`.cara-blanca`) alternadas, con esquinas dobladas (`.esquina`). El proceso de QA se presenta como diagrama de plegado (pasos numerados, líneas valle punteadas amarillas, montaña punteadas celestes).
- Marca: grulla geométrica (`<symbol id="grulla">`) con pliegue amarillo = el punto de seba**.**software. Nada de la "batata" vieja.
- **La página se testea a sí misma** (`js/selftest.js`): la suite corre en el navegador del visitante y se muestra en `#pruebas` y en el chip del header. Si tocás HTML/CSS y un check falla, el visitante lo ve. Corré la verificación antes de terminar cualquier cambio visual.
- Evitar los "looks de IA": crema + serif + terracota, negro + verde ácido, hero centrado + 3 cards, Inter, glassmorphism, gradientes violeta. Ver `.claude/rules/`.

## Comandos
- Servir: `python3 -m http.server 8080 --bind 127.0.0.1` → http://127.0.0.1:8080
- **Verificar (obligatorio tras cambios visuales):** `node tools/shot.mjs` y `node tools/shot.mjs --path /en/ --out tools/.shots/en` — capturas full-page (390/820/1440, dark, motion) + reporte de la suite, overflow y consola. `--ci` devuelve exit 1 si algo falla. Después **mirá las capturas** con Read.
- OG images (ES + EN): `node tools/og.mjs` (regenerar si cambia el titular o la paleta).
- Tooling dev (solo `tools/`): `npm install --prefix tools` una vez. Usa el Chrome instalado (`channel: 'chrome'`), no descarga navegadores.

## Estructura
- `index.html` (ES) y `en/index.html` (EN) — **misma estructura, dos idiomas; todo cambio de contenido va en ambos**. Secciones: hero · 01 método · 02 trabajo (caso de estudio + índice) · 03 pruebas · 04 sobre mí · 05 contacto. IDs: ES `#metodo #trabajo #pruebas #sobre-mi #contacto #contenido`, EN `#method #work #tests #about #contact #content`.
- `js/lang.js` (≈300 bytes, síncrono en `<head>`): respeta `localStorage.idioma`; sin preferencia, navegador no-español → `/en/`. `hreflang` en ambas páginas y en `sitemap.xml`.
- `styles/main.css` — un solo archivo con `@layer reset, tokens, base, layout, components, motion, utilities`. Tokens en `:root` (oklch + `light-dark()`); no hardcodear colores fuera de `tokens`.
- `js/main.js` (nav `aria-current`) · `js/selftest.js` (suite). Módulos ES, sin librerías.
- `fonts/` woff2 auto-hospedadas (Archivo variable wdth/wght · JetBrains Mono). No agregar `<link>` a Google Fonts.
- `assets/` favicon.svg/png, apple-touch-icon, og.png · `404.html` · `robots.txt` · `sitemap.xml` · `llms.txt` · `site.webmanifest` · `.nojekyll`.
- `tools/` herramientas de verificación (no forman parte del sitio; `robots.txt` las excluye).

## Reglas duras
- CSP en `<meta>`: **nada inline** (ni `style=""` nuevos, ni `onclick`, ni `<script>` inline salvo el JSON-LD). Todo en `main.css` / `js/*.js`.
- Lo scroll-driven (`animation-timeline`) va dentro de `@supports (animation-timeline: view())` **y** de `@media (prefers-reduced-motion: no-preference)`. Sin motion la página debe verse completa.
- Accesibilidad WCAG 2.2 AA: un solo `h1`, sin saltos de nivel, `alt`/`aria-hidden` en toda imagen/SVG, objetivos ≥ 24×24, contraste ≥ 4.5:1 (la suite lo mide con canvas porque los colores computados vienen en `oklch`).
- Copy ES en rioplatense (voseo: "escribime", "tenés"); EN neutro y directo. Hechos verificables únicamente — nada de métricas inventadas ("99% menos errores"). Posicionamiento: **Senior QA Engineer · Mobile Automation & Test Infrastructure** (no "QA Automation" a secas).
- No tocar `CNAME`, `.nojekyll`, `fonts/*.woff2` sin pedirlo.
- Al cambiar contenido: actualizar `<time>` del footer, `lastmod` de `sitemap.xml` y, si aplica, `llms.txt` y el JSON-LD.

## Flujo recomendado
1. Cambio pequeño → editar → `node tools/shot.mjs` → Read de las capturas relevantes → corregir → repetir.
2. Cambio visual grande → `/design-review` (skill) para crítica con ojos frescos antes de dar por terminado.
3. Antes de publicar → `/release` (skill, solo humano) que corre `--ci`, regenera OG y prepara el commit.
