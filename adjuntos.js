// Adjuntos de la PQR (fotos, videos y documentos).
// La página no sube ni guarda nada: los archivos salen desde el WhatsApp o el correo del cliente.
(function () {
  var f = document.getElementById('f-pqr'), caja = document.getElementById('radicado');
  if (!f || !caja || !f.detalle) return;
  var CORREO = 'electricoseingenierias@hotmail.com', archivos = [], original = null;

  var css = document.createElement('style');
  css.textContent = [
    '.adj{margin-top:12px;font-size:13px}',
    '.adj__t{display:block;font-weight:600;margin-bottom:6px}.adj__t small{font-size:12px;font-weight:400;color:var(--muted)}',
    '.adj__b{display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:10px;border:1px dashed #8b96ac;border-radius:2px;background:#fff;color:var(--navy);font-weight:600;font-size:14px;cursor:pointer;position:relative}',
    '.adj__b:hover{border-color:var(--navy)}.adj__b:focus-within{outline:3px solid var(--orange);outline-offset:2px}',
    '.adj__b input{position:absolute;width:1px;height:1px;opacity:0;margin:0;padding:0}',
    '.adj__b svg{width:18px;height:18px;flex:none}',
    '.adj ul.adj__l{list-style:none;margin:8px 0 0;padding:0}',
    '.adj ul.adj__l li{display:flex;align-items:center;gap:10px;margin:0 0 6px;padding:4px 4px 4px 10px;background:#fff;border:1px solid var(--line);border-radius:2px}',
    '.adj__l span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.adj__l i{font-style:normal;color:var(--muted);white-space:nowrap}',
    '.adj__l button{border:0;background:none;color:var(--navy);font:600 13px inherit;text-decoration:underline;min-height:40px;padding:0 8px;cursor:pointer}',
    '.adj__n{margin:6px 0 0;color:var(--muted);font-size:12.5px}',
    '.adj__paso{margin:10px 0;padding-top:10px;border-top:1px solid #bfe3cc;overflow-wrap:anywhere}',
    '.adj__paso p{margin:0 0 8px}'
  ].join('');
  document.head.appendChild(css);

  var zona = document.createElement('div');
  zona.className = 'adj';
  zona.innerHTML = '<span class="adj__t">Fotos, videos o documentos <small>(opcional)</small></span>' +
    '<label class="adj__b"><input type="file" multiple accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.txt">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.5l-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l9.2-9.2a3.7 3.7 0 0 1 5.2 5.2l-9.2 9.2a1.8 1.8 0 0 1-2.6-2.6l8.5-8.5"/></svg>' +
    'Adjuntar archivos</label>' +
    '<ul class="adj__l"></ul>' +
    '<p class="adj__n">Los archivos se envían desde su WhatsApp o su correo; esta página no los sube ni los guarda.</p>';
  f.detalle.closest('label').after(zona);
  var entrada = zona.querySelector('input'), lista = zona.querySelector('ul');

  function peso(b) { return b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1).replace('.', ',') + ' MB'; }
  // en otro idioma los textos vienen de idiomas/legal-xx.js; lo que se envía a la tienda sigue en español
  function tx(s) { return window.txLegal ? window.txLegal(s) : s; }
  function nuevo(etiqueta, texto, clase) { var e = document.createElement(etiqueta); if (texto) e.textContent = texto; if (clase) e.className = clase; return e; }
  function pintar() {
    lista.textContent = '';
    archivos.forEach(function (a, n) {
      var li = nuevo('li'), quitar = nuevo('button', tx('Quitar'));
      quitar.type = 'button';
      quitar.setAttribute('aria-label', tx('Quitar') + ' ' + a.name);
      quitar.addEventListener('click', function () { archivos.splice(n, 1); pintar(); });
      li.append(nuevo('span', a.name), nuevo('i', peso(a.size)), quitar);
      lista.appendChild(li);
    });
  }
  // se puede elegir varias veces: cada vez se suman
  entrada.addEventListener('change', function () {
    Array.from(entrada.files).forEach(function (a) {
      if (!archivos.some(function (x) { return x.name === a.name && x.size === a.size; })) archivos.push(a);
    });
    entrada.value = '';
    pintar();
  });

  // lo que se muestra después de radicar
  function siguientePaso(porCorreo) {
    var paso = caja.querySelector('.adj__paso');
    if (paso) paso.remove();
    if (!archivos.length) return;
    paso = nuevo('div', '', 'adj__paso');
    var titulo = nuevo('p'), fuerte = nuevo('strong', tx('Falta adjuntar sus archivos.') + ' ');
    titulo.append(fuerte, tx(porCorreo ? 'En el correo que se abrió use «Adjuntar» y elija:' : 'En el chat que se abrió toque el clip y elija:') + ' ' +
      archivos.map(function (a) { return a.name; }).join(', ') + '.');
    paso.appendChild(titulo);
    var total = archivos.reduce(function (s, a) { return s + a.size; }, 0);
    if (porCorreo && total > 20 * 1048576) paso.appendChild(nuevo('p', tx('Sus archivos pesan {p} y el correo puede rechazarlos: es mejor enviarlos por WhatsApp.').replace('{p}', peso(total))));
    // en celular se pueden compartir ya elegidos; el destinatario lo escoge la persona
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: archivos })) {
      paso.appendChild(nuevo('p', porCorreo ? tx('O compártalos desde aquí y elija su correo, escribiendo a {c}.').replace('{c}', CORREO) : tx('O compártalos desde aquí y elija WhatsApp y el chat de M&A (301 870 4924).')));
      var b = nuevo('button', tx('Compartir archivos'), 'bt wa');
      b.type = 'button';
      b.addEventListener('click', function () {
        navigator.share({ files: archivos, text: 'Archivos de la PQR ' + document.getElementById('r-num').textContent }).catch(function () {});
      });
      paso.appendChild(b);
    }
    caja.insertBefore(paso, caja.querySelector('.acts'));
    paso.scrollIntoView({ block: 'nearest' });
  }

  // antes de armar el mensaje se anotan los nombres de los archivos, y después se deja el texto como estaba
  document.addEventListener('submit', function (e) {
    if (e.target !== f) return;
    original = null;
    if (!archivos.length) return;
    original = f.detalle.value;
    f.detalle.value = original + '\nArchivos que adjunto (' + archivos.length + '): ' + archivos.map(function (a) { return a.name; }).join(', ');
  }, true);
  document.addEventListener('submit', function (e) {
    if (e.target !== f) return;
    if (original !== null) f.detalle.value = original;
    siguientePaso(!!e.submitter && e.submitter.value === 'correo');
  });
})();

