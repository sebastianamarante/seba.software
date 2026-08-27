// Idioma: / = español, /en/ = English. Se respeta la elección guardada (toggle ES/EN);
// sin elección previa, un navegador que no está en español va a /en/. Corre en <head>
// (300 bytes, síncrono) para redirigir antes de pintar. Sin JS: hreflang + enlaces.
(function () {
  try {
    var pref = localStorage.getItem('idioma');
    var enEN = location.pathname.indexOf('/en/') === 0;
    var nav = (navigator.language || '').slice(0, 2).toLowerCase();
    var destino = pref || (nav === 'es' ? 'es' : 'en');
    if (navigator.webdriver && !pref) return; // pruebas automatizadas: sin redirección
    if (destino === 'en' && !enEN) location.replace('/en/' + location.hash);
    else if (destino === 'es' && enEN) location.replace('/' + location.hash);
  } catch (e) {}
})();
