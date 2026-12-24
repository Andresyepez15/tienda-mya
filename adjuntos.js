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
  function nuevo(etiqueta, texto, clase) { var e = document.createElement(etiqueta); if (texto) e.textContent = texto; if (clase) e.className = clase; return e; }
  function pintar() {
    lista.textContent = '';
    archivos.forEach(function (a, n) {
      var li = nuevo('li'), quitar = nuevo('button', 'Quitar');
      quitar.type = 'button';
      quitar.setAttribute('aria-label', 'Quitar ' + a.name);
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
    var titulo = nuevo('p'), fuerte = nuevo('strong', 'Falta adjuntar sus archivos. ');
    titulo.append(fuerte, (porCorreo ? 'En el correo que se abrió use «Adjuntar» y elija: ' : 'En el chat que se abrió toque el clip y elija: ') +
      archivos.map(function (a) { return a.name; }).join(', ') + '.');
    paso.appendChild(titulo);
    var total = archivos.reduce(function (s, a) { return s + a.size; }, 0);
    if (porCorreo && total > 20 * 1048576) paso.appendChild(nuevo('p', 'Sus archivos pesan ' + peso(total) + ' y el correo puede rechazarlos: es mejor enviarlos por WhatsApp.'));
    // en celular se pueden compartir ya elegidos; el destinatario lo escoge la persona
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: archivos })) {
      paso.appendChild(nuevo('p', 'O compártalos desde aquí y elija ' + (porCorreo ? 'su correo, escribiendo ' + CORREO : 'WhatsApp y el chat de M&A (301 870 4924)') + '.'));
      var b = nuevo('button', 'Compartir archivos', 'bt wa');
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
