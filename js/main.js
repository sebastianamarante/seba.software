// seba.software — mejoras progresivas mínimas. Sin esto, la página funciona igual.

// 1) Navegación: marca la sección visible con aria-current (WAI-ARIA, sin estados en clases).
const enlaces = [...document.querySelectorAll('.nav a[href^="#"]')];
const secciones = enlaces
  .map((a) => document.getElementById(a.getAttribute('href').slice(1)))
  .filter(Boolean);

if ('IntersectionObserver' in window && secciones.length) {
  const marcar = (id) => {
    for (const a of enlaces) {
      if (a.getAttribute('href') === `#${id}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  };
  const visibles = new Map();
  const io = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) visibles.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0);
      let mejor = null, ratio = 0;
      for (const [id, r] of visibles) if (r > ratio) { ratio = r; mejor = id; }
      if (mejor) marcar(mejor);
      else enlaces.forEach((a) => a.removeAttribute('aria-current'));
    },
    { rootMargin: '-35% 0px -45% 0px', threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] },
  );
  secciones.forEach((s) => io.observe(s));
}

// 2) Toggle de idioma: guarda la elección antes de navegar (js/lang.js la respeta después).
for (const a of document.querySelectorAll('[data-idioma]')) {
  a.addEventListener('click', () => {
    try { localStorage.setItem('idioma', a.dataset.idioma); } catch {}
  });
}

// 3) Etiqueta del navegador en el encabezado del reporte (informativo, sin fingerprinting).
const nav = document.querySelector('[data-navegador]');
if (nav) {
  const marcas = navigator.userAgentData?.brands
    ?.map((b) => b.brand)
    .filter((b) => !/Not.?A.?Brand/i.test(b) && !/Chromium/i.test(b));
  let nombre = marcas?.[0];
  if (!nombre) {
    const ua = navigator.userAgent;
    nombre = /Firefox\//.test(ua) ? 'Firefox'
      : /Edg\//.test(ua) ? 'Edge'
      : /Chrome\//.test(ua) ? 'Chrome'
      : /Safari\//.test(ua) ? 'Safari'
      : 'browser';
  }
  nav.textContent = nombre.toLowerCase();
}
