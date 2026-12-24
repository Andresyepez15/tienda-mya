// Al salir del Centro legal (flecha atrás o «Volver a la tienda») la tienda abre arriba, en Inicio.
(function () {
  var MARCA = 'M&A-de-legal';
  if (/legal(\.html)?$/.test(location.pathname)) {
    var anotar = function () { try { sessionStorage.setItem(MARCA, '1'); } catch (e) {} };
    addEventListener('pageshow', anotar);
    anotar();
    // los saltos del índice no llenan el historial: con un solo «atrás» se sale del Centro legal
    addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented || a.getAttribute('href').length < 2) return;
      e.preventDefault();
      location.replace(a.getAttribute('href'));
    });
    return;
  }
  addEventListener('pageshow', function (e) {
    var viene = null;
    try { viene = sessionStorage.getItem(MARCA); sessionStorage.removeItem(MARCA); } catch (x) {}
    if (!viene) return;
    // si el navegador guardó la página como estaba (bajada al final), se carga limpia desde Inicio
    if (e.persisted || location.search || location.hash) location.replace(location.pathname);
    else scrollTo(0, 0);
  });
})();
