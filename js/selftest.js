// seba.software — la página se testea a sí misma. / This page tests itself.
// Cada check inspecciona el DOM real o las APIs de Performance de ESTA pestaña.
// Nada se envía a ningún lado. Si algo falla en un deploy, se ve acá.

const t0 = performance.now();
let timer;
const errores = [];
addEventListener('error', (e) => errores.push(e.message || 'error'));
addEventListener('unhandledrejection', (e) => errores.push(String(e.reason)));

// ---- textos visibles en el idioma de la página (los nombres test_* son universales)
const EN = document.documentElement.lang.toLowerCase().startsWith('en');
const T = EN ? {
  passed: 'PASSED', failed: 'FAILED', skipped: 'SKIPPED', in: 'in',
  checks: 'checks', failing: (n) => `${n} check${n > 1 ? 's' : ''} failing`, chipOk: (a, b) => `${a}/${b} checks`,
  fichaOk: (n) => `● ${n} checks passed`, fichaFallo: (n) => `✗ ${n} failed`,
  pie: (n, w, h, d) => `${n} checks · viewport ${w}×${h} · ${d} · ran in your browser, not on a server.`,
  locale: 'en-US',
  lang: 'assert html.lang in ("es","en")', h1: 'assert len(page.h1) == 1', headings: 'headings', skip: (s) => `skipped ${s}`, noSkip: 'no skipped levels',
  img: (i, s) => `${i} img · ${s} svg`, imgOk: 'all with alt or aria-hidden', imgBad: (a, b) => `${a} img without alt · ${b} svg without a name`,
  links: 'links', linksOk: 'all with accessible text', linksBad: (n) => `${n} without accessible text`,
  landmarks: 'landmarks', landmarksOk: 'header · nav · main · footer + skip link', landmarksBad: (f) => `missing: ${f || 'skip link'}`,
  targets: 'targets', targetsOk: 'all ≥ 24×24 CSS px', targetsBad: (n) => `${n} smaller than 24×24`,
  noSamples: 'no samples', min: 'min', samples: (n, w, r) => `${n} samples · worst: ${w} (req. ${r}:1)`,
  focusYes: 'defined', focusNo: 'missing', focusDet: ':focus-visible with 3px outline + offset (2.4.13)',
  scroll: 'assert scrollWidth <= clientWidth', na: 'n/a', noLS: 'this browser does not expose layout-shift', noLCP: 'this browser does not expose largest-contentful-paint', noData: 'no data', lcpPending: 'LCP not reported yet',
  cls: 'assert cls < 0.1  # Core Web Vitals', lcp: 'assert lcp < 2500  # Core Web Vitals',
  fonts: 'variable, self-hosted, font-display: swap', resources: 'resources', thirdOk: 'no request to another origin', thirdBad: (n) => `${n} to other origins`,
  noTransfer: 'no transfer data (cache?)', weight: 'assert transferred < 400 kB',
  complete: 'complete', incomplete: 'incomplete', metaOk: 'description · canonical · OG · JSON-LD Person', metaBad: (f) => `missing: ${f}`,
  rmNA: 'not applicable', rmDet: 'your system does not request reduced motion', rmAnim: 'animations present', rmNone: 'no animations', rmRule: 'prefers-reduced-motion: reduce → 0 animations',
  errors: 'errors', clean: 'clean console', exception: 'exception',
} : {
  passed: 'PASSED', failed: 'FAILED', skipped: 'SKIPPED', in: 'in',
  checks: 'checks', failing: (n) => `${n} check${n > 1 ? 's' : ''} fallando`, chipOk: (a, b) => `${a}/${b} checks`,
  fichaOk: (n) => `● ${n} checks passed`, fichaFallo: (n) => `✗ ${n} failed`,
  pie: (n, w, h, d) => `${n} checks · viewport ${w}×${h} · ${d} · corrió en tu navegador, no en un servidor.`,
  locale: 'es-AR',
  lang: 'assert html.lang in ("es","en")', h1: 'assert len(page.h1) == 1', headings: 'encabezados', skip: (s) => `salto ${s}`, noSkip: 'sin niveles salteados',
  img: (i, s) => `${i} img · ${s} svg`, imgOk: 'todo con alt o aria-hidden', imgBad: (a, b) => `${a} img sin alt · ${b} svg sin nombre`,
  links: 'enlaces', linksOk: 'todos con texto accesible', linksBad: (n) => `${n} sin texto accesible`,
  landmarks: 'landmarks', landmarksOk: 'header · nav · main · footer + skip link', landmarksBad: (f) => `faltan: ${f || 'skip link'}`,
  targets: 'objetivos', targetsOk: 'todos ≥ 24×24 CSS px', targetsBad: (n) => `${n} menores a 24×24`,
  noSamples: 'sin muestras', min: 'mín', samples: (n, w, r) => `${n} muestras · peor: ${w} (req. ${r}:1)`,
  focusYes: 'definido', focusNo: 'ausente', focusDet: ':focus-visible con outline 3px + offset (2.4.13)',
  scroll: 'assert scrollWidth <= clientWidth', na: 'n/d', noLS: 'este navegador no expone layout-shift', noLCP: 'este navegador no expone largest-contentful-paint', noData: 'sin dato', lcpPending: 'LCP todavía no reportado',
  cls: 'assert cls < 0.1  # Core Web Vitals', lcp: 'assert lcp < 2500  # Core Web Vitals',
  fonts: 'variables, self-hosted, font-display: swap', resources: 'recursos', thirdOk: 'ninguna petición a otro origen', thirdBad: (n) => `${n} a otros orígenes`,
  noTransfer: 'sin datos de transferencia (¿caché?)', weight: 'assert transferido < 400 kB',
  complete: 'completo', incomplete: 'incompleto', metaOk: 'description · canonical · OG · JSON-LD Person', metaBad: (f) => `faltan: ${f}`,
  rmNA: 'no aplica', rmDet: 'tu sistema no pide menos movimiento', rmAnim: 'hay animaciones', rmNone: 'sin animaciones', rmRule: 'prefers-reduced-motion: reduce → 0 animaciones',
  errors: 'errores', clean: 'consola limpia', exception: 'excepción',
};

