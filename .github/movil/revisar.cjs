/* Revisión de la tienda en muchos celulares (Playwright, de Microsoft).
   Abre cada pantalla en cada teléfono y mide lo que se ve mal: cosas que se salen de la pantalla, textos cortados,
   botones pequeños o montados, letra diminuta e imágenes deformadas.
   Uso: node .github/movil/revisar.cjs [--fotos carpeta] [--solo texto] [--parte 1/6]   (CANAL=chrome para usar el Chrome instalado) */
const http = require('http'), fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require('playwright-core'); }

const RAIZ = path.resolve(__dirname, '..', '..');
const arg = (n) => { const i = process.argv.indexOf('--' + n); return i < 0 ? '' : process.argv[i + 1]; };
const FOTOS = arg('fotos'), SOLO = arg('solo');

// [nombre, ancho, alto, iPhone]
const CELULARES = [
  ['iPhone SE 1', 320, 568, true], ['Galaxy S9+', 320, 658], ['Galaxy S8', 360, 740], ['Galaxy S24', 360, 780],
  ['iPhone 13 mini', 375, 629, true], ['iPhone SE 3', 375, 667, true], ['Samsung 384', 384, 832], ['iPhone 14', 390, 664, true],
  ['iPhone 15', 393, 659, true], ['Pixel 5', 393, 727], ['Pixel 7', 412, 839], ['iPhone XR', 414, 896, true],
  ['iPhone 15 Pro Max', 430, 739, true], ['iPhone 17 Pro Max', 440, 763, true], ['Galaxy A55', 480, 1040],
  ['Acostado', 750, 340, true], ['Acostado grande', 932, 430, true], ['iPad mini', 768, 1024, true],
];

const clic = async (p, sel) => { const e = p.locator(sel).filter({ visible: true }).first(); await e.click({ timeout: 6000 }); await p.waitForTimeout(700); };
// [nombre, dirección, acción, zona que se mide, idioma]
const PANTALLAS = [
  ['inicio', '/'],
  ['tienda', '/?tienda'],
  ['producto', '/?p=07774'],
  ['producto-largo', '/?p={largo}'],
  ['ventana-compra', '/?tienda', (p) => clic(p, '[data-add]'), '#vc[open]'],
  ['carrito', '/?tienda', async (p) => { await clic(p, '[data-add]'); await clic(p, '[data-vc-add]'); await clic(p, '[data-vc-close]'); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(900); await clic(p, '[data-open-cart]'); }, '#cart'],
  ['filtros', '/?tienda', (p) => clic(p, '.filt-btn, .verfiltros'), '#filters'],
  ['idiomas', '/', (p) => clic(p, '[aria-label="Cambiar de idioma"]'), '.i18n__menu'],
  ['busqueda', '/', async (p) => { await p.locator('#search input[type=search]').fill('breaker'); await p.waitForTimeout(900); }, '#suggest'],
  ['aviso-cookies', '/', null, '#cc-main'],
  ['preferencias-cookies', '/', (p) => clic(p, '#cc-main [data-role="show"]'), '#cc-main'],
  ['legal', '/legal.html'],
  ['legal-aleman', '/legal.html', '', '', 'de'],
  ['legal-producto', '/legal.html', async (p) => { await p.fill('#f-pqr [name=producto]', 'breaker'); await p.waitForSelector('.prod__o', { timeout: 15000 }); }, '.prod__l'],
  ['inicio-aleman', '/', null, '', 'de'],
  ['tienda-aleman', '/?tienda', null, '', 'de'],
  ['producto-aleman', '/?p={largo}', null, '', 'de'],
];

/* ---------- servidor local de la tienda ---------- */
const TIPOS = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2', pdf: 'application/pdf', wasm: 'application/wasm' };
const servidor = http.createServer((q, r) => {
  let f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]));
  if (f.endsWith(path.sep)) f += 'index.html';
  if (!f.startsWith(RAIZ)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TIPOS[path.extname(f).slice(1)] || 'application/octet-stream' }); r.end(d); });
});

