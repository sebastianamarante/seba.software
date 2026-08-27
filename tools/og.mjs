// Genera assets/og.png (ES) y assets/og-en.png (EN), 1200×630, a partir de tools/og.html. Uso: node tools/og.mjs
import { chromium } from 'playwright-core';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(resolve(ROOT, 'tools/og.html')).href);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: resolve(ROOT, 'assets/og.png'), type: 'png' });
// Versión en inglés: mismos estilos, textos traducidos
await page.evaluate(() => {
  document.querySelector('[data-t="titulo"]').innerHTML = 'I make testing<span>software boring.</span>';
  document.querySelector('[data-t="sub"]').innerHTML = 'Mobile Automation &amp; Test Infrastructure<br>a page that tests itself';
});
await page.screenshot({ path: resolve(ROOT, 'assets/og-en.png'), type: 'png' });
await browser.close();
console.log('assets/og.png + assets/og-en.png listos');