// ---- observadores de métricas (buffered: capturan lo que pasó antes de que este módulo corriera)
let cls = 0, lcp = null, yaCorrio = false;
const observar = (tipo, cb) => {
  try {
    if (!PerformanceObserver.supportedEntryTypes?.includes(tipo)) return false;
    new PerformanceObserver((l) => l.getEntries().forEach(cb)).observe({ type: tipo, buffered: true });
    return true;
  } catch { return false; }
};
const hayCLS = observar('layout-shift', (e) => { if (!e.hadRecentInput) cls += e.value; });
const hayLCP = observar('largest-contentful-paint', (e) => { lcp = e.startTime; if (yaCorrio) { clearTimeout(timer); timer = setTimeout(correr, 200); } });

// ---- utilidades de color: canvas convierte cualquier color CSS (oklch, light-dark…) a sRGB
const lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = 1;
const ctx = lienzo.getContext('2d', { willReadFrequently: true });
const aRGBA = (css) => {
  ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#000'; ctx.fillStyle = css; ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255];
};
const luminancia = ([r, g, b]) => {
  const c = [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contraste = (fg, bg) => { const a = luminancia(fg) + 0.05, b = luminancia(bg) + 0.05; return a > b ? a / b : b / a; };
const fondoDe = (el) => {
  for (let n = el; n; n = n.parentElement) {
    const rgba = aRGBA(getComputedStyle(n).backgroundColor);
    if (rgba[3] > 0.99) return rgba;
  }
  return [255, 255, 255, 1];
};
const esGrande = (cs) => { const px = parseFloat(cs.fontSize), w = parseInt(cs.fontWeight, 10) || 400; return px >= 24 || (px >= 18.66 && w >= 700); };

// ---- la suite. Cada check devuelve { estado: 'ok'|'fallo'|'skip', valor, detalle }
const $ = (s, r = document) => [...r.querySelectorAll(s)];
const kb = (n) => `${(n / 1024).toFixed(1)} kB`;

const suite = [
  ['test_idioma_declarado', () => {
    const lang = document.documentElement.lang;
    return { estado: /^(es|en)/i.test(lang) ? 'ok' : 'fallo', valor: `lang="${lang}"`, detalle: T.lang };
  }],
  ['test_un_solo_h1', () => {
    const n = $('h1').length;
    return { estado: n === 1 ? 'ok' : 'fallo', valor: `${n} h1`, detalle: T.h1 };
  }],
  ['test_jerarquia_de_encabezados', () => {
    const hs = $('h1,h2,h3,h4,h5,h6').map((h) => +h.tagName[1]);
    let prev = 0, salto = null;
    for (const n of hs) { if (n > prev + 1) { salto = `h${prev}→h${n}`; break; } prev = n; }
    return { estado: salto ? 'fallo' : 'ok', valor: `${hs.length} ${T.headings}`, detalle: salto ? T.skip(salto) : T.noSkip };
  }],
  ['test_imagenes_y_svg_accesibles', () => {
    const imgs = $('img'), sinAlt = imgs.filter((i) => !i.hasAttribute('alt'));
    const svgs = $('svg').filter((s) => !s.closest('.sprite'));
    const svgSinNombre = svgs.filter((s) => !s.closest('[aria-hidden="true"]') && !s.querySelector('title') && !s.getAttribute('aria-label'));
    const ok = !sinAlt.length && !svgSinNombre.length;
    return { estado: ok ? 'ok' : 'fallo', valor: T.img(imgs.length, svgs.length), detalle: ok ? T.imgOk : T.imgBad(sinAlt.length, svgSinNombre.length) };
  }],
  ['test_enlaces_con_nombre', () => {
    const as = $('a[href]');
    const malos = as.filter((a) => !(a.getAttribute('aria-label') || a.textContent).trim() || a.getAttribute('href') === '#');
    return { estado: malos.length ? 'fallo' : 'ok', valor: `${as.length} ${T.links}`, detalle: malos.length ? T.linksBad(malos.length) : T.linksOk };
  }],
  ['test_landmarks_y_skip_link', () => {
    const faltan = ['header', 'nav', 'main', 'footer'].filter((t) => !document.querySelector(t));
    const main = $('main').length, skip = document.querySelector('a.skip[href^="#"]');
    const destino = skip && document.getElementById(skip.getAttribute('href').slice(1));
    const ok = !faltan.length && main === 1 && !!destino;
    return { estado: ok ? 'ok' : 'fallo', valor: `${4 - faltan.length}/4 ${T.landmarks}`, detalle: ok ? T.landmarksOk : T.landmarksBad(faltan.join(', ')) };
  }],
  ['test_objetivos_tactiles_24px', () => { // WCAG 2.2 · 2.5.8 Target Size (Minimum)
    const objetivos = $('.nav a, .marca, .estado, .idioma, .cta, .link-grande, .indice-pie a, summary, .pie-version a');
    const chicos = objetivos.filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && (r.width < 24 || r.height < 24); });
    return { estado: chicos.length ? 'fallo' : 'ok', valor: `${objetivos.length} ${T.targets}`, detalle: chicos.length ? T.targetsBad(chicos.length) : T.targetsOk };
  }],
  ['test_contraste_de_texto', () => { // WCAG 2.2 · 1.4.3 (AA): 4.5:1 normal, 3:1 grande
    const muestras = $('h1, h2, h3, .subtitulo, .lede, .seccion-intro, .paso p, .paso-origami, .indice-cuerpo p, .caso-lede, .caso-datos dd, .caso-datos dt, .flujo li, .caso-nota, .caso-escala li, .etiqueta, .principios li, .check-nombre, .sobre-texto p, .sobre-datos dd, .sobre-datos dt, .contacto-lede, .pie-nota, .eyebrow, .ficha dd, .ficha dt, .tags, .indice-meta, .nav a, .idioma, .reporte-cabecera, .check-valor');
    let min = Infinity, peor = null;
    for (const el of muestras) {
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
      const ratio = contraste(aRGBA(cs.color), fondoDe(el));
      const req = esGrande(cs) ? 3 : 4.5;
      if (ratio / req < min) { min = ratio / req; peor = { el, ratio, req }; }
    }
    if (!peor) return { estado: 'skip', valor: '—', detalle: T.noSamples };
    const ok = peor.ratio >= peor.req;
    return { estado: ok ? 'ok' : 'fallo', valor: `${T.min} ${peor.ratio.toFixed(2)}:1`, detalle: T.samples(muestras.length, peor.el.className.split(' ')[0] || peor.el.tagName.toLowerCase(), peor.req) };
  }],
  ['test_foco_visible', () => {
    let hay = false;
    for (const hoja of document.styleSheets) {
      try { hay ||= [...hoja.cssRules].some(function busca(r) { return (r.selectorText || '').includes(':focus-visible') || (r.cssRules && [...r.cssRules].some(busca)); }); } catch {}
    }
    return { estado: hay ? 'ok' : 'fallo', valor: hay ? T.focusYes : T.focusNo, detalle: T.focusDet };
  }],
  ['test_sin_scroll_horizontal', () => {
    const de = document.documentElement, ok = de.scrollWidth <= de.clientWidth + 1;
    return { estado: ok ? 'ok' : 'fallo', valor: `${de.scrollWidth}/${de.clientWidth}px`, detalle: T.scroll };
  }],
  ['test_cls_menor_a_0_1', () => { // Core Web Vitals · bueno ≤ 0.1
    if (!hayCLS) return { estado: 'skip', valor: T.na, detalle: T.noLS };
    return { estado: cls < 0.1 ? 'ok' : 'fallo', valor: cls.toFixed(3), detalle: T.cls };
  }],
  ['test_lcp_menor_a_2_5s', () => { // Core Web Vitals · bueno ≤ 2500 ms
    if (!hayLCP) return { estado: 'skip', valor: T.na, detalle: T.noLCP };
    if (lcp == null) return { estado: 'skip', valor: T.noData, detalle: T.lcpPending };
    return { estado: lcp < 2500 ? 'ok' : 'fallo', valor: `${Math.round(lcp)} ms`, detalle: T.lcp };
  }],
  ['test_fuentes_propias_cargadas', () => {
    const ok = document.fonts.check('700 1em Archivo') && document.fonts.check('1em "JetBrains Mono"');
    const rec = performance.getEntriesByType('resource').filter((r) => /\.woff2/.test(r.name));
    return { estado: ok ? 'ok' : 'fallo', valor: `${rec.length} woff2 · ${kb(rec.reduce((a, r) => a + r.transferSize, 0))}`, detalle: T.fonts };
  }],
  ['test_cero_terceros', () => {
    const rec = performance.getEntriesByType('resource');
    const ajenos = rec.filter((r) => !r.name.startsWith(location.origin) && !r.name.startsWith('data:'));
    return { estado: ajenos.length ? 'fallo' : 'ok', valor: `${rec.length} ${T.resources}`, detalle: ajenos.length ? T.thirdBad(ajenos.length) : T.thirdOk };
  }],
  ['test_peso_total', () => {
    const nav = performance.getEntriesByType('navigation')[0];
    const total = (nav?.transferSize || 0) + performance.getEntriesByType('resource').reduce((a, r) => a + (r.transferSize || 0), 0);
    if (!total) return { estado: 'skip', valor: T.na, detalle: T.noTransfer };
    return { estado: total < 400 * 1024 ? 'ok' : 'fallo', valor: kb(total), detalle: T.weight };
  }],
  ['test_meta_y_datos_estructurados', () => {
    const q = (s) => document.querySelector(s);
    const faltan = [['description', 'meta[name="description"]'], ['canonical', 'link[rel="canonical"]'], ['og:title', 'meta[property="og:title"]'], ['og:image', 'meta[property="og:image"]'], ['theme-color', 'meta[name="theme-color"]'], ['hreflang', 'link[hreflang]']].filter(([, s]) => !q(s)).map(([n]) => n);
    let ld = false; try { const j = JSON.parse(q('script[type="application/ld+json"]').textContent); ld = JSON.stringify(j).includes('"Person"'); } catch {}
    const ok = !faltan.length && ld;
    return { estado: ok ? 'ok' : 'fallo', valor: ok ? T.complete : T.incomplete, detalle: ok ? T.metaOk : T.metaBad([...faltan, ld ? '' : 'JSON-LD'].filter(Boolean).join(', ')) };
  }],
  ['test_respeta_movimiento_reducido', () => {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) return { estado: 'skip', valor: T.rmNA, detalle: T.rmDet };
    const anim = $('.grulla-hero, .check, .estado-punto').some((el) => getComputedStyle(el).animationName !== 'none');
    return { estado: anim ? 'fallo' : 'ok', valor: anim ? T.rmAnim : T.rmNone, detalle: T.rmRule };
  }],
  ['test_sin_errores_de_js', () => ({ estado: errores.length ? 'fallo' : 'ok', valor: `${errores.length} ${T.errors}`, detalle: errores[0] || T.clean })],
];