// Casilla «Producto» de la PQR: al escribir salen los productos de la tienda con su foto, como en la barra de búsqueda.
(function () {
  var f = document.getElementById('f-pqr');
  if (!f || !f.producto) return;
  var entrada = f.producto, etiqueta = entrada.closest('label');
  if (!etiqueta) return;

  var css = document.createElement('style');
  css.textContent = [
    '.prod{position:relative;min-width:0}',
    '.prod__l{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:40;background:#fff;border:1px solid var(--line);border-radius:14px;box-shadow:0 14px 34px rgba(16,24,48,.18);padding:8px;max-height:min(360px,46vh);overflow-y:auto;overscroll-behavior:contain;font-size:14px}',
    '.prod__o{display:grid;grid-template-columns:48px minmax(0,1fr) auto;gap:10px;align-items:center;padding:6px 8px;border-radius:10px;cursor:pointer}',
    '.prod__o:hover,.prod__o[aria-selected="true"]{background:var(--bg)}',
    '.prod__o img,.prod__o svg{width:48px;height:48px;border-radius:8px;border:1px solid var(--line);background:#fff;object-fit:contain;color:var(--muted)}',
    '.prod__o svg{padding:11px}',
    '.prod__n{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-weight:600;line-height:1.3}',
    '.prod__m{display:block;font-size:12px;color:var(--muted)}',
    '.prod__p{font-weight:600;white-space:nowrap}',
    '.prod__v{padding:10px;text-align:center;color:var(--muted)}'
  ].join('');
  document.head.appendChild(css);

  // la lista va por fuera de la etiqueta y flota: la casilla queda igual de grande y en su sitio
  var caja = document.createElement('div');
  caja.className = 'prod';
  etiqueta.before(caja);
  caja.appendChild(etiqueta);
  var lista = document.createElement('div');
  lista.className = 'prod__l';
  lista.id = 'prod-lista';
  lista.setAttribute('role', 'listbox');
  lista.setAttribute('aria-label', 'Productos');
  lista.hidden = true;
  caja.appendChild(lista);
  entrada.setAttribute('autocomplete', 'off');
  entrada.setAttribute('role', 'combobox');
  entrada.setAttribute('aria-autocomplete', 'list');
  entrada.setAttribute('aria-controls', lista.id);
  entrada.setAttribute('aria-expanded', 'false');

  var productos = null, cargando = null, marcado = -1, espera;
  var sinTildes = function (s) { return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };
  function guion(src) {
    return new Promise(function (bien, mal) {
      var s = document.createElement('script');
      s.src = src; s.onload = bien; s.onerror = function () { s.remove(); mal(); };
      document.head.appendChild(s);
    });
  }
  // el catálogo solo se descarga cuando alguien va a escribir un producto
  function cargar() {
    if (!cargando) {
      cargando = fetch('version.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return { v: 1 }; })
        .then(function (j) { return Promise.all([guion('data.js?v=' + j.v), guion('sinonimos.js?v=6').catch(function () {})]); })
        .then(function () {
          productos = (window.CATALOGO || []).filter(function (i) { return i && i.p > 0; });
          productos.forEach(function (i) { i._s = sinTildes([i.n, i.b, i.id, i.sc, i.c].join(' ')); i._n = sinTildes(i.n); });
        }).catch(function () { cargando = null; });
    }
    return cargando;
  }

  // mismas reglas de la barra de búsqueda (nombres populares y errores de escritura, de sinonimos.js)
  var traducidos = false;
  function traducirNombres() {
    var L = String(document.documentElement.lang || 'es').slice(0, 2), G = window.IDIOMA_NOMBRES;
    if (traducidos || L === 'es' || !G || !window.MotorNombres) return;
    var nombre = window.MotorNombres(L, G, Array.from(new Set(productos.map(function (i) { return i.b; }).filter(Boolean))));
    productos.forEach(function (i) { i._v = nombre(i.n); i._s += ' ' + sinTildes(i._v); });
    traducidos = true;
  }

  function buscar(q) {
    var palabras = sinTildes(q).split(/\s+/).filter(Boolean);
    if (!palabras.length) return [];
    var apodos = window.apodos ? window.apodos.plan(q) : null, hallados = [];
    traducirNombres();
    productos.forEach(function (i) {
      var s = 0;
      for (var k = 0; k < palabras.length; k++) {
        var t = palabras[k];
        if (i._s.indexOf(t) < 0) { s = -1; break; }
        s += i._n.indexOf(t) === 0 ? 3 : i._n.indexOf(' ' + t) >= 0 ? 2 : 1;
      }
      if (apodos && apodos.va(i) && apodos.resto.every(function (t) { return i._s.indexOf(t) >= 0; })) s = Math.max(s, apodos.puntos ? apodos.puntos(i) : 2 * apodos.frases + apodos.resto.length);
      if (s >= 0) hallados.push([i, s + (i.f && !/^(ref|generico)-/.test(i.f) ? 0.5 : 0)]);
    });
    return hallados.sort(function (a, b) { return b[1] - a[1] || a[0].p - b[0].p; }).slice(0, 8).map(function (x) { return x[0]; });
  }

  function cerrar() {
    lista.hidden = true; marcado = -1;
    entrada.setAttribute('aria-expanded', 'false');
    entrada.removeAttribute('aria-activedescendant');
  }
  function abrir() { lista.hidden = false; entrada.setAttribute('aria-expanded', 'true'); }
  function aviso(texto) {
    lista.textContent = '';
    var p = document.createElement('div');
    p.className = 'prod__v'; p.textContent = texto;
    lista.appendChild(p); abrir();
  }
  function elegir(i) {
    entrada.value = i.n + ' (Ref. ' + i.id + ')';
    cerrar();
  }
  var actuales = [];
  function pintar() {
    var q = entrada.value.trim();
    if (q.length < 2) return cerrar();
    if (!productos) { aviso('Cargando productos…'); cargar().then(function () { if (productos && document.activeElement === entrada) pintar(); else cerrar(); }); return; }
    actuales = buscar(q); marcado = -1;
    entrada.removeAttribute('aria-activedescendant');
    if (!actuales.length) return aviso(window.txLegal ? window.txLegal('Sin coincidencias; puede escribir el nombre del producto tal como lo conoce.') : 'Sin coincidencias; puede escribir el nombre del producto tal como lo conoce.');
    lista.textContent = '';
    actuales.forEach(function (i, n) {
      var o = document.createElement('div');
      o.className = 'prod__o'; o.id = 'prod-' + n; o.setAttribute('role', 'option'); o.setAttribute('aria-selected', 'false');
      var foto;
      if (i.f) { foto = document.createElement('img'); foto.src = 'assets/p/' + i.f + '-600.webp'; foto.alt = ''; foto.loading = 'lazy'; foto.decoding = 'async'; }
      else { o.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/></svg>'; }
      if (foto) o.appendChild(foto);
      var medio = document.createElement('span'), nombre = document.createElement('span'), marca = document.createElement('span'), precio = document.createElement('span');
      medio.style.minWidth = '0';
      nombre.className = 'prod__n'; nombre.textContent = i._v || i.n;
      marca.className = 'prod__m'; marca.textContent = i.b || i.sc || '';
      precio.className = 'prod__p'; precio.textContent = '$ ' + Math.round(i.p).toLocaleString('es-CO');
      medio.append(nombre, marca);
      o.append(medio, precio);
      o.addEventListener('click', function () { elegir(i); });
      lista.appendChild(o);
    });
    lista.scrollTop = 0;
    abrir();
  }

  entrada.addEventListener('focus', function () {
    cargar();
    // en celular la casilla sube para que la lista no quede detrás del teclado
    if (matchMedia('(pointer: coarse)').matches) setTimeout(function () { caja.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 250);
  });
  entrada.addEventListener('input', function () { clearTimeout(espera); espera = setTimeout(pintar, 120); });
  entrada.addEventListener('keydown', function (e) {
    if (lista.hidden) return;
    var opciones = lista.querySelectorAll('.prod__o');
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && opciones.length) {
      e.preventDefault();
      marcado = (marcado + (e.key === 'ArrowDown' ? 1 : marcado < 0 ? 0 : -1) + opciones.length) % opciones.length;
      opciones.forEach(function (o, n) { o.setAttribute('aria-selected', String(n === marcado)); });
      entrada.setAttribute('aria-activedescendant', opciones[marcado].id);
      opciones[marcado].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && marcado >= 0) { e.preventDefault(); elegir(actuales[marcado]); }
    else if (e.key === 'Escape') { e.preventDefault(); cerrar(); }
  });
  // tocar la lista no debe quitarle el cursor a la casilla
  lista.addEventListener('mousedown', function (e) { e.preventDefault(); });
  entrada.addEventListener('blur', function () { clearTimeout(espera); cerrar(); });
})();
