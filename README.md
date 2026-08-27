# seba.software

Sitio personal de **Sebastián Amarante** — Senior QA Engineer · Mobile Automation & Test Infrastructure, Buenos Aires.
https://seba.software

> Hago que probar software sea aburrido. Predecible. Automático. Reproducible.

Bilingüe: `/` español · `/en/` English (toggle ES/EN, `hreflang`, detección de idioma del navegador respetando la elección guardada).

## La idea

La página es una hoja de papel de origami (*kami*): azul de un lado, blanca del otro. Cada sección es una cara; las esquinas se doblan y muestran el reverso. El proceso de QA se cuenta como un **diagrama de plegado** — pasos numerados, líneas valle y montaña — que termina en la grulla: la marca.

Y como es la página de alguien que se dedica a probar software, **la página se testea a sí misma**. Al cargar, `js/selftest.js` corre 18 checks reales contra este documento en el navegador del visitante (WCAG 2.2, contraste calculado, CLS, LCP, cero terceros, sin scroll horizontal…) y publica el resultado en `#pruebas` y en el chip del header. Si un deploy rompe algo, se ve.

## Stack

Ninguno. HTML + CSS + JS nativos de 2026:

- CSS: `@layer`, nesting, `:has()`, container queries, `oklch()` + `light-dark()` (modo oscuro sin duplicar reglas), `@property`, `linear()`; scroll-driven animations como mejora progresiva (`@supports` + `prefers-reduced-motion: no-preference`).
- Tipografía variable auto-hospedada: **Archivo** (ejes `wght` y `wdth` — el titular se comprime al scrollear) y **JetBrains Mono**. 130 kB en total, sin Google Fonts.
- Cero dependencias en runtime, cero build, cero CDNs. CSP estricta en `<meta>` (GitHub Pages no permite headers).
- SEO: JSON-LD `Person` + `WebSite`, Open Graph con imagen generada, `sitemap.xml`, `robots.txt`, `llms.txt`.

## Estructura

```
index.html          español (hero · 01 método · 02 trabajo · 03 pruebas · 04 sobre mí · 05 contacto)
en/index.html       English — misma estructura
404.html
styles/main.css     un archivo, siete capas
js/lang.js          detección/preferencia de idioma (≈300 bytes)
js/main.js          nav con aria-current · toggle de idioma
js/selftest.js      la suite que corre en el navegador
fonts/              woff2 (OFL, ver fonts/LICENSE.md)
assets/             favicon.svg/png · apple-touch-icon · og.png
tools/              verificación (solo desarrollo; no forma parte del sitio)
.claude/            configuración para trabajar con Claude Code (ver abajo)
```

## Desarrollo

```sh
python3 -m http.server 8080 --bind 127.0.0.1     # http://127.0.0.1:8080
npm install --prefix tools                        # una vez: playwright-core (usa el Chrome instalado)
node tools/shot.mjs                               # capturas 390/820/1440 + dark + motion en tools/.shots, reporte de la suite
node tools/shot.mjs --ci                          # igual, exit 1 si algo falla (lo usa GitHub Actions)
node tools/shot.mjs --path /en/ --out tools/.shots/en   # lo mismo para la versión en inglés
node tools/og.mjs                                 # regenera assets/og.png y assets/og-en.png
```

`.github/workflows/verify.yml` corre la suite en cada push y PR y sube las capturas como artefacto.

## Trabajar con Claude Code

El repo trae la configuración para que Claude Code trabaje con el mismo rigor que la página exige:

- **`CLAUDE.md`** — concepto, comandos, reglas duras, flujo. Corto a propósito.
- **`.claude/rules/css.md` y `html.md`** — reglas que se cargan solo al tocar archivos de ese tipo (paleta por tokens, política de movimiento, CSP sin inline, copy rioplatense y verificable).
- **Hooks** (`.claude/settings.json`): antes de editar, bloquea `CNAME`, `.nojekyll`, fuentes y binarios; después de editar, chequea sintaxis JS y recuerda correr la verificación visual cuando cambia HTML/CSS.
- **Skills**: `/design-review` (crítica de diseño con ojos frescos en un subagente), `/a11y-check` (auditoría WCAG 2.2), `/release` (checklist de publicación, solo humano).
- **Agentes**: `revisor-accesibilidad` y `critico-de-diseno`, de solo lectura.

El loop recomendado: editar → `node tools/shot.mjs` → leer las capturas → corregir. Claude ve lo que hace; no adivina.

## Deploy

GitHub Pages desde `main` (raíz), dominio `seba.software` con HTTPS forzado. Todo lo que llega a `main` se publica. Hay una rama `cloudflare/workers-autoconfig` con un `wrangler.jsonc` (`seba-tools`) por si se migra a Cloudflare: el sitio es estático puro, funciona igual en cualquier hosting.

## Licencias

Código: uso personal. Fuentes: SIL Open Font License 1.1 (`fonts/LICENSE.md`).