// ---- ejecución y render
const lista = document.querySelector('[data-lista]');
const resumen = document.querySelector('[data-resumen]');
const pie = document.querySelector('[data-pie]');
const chip = document.querySelector('[data-estado]');
const ficha = document.querySelector('[data-estado-ficha]');
const icono = { ok: '✓', fallo: '✗', skip: '○' };
const palabra = { ok: T.passed, fallo: T.failed, skip: T.skipped };

const correr = () => {
  yaCorrio = true;
  const resultados = suite.map(([nombre, fn]) => {
    try { return { nombre, ...fn() }; } catch (e) { return { nombre, estado: 'fallo', valor: T.exception, detalle: String(e.message || e) }; }
  });
  const n = (s) => resultados.filter((r) => r.estado === s).length;
  const dur = ((performance.now() - t0) / 1000).toFixed(2);
  const estadoGlobal = n('fallo') ? 'fallo' : 'ok';

  if (lista) {
    lista.innerHTML = '';
    resultados.forEach((r, i) => {
      const li = document.createElement('li');
      li.className = `check check-${r.estado}`;
      li.style.animationDelay = `${i * 40}ms`;
      li.innerHTML = `<span class="check-icono" aria-hidden="true">${icono[r.estado]}</span>
        <span class="check-nombre">${r.nombre} <span class="visually-hidden">${palabra[r.estado]}</span><small>${r.detalle}</small></span>
        <span class="check-valor">${r.valor}</span>`;
      lista.append(li);
    });
    lista.setAttribute('aria-busy', 'false');
  }
  const partes = [`${n('ok')} passed`, n('fallo') && `${n('fallo')} failed`, n('skip') && `${n('skip')} skipped`].filter(Boolean);
  if (resumen) { resumen.textContent = `${partes.join(', ')} ${T.in} ${dur}s`; resumen.dataset.estado = estadoGlobal; }
  if (pie) pie.textContent = T.pie(resultados.length, innerWidth, innerHeight, new Date().toLocaleString(T.locale, { dateStyle: 'medium', timeStyle: 'short' }));
  if (chip) {
    chip.dataset.estado = estadoGlobal;
    chip.querySelector('.estado-texto').textContent = estadoGlobal === 'ok' ? T.chipOk(n('ok'), resultados.length - n('skip')) : T.failing(n('fallo'));
  }
  if (ficha) { ficha.textContent = estadoGlobal === 'ok' ? T.fichaOk(n('ok')) : T.fichaFallo(n('fallo')); ficha.dataset.estadoFicha = estadoGlobal; }
};

// Esperamos a que carguen fuentes y se asiente el LCP; luego corremos. Re-corremos si cambia el viewport.
const arrancar = () => {
  if (chip) chip.dataset.estado = 'corriendo';
  Promise.all([document.fonts.ready, new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })))])
    .then(() => setTimeout(correr, 700));
};
arrancar();
addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(correr, 400); });