/* ---------- lo que se mide dentro de la página ---------- */
function medir({ W, H, zona }) {
  const R = [];
  const raiz = zona ? document.querySelector(zona) : document.body;
  if (!raiz) return [['falta', zona, 'no se abrió']];
  const nombre = (e) => {
    const uno = (x) => x.tagName.toLowerCase() + (x.id && !/\d/.test(x.id) ? '#' + x.id : '') + [...x.classList].slice(0, 2).map((c) => '.' + c).join('');
    return (e.parentElement ? uno(e.parentElement) + ' > ' : '') + uno(e);
  };
  const visible = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
  const recortado = (e) => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).overflowX !== 'visible') return true; return false; };
  const todos = [raiz, ...raiz.querySelectorAll('*')].filter((e) => !e.closest('svg') || e.tagName === 'svg').filter(visible).filter((e) => !e.closest('.sr, [aria-hidden="true"]'));

  // 1. la página se puede arrastrar de lado o algo se sale
  const ancho = document.documentElement.scrollWidth;
  if (!zona && ancho > W + 1) R.push(['se-sale', 'página', `mide ${ancho} px en una pantalla de ${W}`]);
  const fuera = todos.filter((e) => { const r = e.getBoundingClientRect(); return (r.right > W + 1 || r.left < -1) && !recortado(e); });
  fuera.filter((e) => !fuera.includes(e.parentElement)).forEach((e) => { const r = e.getBoundingClientRect(); R.push(['se-sale', nombre(e), `de ${Math.round(r.left)} a ${Math.round(r.right)} px`]); });

  const lienzo = document.createElement('canvas').getContext('2d');
  todos.forEach((e) => {
    const s = getComputedStyle(e), r = e.getBoundingClientRect();
    const texto = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    const conLineas = s.webkitLineClamp && s.webkitLineClamp !== 'none';
    // 2. textos cortados
    if (parseFloat(s.fontSize) > 0 && texto && s.overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 1 && !['auto', 'scroll'].includes(s.overflowX)) R.push(['texto-cortado', nombre(e), texto.slice(0, 40)]);
    if (texto && conLineas && e.scrollHeight > e.clientHeight + 4) R.push(['texto-resumido', nombre(e), texto.slice(0, 40)]);
    if (parseFloat(s.fontSize) > 0 && e.matches('button, a.btn') && s.overflowX === 'visible' && e.scrollWidth > e.clientWidth + 2) R.push(['texto-se-sale-del-boton', nombre(e), e.innerText.slice(0, 40)]);
    // 3. letra diminuta
    if (parseFloat(s.fontSize) > 0 && texto && parseFloat(s.fontSize) < 11.5) R.push(['letra-pequena', nombre(e), `${s.fontSize} «${texto.slice(0, 24)}»`]);
    // 4. cajas de texto: ayuda cortada y letra que hace que el iPhone agrande la pantalla
    if (e.matches('input:not([type=checkbox]):not([type=radio]):not([type=hidden]), select, textarea')) {
      if (parseFloat(s.fontSize) < 16) R.push(['iphone-hace-zoom', nombre(e), s.fontSize]);
      if (e.placeholder && s.textOverflow !== 'ellipsis') {
        lienzo.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
        const cabe = e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
        if (lienzo.measureText(e.placeholder).width > cabe + 4) R.push(['ayuda-cortada', nombre(e), `«${e.placeholder}» en ${Math.round(cabe)} px`]);
      }
    }
    // banners que quedaron como miniatura en vez de llenar la pantalla
    if (e.matches('.top__banner img') && r.width < document.documentElement.clientWidth * 0.9) R.push(['imagen-encogida', nombre(e), `${Math.round(r.width)} de ${document.documentElement.clientWidth} px`]);
    // 5. imágenes deformadas
    if (e.tagName === 'IMG' && e.naturalWidth && s.objectFit === 'fill') {
      const real = e.naturalWidth / e.naturalHeight, puesta = r.width / r.height;
      if (Math.abs(puesta / real - 1) > 0.05) R.push(['imagen-deformada', nombre(e), `${Math.round((puesta / real - 1) * 100)} %`]);
    }
  });

  // 6. botones difíciles de tocar o montados unos sobre otros
  const toques = todos.filter((e) => e.matches('a[href], button, input:not([type=hidden]), select, [role="button"], summary'))
    .filter((e) => !(getComputedStyle(e).display === 'inline' && e.closest('p, li, small, td, span, label'))).filter((e) => !e.closest('.card__name'));
  const caja = (e) => ((e.matches('input[type=checkbox], input[type=radio]') && e.closest('label')) || e).getBoundingClientRect();
  toques.forEach((e) => { const r = caja(e); if (Math.min(r.width, r.height) < 32) R.push(['boton-pequeno', nombre(e), `${Math.round(r.width)}×${Math.round(r.height)} «${(e.innerText || e.getAttribute('aria-label') || '').slice(0, 24)}»`]); });
  const flota = (e) => { for (let a = e; a; a = a.parentElement) if (['fixed', 'sticky'].includes(getComputedStyle(a).position)) return a; return null; };
  const cajas = toques.map((e) => [e, e.getBoundingClientRect(), flota(e)]);
  cajas.forEach(([a, x, fa], i) => cajas.slice(i + 1).forEach(([b, y, fb]) => {
    if (a.contains(b) || b.contains(a) || fa !== fb) return;
    const w = Math.min(x.right, y.right) - Math.max(x.left, y.left), h = Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top);
    if (w > 6 && h > 6 && w * h > 0.2 * Math.min(x.width * x.height, y.width * y.height) && !recortado(a)) R.push(['botones-montados', nombre(a), nombre(b)]);
  }));

  // 7. lo fijo no debe tapar la pantalla
  const enc = document.querySelector('.header');
  if (!zona && enc && getComputedStyle(enc).position === 'sticky' && enc.offsetHeight > H * 0.34) R.push(['tapa-pantalla', 'encabezado', `${enc.offsetHeight} de ${H} px`]);
  if (zona === '#cc-main') {
    const m = [...raiz.querySelectorAll('.pm'), ...raiz.querySelectorAll('.cm')].find(visible);
    if (!m) R.push(['falta', zona, 'no se abrió']);
    else { const r = m.getBoundingClientRect(); if (r.height > H * (m.classList.contains('cm') ? 0.62 : 1) || r.top < -1) R.push(['tapa-pantalla', nombre(m), `${Math.round(r.height)} de ${H} px`]); }
  }
    // el índice del Centro legal y su texto van lado a lado o uno debajo del otro, nunca encima
    const idx = document.querySelector('.idx'), doc = document.querySelector('main.doc');
    if (idx && doc) {
      const a = idx.getBoundingClientRect(), b = doc.getBoundingClientRect();
      if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) R.push(['texto-encima', 'main.doc', 'el índice y el texto se montan']);
    }
  return R;
}

