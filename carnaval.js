/* Adornos del Carnaval de Barranquilla de M&A: arandelas de pollera y flores arriba, serpentinas,
   piso con la trenza del sombrero vueltiao, una cumbiambera y una Marimonda bailando, y confeti.
   Confeti: canvas-confetti 1.9.4 (licencia ISC), en assets/lib.
   Se anima aunque el sistema pida menos movimiento (pedido del cliente, igual que la barra superior). */
(function () {
  var DESDE = '2026-12-24', HASTA = '2027-02-09'; // del montaje al martes de Carnaval: después se quitan solos
  var d = new Date(), hoy = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  if (hoy < DESDE || hoy > HASTA) return;

  var COLORES = ['#e5322d', '#ffc816', '#1fa24a', '#1e7fd6', '#f7941d'];
  // cuadros de cada baile: cuántos, por fila y ancho (alto 330)
  var BAILES = { cumbia: { n: 94, cols: 10, w: 257 }, mari: { n: 51, cols: 10, w: 219, vaiven: true } };

  var svg = function (w, h, dentro) {
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' + dentro + '</svg>') + '")';
  };

  // ---------- dibujos ----------
  // arandela de encaje blanco y arandela roja con trencilla, como las de una pollera
  var encaje = '<path d="M0 0H40V20C40 28 31 33 20 33S0 28 0 20Z" fill="#f5efe2"/><path d="M20 4L12 27M20 4L28 27" stroke="#d8cfba" stroke-width="2" fill="none"/>' +
    [[4, 23.5], [10.5, 28], [20, 30], [29.5, 28], [36, 23.5]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.5" fill="#07070f" opacity=".6"/>'; }).join('');
  var tela = '<path d="M0 0H40V11C40 18 31 23 20 23S0 18 0 11Z" fill="#c4122f"/><path d="M14 3L6 17L13 21Z" fill="#000" opacity=".2"/><path d="M26 3L34 17L27 21Z" fill="#fff" opacity=".13"/>' +
    '<path d="M0 7C0 14 9 19 20 19S40 14 40 7" fill="none" stroke="#1f8a4c" stroke-width="1.6"/><path d="M0 11C0 18 9 23 20 23S40 18 40 11" fill="none" stroke="#ffc816" stroke-width="2.6"/><rect width="40" height="4" fill="#8f0c22"/>';

  // piso: tablado claro con confeti caído, cinta rojo-amarillo-verde y la trenza del sombrero vueltiao
  var piso = '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3a97e"/><stop offset="1" stop-color="#eee2c6"/></linearGradient></defs>' +
    '<rect width="128" height="25" fill="url(#g)"/><path d="M0 6H128M0 13.5H128" stroke="#9d8259" stroke-width=".8" opacity=".55"/><path d="M22 0V6M86 0V6M54 6V13.5M112 6V13.5M10 13.5V25M74 13.5V25" stroke="#9d8259" stroke-width=".8" opacity=".55"/>' +
    [[12, 9, 0, 30], [41, 19, 2, -25], [66, 4, 1, 60], [95, 17, 3, 15], [118, 10, 4, -50]].map(function (c) { return '<rect x="' + c[0] + '" y="' + c[1] + '" width="5" height="2.4" rx=".6" fill="' + COLORES[c[2]] + '" opacity=".85" transform="rotate(' + c[3] + ' ' + c[0] + ' ' + c[1] + ')"/>'; }).join('') +
    '<path d="M0 25.8H128" stroke="#b3202e" stroke-width="1.6"/><path d="M0 27.4H128" stroke="#e3b019" stroke-width="1.6"/><path d="M0 29H128" stroke="#1d7a45" stroke-width="1.6"/>' +
    '<rect y="29.8" width="128" height="10.2" fill="#1d1a16"/><path d="M0 31.3H128M0 38.8H128" stroke="#e8dcc0" stroke-width=".8"/>' +
    '<path d="M0 36.6L8 33.2L16 36.6L24 33.2L32 36.6L40 33.2L48 36.6L56 33.2L64 36.6L72 33.2L80 36.6L88 33.2L96 36.6L104 33.2L112 36.6L120 33.2L128 36.6" fill="none" stroke="#e8dcc0" stroke-width="1.7"/>' +
    [8, 40, 72, 104].map(function (x) { return '<path d="M' + x + ' 35.6l2 2h-4Z" fill="#e8dcc0"/>'; }).join('');

  // ramo de flores de papel (cayena y flores del turbante de Congo) para las esquinas
  function petalos(cx, cy, r, n, ancho, color, giro) {
    var s = '';
    for (var i = 0; i < n; i++) s += '<ellipse cx="' + cx + '" cy="' + (cy - r * 0.52) + '" rx="' + (r * ancho) + '" ry="' + (r * 0.54) + '" fill="' + color + '" transform="rotate(' + (giro + 360 * i / n) + ' ' + cx + ' ' + cy + ')"/>';
    return s;
  }
  function flor(dentro, i) { return '<g class="crn-flor" style="animation-delay:' + (-i * 0.7) + 's">' + dentro + '</g>'; }
  function hoja(x, y, giro) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + giro + ')"><path d="M0 0C10-12 28-10 38 0C28 10 10 12 0 0Z" fill="#1f7a43"/><path d="M2 0H32" stroke="#8fd0a5" stroke-width="1"/></g>'; }
  var ramo = '<svg viewBox="0 0 110 100">' + hoja(30, 34, 62) + hoja(40, 30, 8) + hoja(20, 30, 112) +
    flor(petalos(28, 27, 27, 5, 0.54, '#d8192f', 10) + petalos(28, 27, 17, 5, 0.42, '#f0444f', 46) + '<circle cx="28" cy="27" r="5" fill="#8f0c22"/><path d="M28 27Q42 34 49 46" fill="none" stroke="#ffc816" stroke-width="2.4" stroke-linecap="round"/><circle cx="49" cy="46" r="2.6" fill="#ffc816"/><circle cx="44" cy="44" r="1.6" fill="#ffc816"/><circle cx="48" cy="39" r="1.6" fill="#ffc816"/>', 0) +
    flor(petalos(68, 17, 16, 12, 0.22, '#f2a800', 0) + petalos(68, 17, 11, 10, 0.24, '#ffd233', 18) + '<circle cx="68" cy="17" r="3.6" fill="#c4122f"/>', 1) +
    flor(petalos(14, 62, 13, 8, 0.32, '#f5efe2', 0) + '<circle cx="14" cy="62" r="3.6" fill="#1f8a4c"/>', 2) +
    flor(petalos(54, 46, 10, 7, 0.36, '#f7941d', 12) + '<circle cx="54" cy="46" r="3" fill="#8f0c22"/>', 3) + '</svg>';

  var css = document.createElement('style');
  css.textContent =
    '.crn-cielo{position:relative;height:22px;background:#07070f;z-index:42;pointer-events:none}' +
    '.crn-arandela{position:absolute;left:0;right:0;top:0;transform-origin:top;background-repeat:repeat-x}' +
    '.crn-encaje{height:33px;background-image:' + svg(40, 33, encaje) + ';background-size:auto 100%;animation:crn-ondea 3.2s ease-in-out infinite alternate!important}' +
    '.crn-tela{height:23px;background-image:' + svg(40, 23, tela) + ';background-size:auto 100%;background-position:20px 0;animation:crn-ondea2 2.7s ease-in-out infinite alternate!important}' +
    '.crn-ramo{position:absolute;top:-4px;width:122px;filter:drop-shadow(0 3px 4px rgba(0,0,0,.35))}.crn-ramo svg{display:block;width:100%;overflow:visible}' +
    '.crn-ramo.i{left:-8px}.crn-ramo.d{right:0;transform:scaleX(-1)}' +
    '.crn-flor{transform-box:fill-box;transform-origin:center;animation:crn-flor 2.8s ease-in-out infinite alternate!important}' +
    '.crn-serp{position:absolute;top:44px;z-index:41;pointer-events:none}' +
    '.crn-piso,.crn-baila,.crn-mari{position:fixed;pointer-events:none;transition:opacity .35s,transform .35s}' +
    '.crn-piso{left:0;right:0;bottom:0;height:40px;z-index:29;background:' + svg(128, 40, piso) + ' repeat-x left bottom/auto 100%;box-shadow:0 -3px 10px rgba(10,14,30,.14)}' +
    '.crn-baila,.crn-mari{bottom:20px;z-index:30;background-repeat:no-repeat}' +
    '.crn-baila{right:88px;height:138px;aspect-ratio:' + BAILES.cumbia.w + '/330}' +
    '.crn-mari{left:-10px;height:148px;aspect-ratio:' + BAILES.mari.w + '/330}' +
    '.crn-fuera{opacity:0;transform:translateY(40%)}' +
    '@media (min-height:461px){html.crn-alza body .wa-float{bottom:152px}html.crn-alza body .cart-float,html.crn-alza body .cart-float[hidden]{bottom:220px}}' +
    '.wa-float,.cart-float{transition:bottom .35s,transform .2s}' +
    '@keyframes crn-ondea{from{background-position-x:-5px;transform:scaleY(.96)}to{background-position-x:5px;transform:scaleY(1.05)}}' +
    '@keyframes crn-ondea2{from{background-position-x:24px;transform:scaleY(1.05)}to{background-position-x:16px;transform:scaleY(.95)}}' +
    '@keyframes crn-flor{from{transform:rotate(-9deg)}to{transform:rotate(9deg) scale(1.04)}}' +
    // en celular bailan juntos a la derecha, sobre las fotos y no sobre los textos
    '@media (max-width:767px){.crn-encaje{height:26px}.crn-tela{height:18px}.crn-ramo{width:70px}.crn-serp{top:30px}' +
    '.crn-piso{height:26px}.crn-baila,.crn-mari{bottom:12px}.crn-mari{left:auto;right:2px;height:106px}.crn-baila{right:66px;height:96px}' +
    'html.crn-alza body .wa-float{bottom:136px}html.crn-alza body .cart-float,html.crn-alza body .cart-float[hidden]{bottom:202px}}' +
    '@media (max-height:460px){.crn-baila,.crn-mari,.crn-piso,.crn-serp{display:none}}' +
    '@media print{.crn-cielo,.crn-serp,.crn-baila,.crn-mari,.crn-piso{display:none}}';
  document.head.appendChild(css);

  function pieza(clases, padre, dentro) {
    var e = document.createElement('div');
    e.className = clases;
    e.setAttribute('aria-hidden', 'true');
    if (dentro) e.innerHTML = dentro;
    padre.appendChild(e);
    return e;
  }

  // ---------- arriba ----------
  var cielo = pieza('crn-cielo', document.body);
  document.body.insertBefore(cielo, document.body.firstChild);
  pieza('crn-arandela crn-encaje', cielo);
  pieza('crn-arandela crn-tela', cielo);
  pieza('crn-ramo i', cielo, ramo);
  pieza('crn-ramo d', cielo, ramo);

  // ---------- serpentinas que cuelgan de los ramos ----------
  var SERP = [ [['#e5322d', '#a81d1a', 20, 0, 1], ['#ffc816', '#c29200', 46, 2.1, 0.74]],
               [['#1e7fd6', '#11558f', 50, 1.2, 1], ['#1fa24a', '#12702f', 24, 3.6, 0.78]] ];
  var lienzos = [0, 1].map(function (lado) {
    var l = document.createElement('canvas');
    l.className = 'crn-serp';
    l.setAttribute('aria-hidden', 'true');
    l.style[lado ? 'right' : 'left'] = '0';
    document.body.appendChild(l);
    return l;
  });
  var escala = 1;
  function medirSerp() {
    escala = innerWidth < 768 ? 0.5 : 1;
    var dpr = Math.min(2, devicePixelRatio || 1);
    lienzos.forEach(function (c) {
      c.width = 76 * escala * dpr; c.height = 230 * escala * dpr;
      c.style.width = 76 * escala + 'px'; c.style.height = 230 * escala + 'px';
      c.getContext('2d').setTransform(escala * dpr, 0, 0, escala * dpr, 0, 0);
    });
  }
  function serpentinas(t) {
    lienzos.forEach(function (c, lado) {
      var x = c.getContext('2d');
      x.clearRect(0, 0, 76, 230);
      var orilla = escala < 1 ? (lado ? 14 : -14) : 0;   // en celular van más pegadas al borde
      SERP[lado].forEach(function (r) {
        var largo = 200 * r[4], ant = null;
        for (var y = 0; y <= largo; y += 4) {
          var f = y * 0.075 - t * 2.4 + r[3], p = y / largo;
          var cx = r[2] + orilla + Math.sin(f) * (3 + 11 * p) + Math.sin(y * 0.02 - t) * 6 * p;
          var w = (1.2 + 5.2 * Math.abs(Math.cos(f))) * (p > 0.85 ? (1 - p) / 0.15 : 1);
          if (ant) {
            x.fillStyle = Math.cos(f) > 0 ? r[0] : r[1];
            x.beginPath(); x.moveTo(ant[0] - ant[1], y - 4); x.lineTo(ant[0] + ant[1], y - 4); x.lineTo(cx + w, y + 0.6); x.lineTo(cx - w, y + 0.6); x.fill();
          }
          ant = [cx, w];
        }
      });
    });
  }
  medirSerp();
  serpentinas(0);
  addEventListener('resize', function () { medirSerp(); serpentinas(0); });

  // ---------- el piso, los que bailan y el confeti: después de cargar la página, para no frenarla ----------
  addEventListener('load', function () {
    var suelo = pieza('crn-piso', document.body);
    var persona = function (clase, archivo, baile) {
      var e = pieza(clase, document.body), filas = Math.ceil(baile.n / baile.cols), actual = -1;
      e.style.backgroundImage = 'url(assets/' + archivo + '?v=6)';
      e.style.backgroundSize = baile.cols * 100 + '% ' + filas * 100 + '%';
      e.cuadro = function (t) {
        // con vaivén va y vuelve, para que no salte al repetir
        var vuelta = baile.vaiven ? 2 * baile.n - 2 : baile.n, n = Math.floor(t * 12) % vuelta;
        if (n >= baile.n) n = vuelta - n;
        if (n === actual) return;
        actual = n;
        e.style.backgroundPosition = (n % baile.cols) * 100 / (baile.cols - 1) + '% ' + Math.floor(n / baile.cols) * 100 / Math.max(1, filas - 1) + '%';
      };
      e.cuadro(0);
      return e;
    };
    var cumbia = persona('crn-baila', 'carnaval-cumbia-giro.webp', BAILES.cumbia);
    var mari = persona('crn-mari', 'carnaval-marimonda.webp', BAILES.mari);
    var escena = [suelo, cumbia, mari];

    // WhatsApp sube para dejarles el puesto. En celular todo se esconde al bajar, para no tapar los productos.
    var enPie = false;
    var acomodar = function () {
      var fuera = enPie || (innerWidth < 768 && scrollY > 260);
      escena.forEach(function (e) { e.classList.toggle('crn-fuera', fuera); });
      document.documentElement.classList.toggle('crn-alza', !fuera);
    };
    acomodar();
    addEventListener('scroll', acomodar, { passive: true });
    addEventListener('resize', acomodar);
    var pie = document.querySelector('footer');
    if (pie && 'IntersectionObserver' in window) new IntersectionObserver(function (e) { enPie = e[0].isIntersecting; acomodar(); }).observe(pie);

    var mover = function (ms) {
      var t = ms / 1000;
      cumbia.cuadro(t);
      mari.cuadro(t);
      if (scrollY < 320) serpentinas(t);
      requestAnimationFrame(mover);
    };
    requestAnimationFrame(mover);

    // confeti y serpentinas de bienvenida, una sola vez por visita
    var s = document.createElement('script');
    s.src = 'assets/lib/confetti.js';
    s.onload = function () {
      try { if (sessionStorage.getItem('crn-confeti')) return; sessionStorage.setItem('crn-confeti', '1'); } catch (e) {}
      var formas = ['square', 'circle'];
      if (window.confetti.shapeFromPath) formas.push(window.confetti.shapeFromPath({ path: 'M0 4Q5 -2 10 4T20 4T30 4V8Q25 14 20 8T10 8T0 8Z' }));
      [0, 1].forEach(function (lado) {
        window.confetti({ particleCount: innerWidth < 768 ? 16 : 32, angle: lado ? 118 : 62, spread: 62, startVelocity: innerWidth < 768 ? 38 : 58,
          origin: { x: lado, y: 0.96 }, colors: COLORES, shapes: formas, scalar: 0.9, ticks: 160, zIndex: 31 });
      });
    };
    document.body.appendChild(s);
  });
})();
