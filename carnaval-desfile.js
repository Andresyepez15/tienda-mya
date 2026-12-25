/* Desfile del Carnaval de Barranquilla de M&A: mulas con artistas y publicidad de las marcas, y carrozas,
   rodando sobre el piso de lado a lado. Donde tocan el cuerpo de quien baila se vuelven invisibles y
   reaparecen al salir. Lo carga carnaval.js (que decide las fechas).
   Se anima aunque el sistema pida menos movimiento. */
(function () {
  var D = {"gente":[364,364,364],"desfile":[{"img":"mula-mya","w":673,"h":240,"alto":52.5,"tx":179,"gente":0,"debajo":[[42.6,210.8,24.2],[256.8,210.8,24.7],[529,211,25],[589,211,25]]},{"img":"carroza-reina","w":376,"h":314,"alto":68.25,"debajo":[[72,295,19],[102,295,19],[233,295,19],[301,295,19]]},{"img":"mula-lumek","w":653,"h":240,"alto":52.5,"tx":179,"gente":1,"debajo":[[42.6,210.8,24.2],[256.8,210.8,24.7],[529,211,25],[589,211,25]]},{"img":"carroza-tambor","w":402,"h":312,"alto":68.25,"debajo":[[78,293,19],[142,293,19],[249,293,19],[322,293,19]]},{"img":"mula-procables","w":653,"h":240,"alto":52.5,"tx":179,"gente":2,"debajo":[[42.6,210.8,24.2],[256.8,210.8,24.7],[529,211,25],[589,211,25]]},{"img":"carroza-fauna","w":367,"h":314,"alto":68.25,"debajo":[[62,295,19],[99,295,19],[228,295,19],[294,295,19]]},{"img":"mula-vatio","w":653,"h":240,"alto":52.5,"tx":179,"gente":0,"debajo":[[42.6,210.8,24.2],[256.8,210.8,24.7],[529,211,25],[589,211,25]]},{"img":"carroza-marimonda","w":372,"h":312,"alto":68.25,"debajo":[[72,293,19],[124,293,19],[231,293,19],[298,293,19]]},{"img":"mula-lexmana","w":653,"h":240,"alto":52.5,"tx":179,"gente":1,"debajo":[[42.6,210.8,24.2],[256.8,210.8,24.7],[529,211,25],[589,211,25]]},{"img":"carroza-congo","w":283,"h":314,"alto":68.25,"debajo":[[52,295,19],[94,295,19],[175,295,19],[226,295,19]]},{"img":"mula-centelsa","w":653,"h":240,"alto":52.5,"tx":179,"gente":2,"debajo":[[42.6,210.8,24.2],[256.8,210.8,24.7],[529,211,25],[589,211,25]]}]};
  var V = '?v=3', COL = ['#e5322d', '#ffc816', '#1fa24a', '#1e7fd6', '#f7941d', '#8e3fbf'];
  var URBASE = 'assets/carnaval-';

  var rueda = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 40 40"><circle r="19.5" fill="#101114"/><circle r="14" fill="none" stroke="#2b2d33" stroke-width="2"/><circle r="10.5" fill="#c9ced6"/><circle r="8.5" fill="#6d737d"/>' +
    '<path d="M0-10V10M-8.7-5L8.7 5M-8.7 5L8.7-5" stroke="#eef1f5" stroke-width="2.6"/><circle r="3.4" fill="#eef1f5"/><circle r="1.3" fill="#3a3f47"/></svg>') + '")';

  var css = document.createElement('style');
  css.textContent =
    '.crn-via{position:fixed;left:0;right:0;bottom:14px;height:84px;z-index:29;pointer-events:none;transition:transform .45s,opacity .45s,visibility 0s}' +
    '.crn-fila{position:absolute;left:0;bottom:0;height:100%;display:flex;align-items:flex-end;width:max-content;will-change:transform;animation:crn-avanza 90s linear infinite!important}' +
    '.crn-carro{position:relative;flex:0 0 auto}.crn-carro img{position:absolute;display:block;max-width:none}' +
    '.crn-caja{position:absolute;left:0;bottom:2px;width:100%;height:100%}' +
    '.crn-caja>img:not(.crn-gente){filter:drop-shadow(0 0 1.5px rgba(255,255,255,.95)) drop-shadow(0 2px 3px rgba(20,12,4,.35))}' +
    '.crn-sombra{position:absolute;left:2%;right:2%;bottom:-3px;height:7px;border-radius:50%;background:radial-gradient(closest-side,rgba(30,18,4,.55),rgba(30,18,4,0))}' +
    '.crn-gente{animation:crn-canta 1.2s ease-in-out infinite alternate!important}' +
    '.crn-rueda{position:absolute;display:block;background:' + rueda + ' center/100% 100%;animation:crn-girar 1.3s linear infinite!important;animation-direction:reverse!important}' +
    '.crn-papel{position:absolute;width:3px;height:2px;opacity:0;animation:crn-vuela 3.2s linear infinite!important}' +
    '@keyframes crn-avanza{to{transform:translateX(calc(-1 * var(--vuelta)))}}' +
    '@keyframes crn-canta{from{transform:translateX(-1px)}to{transform:translateX(1px)}}' +   // los artistas se mecen, sin saltar
    '@keyframes crn-girar{to{transform:rotate(360deg)}}' +
    '@keyframes crn-vuela{0%{opacity:0;transform:translate(0,0) rotate(0)}15%{opacity:1}100%{opacity:0;transform:translate(18px,24px) rotate(320deg)}}' +
    '@media (max-width:767px){.crn-via{bottom:9px;height:54px}.crn-rueda,.crn-gente{animation:none!important}}' +
    '@media (max-height:460px),print{.crn-via{display:none}}';
  document.head.appendChild(css);

  // ---------- los vehículos ----------
  var vel = 28;   // píxeles por segundo
  function img(padre, src, clase, x, y, w, h) {
    var e = document.createElement('img'); e.alt = ''; e.decoding = 'async'; e.src = URBASE + src + '.webp' + V; if (clase) e.className = clase;
    e.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px'; padre.appendChild(e); return e;
  }
  function ponerRueda(padre, x, y, radio) {
    var e = document.createElement('i'); e.className = 'crn-rueda';
    e.style.cssText = 'left:' + (x - radio) + 'px;top:' + (y - radio) + 'px;width:' + 2 * radio + 'px;height:' + 2 * radio + 'px;animation-duration:' + (6.283 * radio / vel).toFixed(2) + 's!important';
    padre.appendChild(e);
  }
  function vehiculo(v, alto) {
    var k = alto / v.h, ancho = v.w * k;
    var e = document.createElement('div'); e.className = 'crn-carro'; e.style.width = ancho + 'px'; e.style.height = alto + 'px';
    var s = document.createElement('i'); s.className = 'crn-sombra'; e.appendChild(s);
    var caja = document.createElement('div'); caja.className = 'crn-caja';
    if (v.gente !== undefined) {   // los artistas van detrás de la valla, cantando
      var g = D.gente[v.gente], gh = 104 * k, gw = g * gh / 104, hueco = 372 * k;
      if (gw > hueco) { gh *= hueco / gw; gw = hueco; }
      img(caja, 'artistas-' + v.gente, 'crn-gente', (v.tx + 46) * k + (hueco - gw) / 2, 116 * k - gh, gw, gh);
    }
    (v.debajo || []).forEach(function (q) { ponerRueda(caja, q[0] * k, q[1] * k, q[2] * k); });
    img(caja, v.img, '', 0, 0, ancho, alto);
    for (var i = 0; i < (innerWidth < 768 ? 0 : 3); i++) {
      var p = document.createElement('i'); p.className = 'crn-papel';
      p.style.cssText = 'left:' + (22 + i * 24) + '%;top:' + (i % 2) * 8 + '%;background:' + COL[(i + v.w) % 6] + ';animation-delay:' + (-i * 1.05) + 's!important';
      caja.appendChild(p);
    }
    e.appendChild(caja);
    return e;
  }

  var via = document.createElement('div'), anchoAntes = 0;
  via.className = 'crn-via'; via.setAttribute('aria-hidden', 'true'); via.setAttribute('translate', 'no'); document.body.appendChild(via);

  function montar() {
    if (Math.abs(innerWidth - anchoAntes) < 40) return;
    anchoAntes = innerWidth;
    var movil = innerWidth < 768, escala = movil ? 0.651 : 1, hueco = movil ? 48 : 96;
    vel = movil ? 18 : 28;
    via.innerHTML = '';
    var fila = document.createElement('div'); fila.className = 'crn-fila'; via.appendChild(fila);
    var vuelta = 0, lista = [];
    D.desfile.forEach(function (v) { var e = vehiculo(v, movil ? Math.round(v.alto * escala) : Math.round(v.alto) * .96); e.style.marginRight = hueco + 'px'; fila.appendChild(e); lista.push(e); vuelta += parseFloat(e.style.width) + hueco; });
    var libre = via.clientWidth || innerWidth, copias = Math.ceil(libre / vuelta) + 1;
    for (var c = 1; c < copias; c++) lista.forEach(function (e) { fila.appendChild(e.cloneNode(true)); });
    var seg = vuelta / vel;
    fila.style.setProperty('--vuelta', vuelta + 'px');
    fila.style.setProperty('animation-duration', seg + 's', 'important');
    // arranca con la mula de M&A ya a la vista
    fila.style.setProperty('animation-delay', -(vuelta - libre * .25) / vuelta * seg + 's', 'important');
  }

  // ---------- invisibles donde tocan el cuerpo de quien baila ----------
  // Del dibujo de cada cuadro del baile se saca el contorno de la persona; el desfile se desvanece siguiendo
  // ese contorno, franja por franja, y reaparece al salir.
  var cuerpos = [], FRANJA = 6, antes = '';
  function prepararCuerpo(el) {
    var url = (el.style.backgroundImage.match(/url\(["']?(.*?)["']?\)/) || [])[1];
    if (!url) return;
    var dibujo = new Image();
    dibujo.onload = function () {
      var t = el.style.backgroundSize.split(' '), cols = Math.round(parseFloat(t[0]) / 100), filas = Math.round(parseFloat(t[1]) / 100);
      var fw = dibujo.naturalWidth / cols, fh = dibujo.naturalHeight / filas;
      var lienzo = document.createElement('canvas'); lienzo.width = Math.round(fw); lienzo.height = Math.round(fh);
      cuerpos.push({ el: el, dibujo: dibujo, cols: cols, filas: filas, fw: fw, fh: fh, lienzo: lienzo, ctx: lienzo.getContext('2d', { willReadFrequently: true }), perfiles: {} });
    };
    dibujo.src = url;
  }
  // por cada franja del cuadro, desde dónde hasta dónde hay cuerpo (en fracciones del cuadro)
  function perfil(c, n) {
    if (c.perfiles[n]) return c.perfiles[n];
    var w = c.lienzo.width, h = c.lienzo.height, puntos = [];
    c.ctx.clearRect(0, 0, w, h);
    c.ctx.drawImage(c.dibujo, (n % c.cols) * c.fw, Math.floor(n / c.cols) * c.fh, c.fw, c.fh, 0, 0, w, h);
    var d = c.ctx.getImageData(0, 0, w, h).data;
    for (var y = 0; y < h; y += 4) {
      var a = -1, z = -1;
      for (var x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 90) { if (a < 0) a = x; z = x; }
      if (a >= 0) puntos.push([y / h, a / w, (z + 2) / w]);
    }
    return (c.perfiles[n] = puntos);
  }
  function cuadroDe(c) {
    var p = c.el.style.backgroundPosition.split(' ');
    return Math.round((parseFloat(p[1]) || 0) / 100 * Math.max(1, c.filas - 1)) * c.cols + Math.round((parseFloat(p[0]) || 0) / 100 * (c.cols - 1));
  }
  var fijo = '', preparado = false;
  function huecoFijo() {
    var vx = via.offsetLeft, suave = 8, tramos = [];
    [].forEach.call(document.querySelectorAll('.crn-mari,.crn-baila'), function (e) {
      var W = e.offsetWidth, m = e.classList.contains('crn-mari') ? 0.2 : 0.12;
      if (W) tramos.push([Math.round(e.offsetLeft - vx + m * W), Math.round(e.offsetLeft - vx + (1 - m) * W)]);
    });
    tramos.sort(function (p, q) { return p[0] - q[0]; });
    for (var i = tramos.length - 1; i > 0; i--) if (tramos[i][0] - tramos[i - 1][1] < 40) { tramos[i - 1][1] = Math.max(tramos[i - 1][1], tramos[i][1]); tramos.splice(i, 1); } // entre los dos no asoma medio camión
    var mascara = tramos.length ? 'linear-gradient(90deg,' + tramos.map(function (t) { return '#000 ' + (t[0] - suave) + 'px,transparent ' + t[0] + 'px,transparent ' + t[1] + 'px,#000 ' + (t[1] + suave) + 'px'; }).join(',') + ')' : 'none';
    if (mascara === fijo) return;
    fijo = mascara; antes = '';
    via.style.maskImage = via.style.webkitMaskImage = mascara;
    via.style.maskSize = via.style.webkitMaskSize = via.style.maskPosition = via.style.webkitMaskPosition = via.style.maskRepeat = via.style.webkitMaskRepeat = '';
  }
  function recortar() {
    if (innerWidth < 768) { huecoFijo(); setTimeout(recortar, 700); return; }
    requestAnimationFrame(recortar);
    if (!preparado) { preparado = true; Array.prototype.forEach.call(document.querySelectorAll('.crn-mari,.crn-baila'), prepararCuerpo); }
    fijo = '';
    if (!cuerpos.length) return;
    var vx = via.offsetLeft, vy = via.offsetTop, alto = via.offsetHeight;
    var clave = cuerpos.map(function (c) { return [cuadroDe(c), c.el.offsetLeft, c.el.offsetTop, c.el.offsetWidth].join(); }).join(';') + ';' + via.offsetWidth + ';' + vy;
    if (clave === antes) return;
    antes = clave;
    var movil = innerWidth < 768, margen = movil ? 3 : 5, suave = movil ? 7 : 12;
    var capas = [], sitios = [];
    for (var y = 0; y < alto; y += FRANJA) {
      var tramos = [];
      cuerpos.forEach(function (c) {
        var W = c.el.offsetWidth, H = c.el.offsetHeight; if (!W) return;
        var y0 = (y + vy - c.el.offsetTop - margen) / H, y1 = (y + FRANJA + vy - c.el.offsetTop + margen) / H, a = 9, z = -9;
        perfil(c, cuadroDe(c)).forEach(function (q) { if (q[0] >= y0 && q[0] <= y1) { a = Math.min(a, q[1]); z = Math.max(z, q[2]); } });
        if (z > a) tramos.push([c.el.offsetLeft - vx + a * W - margen, c.el.offsetLeft - vx + z * W + margen]);
      });
      tramos.sort(function (p, q) { return p[0] - q[0]; });
      for (var i = tramos.length - 1; i > 0; i--) if (tramos[i][0] - tramos[i - 1][1] < 2 * suave) { tramos[i - 1][1] = Math.max(tramos[i - 1][1], tramos[i][1]); tramos.splice(i, 1); }
      capas.push(tramos.length ? 'linear-gradient(90deg,' + tramos.map(function (t) {
        return '#000 ' + Math.round(t[0] - suave) + 'px,transparent ' + Math.round(t[0]) + 'px,transparent ' + Math.round(t[1]) + 'px,#000 ' + Math.round(t[1] + suave) + 'px';
      }).join(',') + ')' : 'linear-gradient(#000,#000)');
      sitios.push('0 ' + y + 'px');
    }
    ['maskImage', 'webkitMaskImage'].forEach(function (k) { via.style[k] = capas.join(); });
    via.style.maskSize = via.style.webkitMaskSize = '100% ' + FRANJA + 'px';
    via.style.maskPosition = via.style.webkitMaskPosition = sitios.join();
    via.style.maskRepeat = via.style.webkitMaskRepeat = 'no-repeat';
  }

  montar();
  requestAnimationFrame(recortar);
  var espera; addEventListener('resize', function () { clearTimeout(espera); espera = setTimeout(montar, 200); });

})();
