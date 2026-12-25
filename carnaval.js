/* Adornos del Carnaval de Barranquilla de M&A: arandelas de pollera arriba, instrumentos, máscara y confeti en las esquinas,
   piso con la trenza del sombrero vueltiao, una cumbiambera y una Marimonda bailando, y confeti.
   Confeti: canvas-confetti 1.9.4 (licencia ISC), en assets/lib.
   Se anima aunque el sistema pida menos movimiento (pedido del cliente, igual que la barra superior). */
(function () {
  // Temporadas en hora de Colombia: [se enciende, se apaga]. Fuera de ellas no se muestra nada.
  // 2027 se apaga al empezar el miércoles de ceniza (10 de febrero); 2028, al terminar el 29 de febrero.
  var TEMPORADAS = [['2026-12-24', '2027-02-10'], ['2028-01-01', '2028-03-01']].map(function (t) {
    return t.map(function (dia) { return Date.parse(dia + 'T00:00:00-05:00'); });
  });
  var actual = TEMPORADAS.filter(function (t) { return Date.now() >= t[0] && Date.now() < t[1]; })[0];
  if (!actual) return;
  var FIN = actual[1];

  var COLORES = ['#e5322d', '#ffc816', '#1fa24a', '#1e7fd6', '#f7941d'];
  // cuadros de cada baile: cuántos, por fila y ancho (alto 330)
  var BAILES = { cumbia: { n: 94, cols: 10, w: 257 }, mari: { n: 51, cols: 10, w: 219, vaiven: true } };

  var svg = function (w, h, dentro) {
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' + dentro + '</svg>') + '")';
  };

  // ---------- dibujos ----------
  // arandela de encaje blanco y arandela roja con trencilla, como las de una pollera
  var encaje = '<path d="M0 3H40V20C40 28 31 33 20 33S0 28 0 20Z" fill="#f5efe2"/><path d="M20 4L12 27M20 4L28 27" stroke="#d8cfba" stroke-width="2" fill="none"/>' +
    [[4, 23.5], [10.5, 28], [20, 30], [29.5, 28], [36, 23.5]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.5" fill="#07070f" opacity=".6"/>'; }).join('');
  var tela = '<path d="M0 1H40V11C40 18 31 23 20 23S0 18 0 11Z" fill="#c4122f"/><path d="M14 3L6 17L13 21Z" fill="#000" opacity=".2"/><path d="M26 3L34 17L27 21Z" fill="#fff" opacity=".13"/>' +
    '<path d="M0 7C0 14 9 19 20 19S40 14 40 7" fill="none" stroke="#1f8a4c" stroke-width="1.6"/><path d="M0 11C0 18 9 23 20 23S40 18 40 11" fill="none" stroke="#ffc816" stroke-width="2.6"/><rect y="1" width="40" height="4" fill="#8f0c22"/>';

  // piso: tablado claro con confeti caído, cinta rojo-amarillo-verde y la trenza del sombrero vueltiao
  var piso = '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3a97e"/><stop offset="1" stop-color="#eee2c6"/></linearGradient></defs>' +
    '<rect width="128" height="25" fill="url(#g)"/><path d="M0 6H128M0 13.5H128" stroke="#9d8259" stroke-width=".8" opacity=".55"/><path d="M22 0V6M86 0V6M54 6V13.5M112 6V13.5M10 13.5V25M74 13.5V25" stroke="#9d8259" stroke-width=".8" opacity=".55"/>' +
    [[12, 9, 0, 30], [41, 19, 2, -25], [66, 4, 1, 60], [95, 17, 3, 15], [118, 10, 4, -50]].map(function (c) { return '<rect x="' + c[0] + '" y="' + c[1] + '" width="5" height="2.4" rx=".6" fill="' + COLORES[c[2]] + '" opacity=".85" transform="rotate(' + c[3] + ' ' + c[0] + ' ' + c[1] + ')"/>'; }).join('') +
    '<path d="M0 25.8H128" stroke="#b3202e" stroke-width="1.6"/><path d="M0 27.4H128" stroke="#e3b019" stroke-width="1.6"/><path d="M0 29H128" stroke="#1d7a45" stroke-width="1.6"/>' +
    '<rect y="29.8" width="128" height="10.2" fill="#1d1a16"/><path d="M0 31.3H128M0 38.8H128" stroke="#e8dcc0" stroke-width=".8"/>' +
    '<path d="M0 36.6L8 33.2L16 36.6L24 33.2L32 36.6L40 33.2L48 36.6L56 33.2L64 36.6L72 33.2L80 36.6L88 33.2L96 36.6L104 33.2L112 36.6L120 33.2L128 36.6" fill="none" stroke="#e8dcc0" stroke-width="1.7"/>' +
    [8, 40, 72, 104].map(function (x) { return '<path d="M' + x + ' 35.6l2 2h-4Z" fill="#e8dcc0"/>'; }).join('');

  // confeti que cae junto a los adornos de las esquinas
  var confeti = [[6, 8, '#e5322d', 25], [27, 20, '#ffc816', -40], [13, 34, '#1e7fd6', 70], [34, 46, '#1fa24a', 10], [8, 55, '#f7941d', -20]].map(function (c) {
    return '<rect x="' + c[0] + '" y="' + c[1] + '" width="6" height="3" rx=".8" fill="' + c[2] + '" transform="rotate(' + c[3] + ' ' + c[0] + ' ' + c[1] + ')"/>';
  }).join('');

  // arma toda la decoración; no se llama si la persona la quitó (así ni siquiera se descargan las imágenes)
  function construir() {
  var css = document.createElement('style');
  css.textContent =
    '.crn-cielo{position:relative;overflow-x:clip;height:22px;background:#07070f;z-index:42;pointer-events:none}' +
    'html body .tb__sep{visibility:hidden}' +
    '.crn-arandela{position:absolute;left:-8px;right:-8px;top:0;transform-origin:top;background-repeat:repeat-x}' +
    '.crn-encaje{height:33px;background-image:' + svg(40, 33, encaje) + ';background-size:auto 100%;background-position:8px 0;animation:crn-ondea 3.2s ease-in-out infinite alternate!important}' +
    '.crn-tela{margin-top:-1px;height:23px;background-image:' + svg(40, 23, tela) + ';background-size:auto 100%;background-position:28px 0;animation:crn-ondea2 2.7s ease-in-out infinite alternate!important}' +
    '.crn-adorno{position:absolute;top:2px;width:clamp(68px,calc((100vw - 1240px) / 2),124px);height:auto;filter:drop-shadow(0 3px 4px rgba(0,0,0,.35));transform-origin:50% 0;animation:crn-mece 2.6s ease-in-out infinite alternate!important}' +
    '.crn-adorno.i{left:4px}.crn-adorno.d{right:4px;animation-delay:-1.3s!important}' +
    '.crn-lluvia{position:absolute;top:22px;width:84px;height:100px;overflow:hidden;-webkit-mask-image:linear-gradient(#000 45%,transparent);mask-image:linear-gradient(#000 45%,transparent)}' +
    '.crn-lluvia::before{content:"";position:absolute;left:0;right:0;top:-64px;bottom:0;background:' + svg(42, 64, confeti) + ';animation:crn-cae 3.2s linear infinite!important}' +
    '.crn-lluvia.i{left:0}.crn-lluvia.d{right:0}.crn-lluvia.d::before{animation-delay:-1.6s!important}' +
    '.crn-piso,.crn-baila,.crn-mari{position:fixed;pointer-events:none;transition:opacity .35s,transform .35s}' +
    '.crn-piso{left:0;right:0;bottom:0;height:40px;z-index:29;background:' + svg(128, 40, piso) + ' repeat-x left bottom/auto 100%;box-shadow:0 -3px 10px rgba(10,14,30,.14)}' +
    '.crn-baila,.crn-mari{bottom:5px;z-index:30;background-repeat:no-repeat}' +
    '.crn-baila{right:88px;height:138px;aspect-ratio:' + BAILES.cumbia.w + '/330}' +
    '.crn-mari{left:-10px;height:131px;aspect-ratio:' + BAILES.mari.w + '/330}' +
    '.crn-fuera{opacity:0;transform:translateY(40%)}' +
    '@media (min-height:461px){html.crn-alza body .wa-float{bottom:152px}html.crn-alza body .cart-float,html.crn-alza body .cart-float[hidden]{bottom:220px}}' +
    '.wa-float,.cart-float{transition:bottom .35s,transform .2s}' +
    '@keyframes crn-ondea{from{transform:translateX(-5px) scaleY(.96)}to{transform:translateX(5px) scaleY(1.05)}}' +
    '@keyframes crn-ondea2{from{transform:translateX(4px) scaleY(1.05)}to{transform:translateX(-4px) scaleY(.95)}}' +
    '@keyframes crn-mece{from{transform:rotate(-4deg)}to{transform:rotate(4deg) translateY(3px)}}@keyframes crn-cae{to{transform:translateY(64px)}}' +
    // la decoración de arriba se queda fija, y lo que ya se fijaba baja para no quedar debajo
    '@media (min-height:461px){html body .crn-cielo{position:sticky;top:0}html body .header{top:var(--crn-franja,22px)}}' +
    '@media (max-width:767px) and (min-height:461px){html body .ptabs{top:calc(var(--hdr-vis,0px) + 22px)!important}html body .psec{scroll-margin-top:222px}}' +
    '@media (min-width:768px) and (min-height:461px){html body .filters,html body .gal{top:calc(150px + var(--crn-franja,22px))}html body .filters{max-height:calc(100vh - 240px - var(--crn-franja,22px))}' +
    'html body .ptabs{top:calc(136px + var(--crn-franja,22px))}html body .psec{scroll-margin-top:calc(200px + var(--crn-franja,22px))}html.hdr-off body .filters,html.hdr-off body .gal{top:calc(var(--crn-franja,22px) + 8px)}html.hdr-off body .filters{max-height:calc(100vh - 100px - var(--crn-franja,22px))}html.hdr-off body .ptabs{top:var(--crn-franja,22px)}}' +
    // el desfile no se quita: el pie de página deja el espacio para que no lo tape
    '@media (min-height:461px){html body .footer{padding-bottom:160px}}@media (max-width:767px) and (min-height:461px){html body .footer{padding-bottom:124px}}' +
    // en celular bailan juntos a la derecha, sobre las fotos y no sobre los textos
    '@media (max-width:767px){.crn-encaje{height:26px}.crn-tela{height:18px}.crn-adorno{width:54px}.crn-adorno.i,.crn-adorno.d{top:4px}.crn-adorno.i{left:2px}.crn-adorno.d{right:2px}.crn-lluvia{width:42px;height:72px}' +
    '.crn-piso{height:26px}.crn-baila,.crn-mari{bottom:3px}.crn-mari{left:auto;right:2px;height:106px}.crn-baila{right:66px;height:96px}' +
    'html.crn-alza body .wa-float{bottom:136px}html.crn-alza body .cart-float,html.crn-alza body .cart-float[hidden]{bottom:202px}}' +
    '@media (max-height:460px){.crn-baila,.crn-mari,.crn-piso,.crn-lluvia{display:none}}' +
    // Safari de iPhone pinta sus barras con el color de lo que esté fijo y pegado al borde: rojo arriba y, abajo, el piso continúa
    '.crn-borde{display:none}@supports (-webkit-touch-callout:none){@media (min-height:461px){' +
    '.crn-borde{display:block;position:fixed;left:0;right:0}html body .crn-cielo{background:#8f0c22}.crn-borde.b{bottom:-8px;height:12px;background:#1d1a16;z-index:28}' +
    // si Safari no toma la franja, usa el fondo de la página: rojo por fuera y el contenido sigue blanco
    'html{background-color:#8f0c22}html body{background-color:transparent;position:relative}body::before{content:"";position:absolute;inset:0;background:#fff;z-index:-1}' +
    '.crn-piso::after{content:"";position:absolute;left:0;right:0;top:100%;height:140px;background:#1d1a16}}}' +
    '@media print{.crn-borde,.crn-cielo,.crn-baila,.crn-mari,.crn-piso{display:none}}';
  document.head.appendChild(css);


  function pieza(clases, padre, dentro) {
    var e = document.createElement('div');
    e.className = clases;
    e.setAttribute('aria-hidden', 'true');
    if (dentro) e.innerHTML = dentro;
    padre.appendChild(e);
    return e;
  }

  var tema = document.querySelector('meta[name=theme-color]'), colorTema = tema && tema.content;

  // ---------- si la página está abierta cuando llega la hora, se quita sin recargarla ----------
  var reloj = setInterval(function () {
    if (Date.now() < FIN) return;
    clearInterval(reloj);
    [].forEach.call(document.querySelectorAll('style'), function (e) { if (e.textContent.indexOf('.crn-') > -1) e.remove(); });
    [].forEach.call(document.querySelectorAll('[class*="crn-"]'), function (e) { if (e !== document.documentElement) e.remove(); });
    document.documentElement.classList.remove('crn-alza');
    if (tema) tema.content = colorTema;
  }, 1000);

  // ---------- arriba ----------
  var cielo = pieza('crn-cielo', document.body);
  document.body.insertBefore(cielo, document.body.firstChild);
  pieza('crn-arandela crn-encaje', cielo);
  pieza('crn-arandela crn-tela', cielo);
  pieza('crn-lluvia i', cielo);
  pieza('crn-lluvia d', cielo);
  [['i', 'instrumentos'], ['d', 'mascara']].forEach(function (a) {
    var im = document.createElement('img');
    im.className = 'crn-adorno ' + a[0];
    im.src = 'assets/carnaval-' + a[1] + '.webp?v=2';
    im.alt = '';
    im.setAttribute('aria-hidden', 'true');
    cielo.appendChild(im);
  });

  pieza('crn-borde b', document.body);
  if (tema && window.CSS && CSS.supports('-webkit-touch-callout', 'none')) tema.content = '#8f0c22'; // iPhone con iOS anterior al 26

  // ---------- el piso, los que bailan y el confeti: después de cargar la página, para no frenarla ----------
  alCargar(function () {
    if (Date.now() >= FIN) return;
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

    // se quedan fijos al bajar, en computador y en celular; WhatsApp sube para dejarles el puesto
    document.documentElement.classList.add('crn-alza');

    var paso = 0;
    setInterval(function () {
      if (document.hidden || quitado) return;
      var t = ++paso / 12 + 0.001;
      cumbia.cuadro(t);
      mari.cuadro(t);
    }, 83);

    // el desfile de mulas y carrozas, entre los que bailan
    var desfile = document.createElement('script');
    desfile.src = 'carnaval-desfile.js?v=10';
    cuandoLibre(function () { document.body.appendChild(desfile); });

    // confeti y serpentinas de bienvenida, una sola vez por visita
    var s = document.createElement('script');
    s.src = 'assets/lib/confetti.js';
    s.onload = function () { cuandoLibre(function () {
      try { if (sessionStorage.getItem('crn-confeti')) return; sessionStorage.setItem('crn-confeti', '1'); } catch (e) {}
      var formas = ['square', 'circle'];
      if (window.confetti.shapeFromPath) formas.push(window.confetti.shapeFromPath({ path: 'M0 4Q5 -2 10 4T20 4T30 4V8Q25 14 20 8T10 8T0 8Z' }));
      [0, 1].forEach(function (lado) {
        window.confetti({ particleCount: innerWidth < 768 ? 16 : 32, angle: lado ? 118 : 62, spread: 62, startVelocity: innerWidth < 768 ? 38 : 58,
          origin: { x: lado, y: 0.96 }, colors: COLORES, shapes: formas, scalar: 0.9, ticks: 160, zIndex: 31 });
      });
    }); };
    document.body.appendChild(s);
  });
  }

  function cuandoLibre(f) { if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 300); }
  function alCargar(f) { if (document.readyState === 'complete') f(); else addEventListener('load', f); }

  // ---------- interruptor: cada persona puede quitar el carnaval y volver a ponerlo ----------
  var CLAVE = 'M&A-carnaval', quitado = false, armado = false, velo = null;
  try { quitado = localStorage.getItem(CLAVE) === 'no'; } catch (e) {}
  var estilo = document.createElement('style');
  estilo.textContent = '.carnaval-sw{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;flex:none;align-self:center;margin-left:auto;padding:4px 0 4px 6px;border:0;background:none;color:inherit;font:600 10.5px/1 inherit;font-family:inherit;font-size:10.5px;cursor:pointer}' +
    '.carnaval-sw i{position:relative;width:30px;height:16px;border-radius:9px;background:#c9ced8;transition:background .2s}' +
    '.carnaval-sw i::after{content:"";position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .2s}' +
    '.carnaval-sw[aria-checked="true"] i{background:#c4122f}.carnaval-sw[aria-checked="true"] i::after{transform:translateX(14px)}' +
    '@media (min-width:1501px){.menu__note+.carnaval-sw{margin-left:18px}}@media (max-width:767px){.menu__cats{margin-right:2px!important;padding:0 10px!important}.menu__links a{padding-inline:8px}.menu__links a::after{left:8px;right:8px}}' +
    '@media (max-width:389px){.menu__cats{gap:5px!important;padding:0 7px!important;margin-right:0!important;font-size:13px!important}.menu__marca{width:18px!important;height:18px!important}.menu__chev{margin-left:2px!important;width:11px!important}.menu__links a{font-size:13px!important;padding-inline:6px!important}.menu__links a::after{left:6px!important;right:6px!important}.carnaval-sw{padding-left:2px;font-size:10px}}' +
    '@media (max-height:460px),print{.carnaval-sw{display:none}}';
  document.head.appendChild(estilo);
  var boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'carnaval-sw';
  boton.setAttribute('role', 'switch');
  boton.innerHTML = '<i aria-hidden="true"></i>Carnaval';

  function mostrar(si) {
    quitado = !si;
    boton.setAttribute('aria-checked', String(si));
    boton.title = si ? 'Quitar la animación de carnaval' : 'Volver a mostrar el carnaval';
    if (si && !armado) { armado = true; construir(); }
    [].forEach.call(document.querySelectorAll('style'), function (e) { if (e !== velo && e !== estilo && e.textContent.indexOf('.crn-') > -1) e.disabled = !si; });
    if (!si && !velo) {
      velo = document.createElement('style');
      velo.textContent = 'body [class*="crn-"]{display:none!important}';
      document.head.appendChild(velo);
    }
    if (si && velo) { velo.remove(); velo = null; }
    document.documentElement.classList.toggle('crn-alza', si && !!document.querySelector('.crn-piso'));
    var meta = document.querySelector('meta[name=theme-color]');
    if (meta && !si) meta.content = '#1f2b4d';
    else if (meta && window.CSS && CSS.supports('-webkit-touch-callout', 'none')) meta.content = '#8f0c22';
    if (si) dispatchEvent(new Event('resize')); // el desfile vuelve a medir el ancho
  }
  boton.addEventListener('click', function () {
    mostrar(quitado);
    try { localStorage.setItem(CLAVE, quitado ? 'no' : 'si'); } catch (e) {}
  });
  mostrar(!quitado);

  function ponerBoton() {
    var menu = document.querySelector('.menu > .wrap');
    if (menu && Date.now() < FIN) menu.appendChild(boton);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ponerBoton); else ponerBoton();
  var reloj2 = setInterval(function () {
    if (Date.now() < FIN) return;
    clearInterval(reloj2);
    boton.remove();
    estilo.remove();
  }, 1000);
})();
