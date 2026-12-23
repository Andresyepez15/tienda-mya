/* Ventana de compra: al elegir otra opción (circuitos, color, medida…) la opción tocada se queda en el mismo sitio,
   aunque la ventana se vuelva a dibujar. */
(function () {
  'use strict';
  let antes = null;
  const opcion = (vc, grupo, id) => {
    const g = vc.querySelectorAll('.vc__op')[grupo];
    return g && [...g.querySelectorAll('[data-vc-ver]')].find((b) => b.dataset.vcVer === id);
  };
  // fase de captura: se toma la posición antes de que la página redibuje
  document.addEventListener('click', (e) => {
    antes = null;
    const b = e.target.closest && e.target.closest('#vc [data-vc-ver]');
    if (!b) return;
    const vc = b.closest('#vc'), caja = vc.querySelector('.vc__scroll'), datos = vc.querySelector('#vc-datos');
    if (!caja) return;
    antes = {
      vc, id: b.dataset.vcVer, grupo: [...vc.querySelectorAll('.vc__op')].indexOf(b.closest('.vc__op')),
      arriba: caja.scrollTop, y: b.getBoundingClientRect().top, datos: datos ? datos.offsetHeight : 0
    };
  }, true);
  // después del redibujo, antes de que se pinte en pantalla
  document.addEventListener('click', () => {
    if (!antes) return;
    const { vc, id, grupo, arriba, y, datos } = antes;
    antes = null;
    const caja = vc.querySelector('.vc__scroll');
    if (!caja) return;
    vc.querySelectorAll('.vc__op img').forEach((i) => { i.loading = 'eager'; i.decoding = 'sync'; });
    const d = vc.querySelector('#vc-datos');
    if (d && datos) d.style.minHeight = datos + 'px';   // los datos de la ficha llegan un instante después
    caja.scrollTop = arriba;
    const b = opcion(vc, grupo, id);
    if (!b) return;
    const falta = () => b.getBoundingClientRect().top - y;
    caja.scrollTop += falta();
    // si el texto nuevo es más corto y ya no hay hacia dónde bajar, se deja espacio al final para no mover la opción
    if (falta() > 0.5) {
      const relleno = document.createElement('div');
      let alto = Math.ceil(falta()) + caja.clientHeight;
      relleno.style.cssText = 'flex:none;order:9;height:' + alto + 'px';
      caja.appendChild(relleno);
      caja.scrollTop += falta();
      // se recorta lo que sobra por debajo
      alto -= Math.max(0, caja.scrollHeight - caja.clientHeight - Math.ceil(caja.scrollTop));
      relleno.style.height = Math.max(0, alto) + 'px';
    }
    b.focus({ preventScroll: true });
  });
})();
