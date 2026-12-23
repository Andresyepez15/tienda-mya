/* Estilo «A · Técnico»: botones de esquinas rectas, icono a la derecha e iconos de Tabler (licencia MIT).
   Para volver al estilo anterior basta con quitar la línea que carga este archivo (y su paso en .github/apodos.cjs). */
(function () {
  'use strict';
  const T = 'https://cdn.jsdelivr.net/npm/@tabler/icons@3.34.0/icons/outline/';
  const css = document.createElement('style');
  css.textContent = `
/* sin los recuadros de datos bajo el precio (siguen completos en Especificaciones) */
#pdp dl.keys, .pinfo dl.keys { display: none !important; }
/* tarjetas de producto sin línea alrededor */
.card { box-shadow: none !important; }
.card:hover { box-shadow: var(--shadow) !important; }
.card__pic, .results.list .card__pic { border: 0 !important; }
/* proveedores sin flechas, como el carrusel de categorías: avanza solo y en celular se desliza */
#marcas .logos__nav { display: none !important; }
/* sin los botones bajo el precio (el PDF sigue en Documentos) ni el fondo del precio */
#pdp .pdocs { display: none !important; }
.pprice { background: none !important; padding: 0 !important; }
.btn, .btn--sm, .add, .vc__add, .iconbtn, .iconbtn.logos__arrow, .cart-btn__ic, .cart-btn__count, .add__n, .chip,
.search, .search__cam, .promo .go, .toolbar select, .toolbar .btn, .viewsw button, .pager button, .fopt, .price-in input, .drawer__foot input,
.vc__qty input, .vc__color, .vc__data, .mega__cats button, .toast button, .skip, .vc__op [data-vc-ver], .pvar button, .qty, .qty button, .qty input { border-radius: 2px !important; }
.btn--orange, .btn--orange:hover { box-shadow: none; transform: none; }
.btn--line, .vc__add.btn--line { box-shadow: inset 0 0 0 1.5px var(--navy); }
.btn:not(.ocultar-col) > svg:first-child, .btn > .add__g:first-child { order: 1; margin: 0 0 0 10px; }
.add { border: 1px solid var(--line-2); width: 46px; height: 38px; }
.add:hover, .add.done { border-color: #0b1220; }
.add__g { -webkit-mask-image: url(${T}shopping-cart-plus.svg); mask-image: url(${T}shopping-cart-plus.svg); }
.add .add__g, .btn .add__g { width: 22px; height: 22px; }
.vc__add { display: flex !important; align-items: center; justify-content: space-between; padding-inline: 18px !important; }
.vc__add::after { content: ""; width: 22px; height: 22px; flex: none; background: currentColor; -webkit-mask: url(${T}shopping-cart-plus.svg) center / contain no-repeat; mask: url(${T}shopping-cart-plus.svg) center / contain no-repeat; }
.cart-btn__ic { background: #fff; }
.promo .go { border: 1.5px solid currentColor; }
`;
  document.head.appendChild(css);

  // iconos: se cambian uno a uno; si alguno no carga, queda el que ya estaba
  const iconos = {
    search: 'search', camera: 'camera', list: 'list', grid: 'layout-grid', menu: 'menu-2', cart: 'shopping-cart', clip: 'clipboard-list',
    addcart: 'shopping-cart-plus', plus: 'plus', star: 'star', check: 'check', x: 'x', arrow: 'arrow-right', pin: 'map-pin', clock: 'clock',
    phone: 'phone', mail: 'mail', tag: 'tag', chat: 'message', shield: 'shield-check', doc: 'file-text', down: 'download', zoom: 'zoom-in',
    box: 'package', filter: 'filter'
  };
  Object.keys(iconos).forEach((id) => {
    const s = document.getElementById('i-' + id);
    if (!s) return;
    fetch(T + iconos[id] + '.svg').then((r) => (r.ok ? r.text() : Promise.reject())).then((t) => {
      const svg = new DOMParser().parseFromString(t, 'image/svg+xml').documentElement;
      if (svg.nodeName === 'svg' && svg.children.length) s.replaceChildren(...[...svg.children].map((n) => document.importNode(n, true)));
    }).catch(() => {});
  });
})();