const GRAVES = ['falta', 'se-sale', 'texto-se-sale-del-boton', 'botones-montados', 'imagen-deformada', 'imagen-encogida', 'tapa-pantalla', 'texto-encima'];

(async () => {
  await new Promise((ok) => servidor.listen(0, ok));
  const base = 'http://localhost:' + servidor.address().port;
  const canal = process.env.CANAL;
  const chromium = await pw.chromium.launch(canal ? { channel: canal } : {});
  // en GitHub los iPhone se prueban con el mismo motor de Safari
  const webkit = canal ? null : await pw.webkit.launch().catch(() => null);
  const datos = fs.readFileSync(path.join(RAIZ, 'data.js'), 'utf8');
  const ventana = {}; new Function('window', datos)(ventana);
  const largo = ventana.CATALOGO.filter(Boolean).reduce((a, b) => (b.n.length > a.n.length ? b : a)).id;

  const hallazgos = new Map();
  const anotar = (tipo, donde, detalle, pantalla, cel) => {
    const k = [tipo, pantalla.replace('-aleman', ''), donde].join(' | ');
    const h = hallazgos.get(k) || { tipo, cels: new Set(), detalle };
    h.cels.add(cel); hallazgos.set(k, h);
  };

  const revisar = async ([cel, w, h, iphone]) => {
    const motor = iphone && webkit ? webkit : chromium;
    for (const [pantalla, ruta, accion, zona, idioma] of PANTALLAS) {
      if (SOLO && !(pantalla + ' ' + cel).includes(SOLO)) continue;
      const ctx = await motor.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, reducedMotion: 'reduce' });
      // el aviso de cookies se esconde de los robots: aquí se presenta como un teléfono de verdad
      await ctx.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
      const p = await ctx.newPage();
      try {
        if (idioma) await ctx.addInitScript((l) => localStorage.setItem('M&A-idioma', l), idioma);
        await p.goto(base + ruta.replace('{largo}', largo), { waitUntil: 'load', timeout: 60000 });
        await p.waitForTimeout(pantalla.includes('cookies') ? 2000 : 900);
        // esperar las fotos que se ven al abrir
        await p.waitForFunction(() => [...document.images].filter((i) => i.getBoundingClientRect().top < innerHeight).every((i) => i.complete), null, { timeout: 8000 }).catch(() => {});
        // sin deslizamientos: en equipos lentos se medía el panel a medio abrir
        await p.addStyleTag({ content: '*,*::before,*::after{transition:none!important}' });
        if (!pantalla.includes('cookies')) await p.addStyleTag({ content: '#cc-main{display:none!important}' });
        if (accion) await accion(p);
        (await p.evaluate(medir, { W: w, H: h, zona: zona || '' })).forEach(([t, d, x]) => anotar(t, d, x, pantalla, cel));
        // en todas las páginas tiene que haber un carrito a la vista
        if (/^(inicio|tienda|producto)/.test(pantalla) && !(await p.evaluate(() => [...document.querySelectorAll('[data-open-cart]')].some((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden')))) anotar('falta', 'carrito', 'no hay carrito a la vista', pantalla, cel);
        if (FOTOS) await p.screenshot({ path: path.join(FOTOS, `${pantalla}__${String(w).padStart(3, '0')}x${h}__${cel.replace(/\W+/g, '-')}.jpg`), type: 'jpeg', quality: 60 });
      } catch (e) {
        anotar('falta', 'no se pudo revisar', e.message.split('\n')[0], pantalla, cel);
      }
      await ctx.close();
    }
  };

  if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
  // --parte 2/6: solo el segundo de seis grupos, para repartir el trabajo entre varios equipos
  const [parte, partes] = (arg('parte') || '1/1').split('/').map(Number);
  const cola = CELULARES.filter((_, n) => n % partes === parte - 1), cuantos = cola.length;
  await Promise.all(Array.from({ length: Math.max(3, Math.min(9, require('os').cpus().length - 2)) }, async () => { while (cola.length) await revisar(cola.shift()); }));
  await chromium.close(); if (webkit) await webkit.close(); servidor.close();

  const lista = [...hallazgos].sort((a, b) => GRAVES.includes(b[1].tipo) - GRAVES.includes(a[1].tipo) || a[0].localeCompare(b[0]));
  const graves = lista.filter(([, v]) => GRAVES.includes(v.tipo));
  console.log(`${cuantos} celulares × ${PANTALLAS.length} pantallas · motores: chromium${webkit ? ' y webkit (Safari)' : ''}`);
  console.log(`${graves.length} fallos graves, ${lista.length - graves.length} avisos`);
  lista.forEach(([k, v]) => console.log(`${GRAVES.includes(v.tipo) ? 'FALLO' : 'aviso'} | ${k} | ${v.detalle} | ${v.cels.size} cel: ${[...v.cels].slice(0, 4).join(', ')}`));
  if (process.env.GITHUB_ACTIONS) {
    console.log(`::notice title=Revisión de celulares::${graves.length} fallos graves, ${lista.length - graves.length} avisos${webkit ? ' (incluye Safari)' : ''}`);
    graves.slice(0, 9).forEach(([k, v]) => console.log(`::error title=Se ve mal en celular::${k} · ${v.detalle} · ${[...v.cels].join(', ')}`));
  }
  process.exit(graves.length ? 1 : 0);
})();
