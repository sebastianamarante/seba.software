// Verificación visual + funcional. Uso: node tools/shot.mjs [--out dir] [--path /index.html] [--ci]
// --ci: termina con código 1 si algún check falla, hay overflow horizontal o errores de consola.
// Captura full-page en 3 viewports (+ dark, + reduced-motion), lee el reporte de la suite
// self-test, errores de consola y overflow horizontal. Usa el Chrome instalado (channel: 'chrome').
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = Object.fromEntries(process.argv.slice(2).map((a, i, arr) => a.startsWith('--') ? [a.slice(2), arr[i + 1] ?? true] : []).filter(Boolean));
const OUT = resolve(ROOT, args.out || 'tools/.shots');
const PATH = args.path || '/index.html';
await mkdir(OUT, { recursive: true });

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain', '.xml': 'application/xml' };
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  try { const body = await readFile(join(ROOT, p)); res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); res.end(body); }
  catch { res.writeHead(404, { 'content-type': 'text/html' }); res.end(await readFile(join(ROOT, '404.html')).catch(() => 'not found')); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({ channel: 'chrome', headless: true });
// Las capturas full-page van con reducedMotion: 'reduce' (determinista: las animaciones
// scroll-driven dejan invisible lo que está bajo el viewport). Los escenarios `motion`
// capturan el viewport en varias posiciones de scroll para validar la animación real.
const escenarios = [
  { nombre: 'mobile-390', viewport: { width: 390, height: 844 } },
  { nombre: 'tablet-820', viewport: { width: 820, height: 1180 } },
  { nombre: 'desktop-1440', viewport: { width: 1440, height: 900 } },
  { nombre: 'desktop-1440-dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark' },
  { nombre: 'motion-desktop', viewport: { width: 1440, height: 900 }, motion: true },
  { nombre: 'motion-mobile', viewport: { width: 390, height: 844 }, motion: true },
];
const resumen = {};
for (const e of escenarios) {
  const ctx = await browser.newContext({ viewport: e.viewport, colorScheme: e.colorScheme || 'light', reducedMotion: e.motion ? 'no-preference' : 'reduce', deviceScaleFactor: 1, locale: 'es-AR' });
  const page = await ctx.newPage();
  const consola = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) consola.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (err) => consola.push(`pageerror: ${err.message}`));
  page.on('requestfailed', (r) => consola.push(`requestfailed: ${r.url()} ${r.failure()?.errorText}`));
  await page.goto(base + PATH, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-lista][aria-busy="false"]', { timeout: 8000 }).catch(() => consola.push('warning: la suite self-test no terminó en 8 s'));
  if (e.motion) {
    const alto = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (const f of [0, 0.12, 0.3, 0.5, 0.7, 1]) {
      await page.evaluate((y) => scrollTo(0, y), Math.round(alto * f));
      await page.waitForTimeout(350);
      await page.screenshot({ path: join(OUT, `${e.nombre}-scroll-${Math.round(f * 100)}.png`) });
    }
  } else {
    await page.screenshot({ path: join(OUT, `${e.nombre}.png`), fullPage: true });
    await page.screenshot({ path: join(OUT, `${e.nombre}-fold.png`), fullPage: false });
  }
  const datos = await page.evaluate(() => {
    const de = document.documentElement;
    const anchos = [...document.querySelectorAll('body *')].filter((el) => { const r = el.getBoundingClientRect(); return r.right > de.clientWidth + 1 && r.width > 0; })
      .slice(0, 8).map((el) => `${el.tagName.toLowerCase()}${el.className ? '.' + String(el.className).split(' ')[0] : ''} right=${Math.round(el.getBoundingClientRect().right)}`);
    return {
      scroll: `${de.scrollWidth}/${de.clientWidth}`, overflow: de.scrollWidth > de.clientWidth + 1, desbordan: anchos,
      altoPagina: de.scrollHeight,
      resumen: document.querySelector('[data-resumen]')?.textContent,
      checks: [...document.querySelectorAll('[data-lista] .check')].map((li) => `${li.classList.contains('check-ok') ? '✓' : li.classList.contains('check-skip') ? '○' : '✗'} ${li.querySelector('.check-nombre')?.firstChild?.textContent.trim()} — ${li.querySelector('.check-valor')?.textContent} · ${li.querySelector('small')?.textContent}`),
    };
  });
  resumen[e.nombre] = { ...datos, consola };
  await ctx.close();
}
await browser.close(); server.close();
for (const [n, d] of Object.entries(resumen)) {
  console.log(`\n## ${n}  (alto ${d.altoPagina}px · scroll ${d.scroll}${d.overflow ? ' ⚠ OVERFLOW' : ''})`);
  if (d.overflow && d.desbordan.length) console.log('  desbordan:', d.desbordan.join(' | '));
  console.log('  suite:', d.resumen);
  d.checks.filter((c) => !c.startsWith('✓')).forEach((c) => console.log('   ', c));
  d.consola.forEach((c) => console.log('  consola:', c));
}
console.log(`\ncapturas en ${OUT}`);
const fallos = Object.entries(resumen).flatMap(([n, d]) => [
  ...d.checks.filter((c) => c.startsWith('✗')).map((c) => `${n}: ${c}`),
  ...(d.overflow ? [`${n}: overflow horizontal ${d.scroll}`] : []),
  ...d.consola.filter((c) => /^(pageerror|error|requestfailed)/.test(c)).map((c) => `${n}: ${c}`),
]);
if (fallos.length) { console.error(`\n✗ ${fallos.length} problema(s):\n  ` + fallos.join('\n  ')); if (args.ci) process.exit(1); }
else console.log('✓ sin fallos, sin overflow, consola limpia');
