// Vuelve a conectar el buscador con sinonimos.js si una subida desde otro computador lo quitó.
// Se puede ejecutar las veces que sea: si ya está conectado, no cambia nada.
const fs = require('fs');
let h = fs.readFileSync('index.html', 'utf8');
const nl = h.includes('\r\n') ? '\r\n' : '\n';
const falla = (que) => { console.error('No pude reconectar los apodos: cambió ' + que + ' en index.html'); process.exit(1); };
const poner = (ya, donde, nuevo, que) => {
  if (h.includes(ya)) return;
  if (!donde.test(h)) falla(que);
  h = h.replace(donde, nuevo);
};

if (!fs.existsSync('sinonimos.js')) falla('sinonimos.js (ya no existe) y por eso no toco nada');

poner('src="sinonimos.js', /<script src="variantes\.js[^"]*"><\/script>/,
  (m) => m + nl + '<script src="sinonimos.js?v=6"></script>', 'la carga de scripts');

// arreglo de la ventana de compra (ventana.js)
if (fs.existsSync('ventana.js')) poner('src="ventana.js', /<script src="sinonimos\.js[^"]*"><\/script>/,
  (m) => m + nl + '<script src="ventana.js?v=1"></script>', 'la carga de scripts');

// estilo de botones e iconos (estilo.js)
if (fs.existsSync('estilo.js')) poner('src="estilo.js', /<script src="sinonimos\.js[^"]*"><\/script>/,
  (m) => m + nl + '<script src="estilo.js?v=4"></script>', 'la carga de scripts');
h = h.replace(/src="estilo\.js\?v=[123]"/, 'src="estilo.js?v=4"');

// cambio de idioma (idiomas.js e idiomas/xx.js): justo después del buscador, para que amplíe también las búsquedas
if (fs.existsSync('idiomas.js')) poner('src="idiomas.js', /<script src="sinonimos\.js[^"]*"><\/script>/,
  (m) => m + nl + '<script src="idiomas.js?v=8"></script>', 'la carga de scripts');

// datos de la empresa, IVA y textos legales (legal.js, legal.html)
h = h.replace("whatsapp: '',", "whatsapp: '573018704924',")
  .replace("telefono: '',", "telefono: '301 870 4924',")
  .replace("correo: '',", "correo: 'electricoseingenierias@hotmail.com',")
  .replace("direccion: 'Barranquilla, Atlántico',", "direccion: 'Calle 5 #10-01, Guamal, Magdalena',")
  .split('IVA según aplique').join('IVA incluido');
if (fs.existsSync('legal.js')) {
  poner('src="legal.js', /<script src="sinonimos\.js[^"]*"><\/script>/,
    (m) => m + nl + '<script defer src="legal.js?v=3"></script>', 'la carga de scripts');
  h = h.replace(/src="legal\.js\?v=[12]"/, 'src="legal.js?v=3"');
}

// sube el número que va detrás de "archivo?v=" para que el navegador no use la copia guardada
const renovar = (archivo) => { h = h.replace(new RegExp(archivo.replace('.', '\\.') + '\\?v=(\\d+)"'), (m, v) => archivo + '?v=' + (+v + 1) + '"'); };

// textos de producto sin promesas que no se puedan sostener (los breakers no se anuncian para sistemas solares)
if (fs.existsSync('textos.js')) {
  const t = fs.readFileSync('textos.js', 'utf8');
  const n = [
    ['comercios, edificios, industrias y sistemas solares.', 'comercios, edificios e industrias.'],
    ['Permite hacer una unión segura y aislada, incluso bajo tierra o con humedad.', 'Permite hacer una unión aislada. Revise en la ficha si sirve para enterrar o para sitios húmedos.'],
    ['Permite hacer una unión segura y aislada, incluso en exteriores.', 'Permite hacer una unión aislada. Revise en la ficha si sirve para exteriores.'],
    ['criar pollos y lechones, mantener comida caliente y en algunos tratamientos.', 'criar pollos y lechones y para mantener comida caliente.'],
    ['para que no dañen el transformador ni la red.', 'para ayudar a proteger el transformador y la red.'],
    ['Cuida los equipos de la casa o la empresa cuando cae un rayo o hay subidas bruscas de energía.', 'Ayuda a reducir el daño por subidas bruscas de energía, como las que causa un rayo. Necesita puesta a tierra.'],
    ['Mantiene la energía estable para que computadores, neveras y equipos no se dañen con las subidas y bajadas.', 'Ayuda a mantener estable la energía de computadores, neveras y otros equipos ante subidas y bajadas.'],
    ['para que el daño no llegue a los equipos ni a la red.', 'para ayudar a que el daño no llegue a los equipos ni a la red.'],
  ].reduce((s, [a, b]) => s.split(a).join(b), t);
  if (n !== t) { fs.writeFileSync('textos.js', n); renovar('textos.js'); }
}

// certificados (RETIE): junto al organismo va su código de acreditación ONAC; sin número de certificado no se afirma que lo tenga
if (fs.existsSync('fichas.js')) {
  const t = fs.readFileSync('fichas.js', 'utf8');
  const n = t
    .replace(/Producto certificado RETIE, según el catálogo técnico Ciles 2024 \(organismo de certificación QCERT\)/g, 'Pida copia del certificado de conformidad vigente antes de comprar')
    .replace(/\(CIDET\)/g, '(CIDET, acreditación ONAC 09-CPR-004)')
    .replace(/CIDET N° /g, 'CIDET (acreditación ONAC 09-CPR-004) N° ')
    .replace(/Certificado CIDET según RETIE/g, 'Certificado CIDET (ONAC 09-CPR-004) según RETIE')
    .replace(/Certificados CIDET(?! \()/g, 'Certificados CIDET (ONAC 09-CPR-004)')
    .replace(/QCERT N° /g, 'QCERT (acreditación ONAC 11-CPR-003) N° ');
  if (n !== t) {
    fs.writeFileSync('fichas.js', n);
    // fichas.js y data.js se piden con la versión del sitio
    const v = String(Date.now());
    h = h.replace(/window\.__V='\d+'/, `window.__V='${v}'`).replace(/data\.js\?v=\d+/, `data.js?v=${v}`);
    if (fs.existsSync('version.json')) fs.writeFileSync('version.json', `{"v":${v}}`);
  }
}

// la aceptación de las condiciones y la autorización de datos viajan en el mensaje de la cotización (legal.js)
if (!h.includes('window.legalTexto')) h = h
  .replace(/\$\{\$\('#legal-ok'\)\?\.checked \? '[^']*' : ''\}/, '')
  .replace('\\nTotal estimado: ${money(cartSum())}`;', '\\nTotal estimado: ${money(cartSum())}${window.legalTexto ? window.legalTexto() : \'\'}`;');

poner('window.apodos.plan', /const tokens = \(q\) => norm\(q\)\.split\(\/\\s\+\/\)\.filter\(Boolean\);/,
  () => "// t.ap: nombres populares (sinonimos.js); amplía los resultados sin quitar ninguno" + nl +
    "  const tokens = (q) => { const t = norm(q).split(/\\s+/).filter(Boolean); t.ap = window.apodos ? window.apodos.plan(q) : null; return t; };",
  'la función tokens');

poner('ap.va(i)', /for \(const t of toks\) \{ if \(!i\._s\.includes\(t\)\) return -1; (s \+= [^\r\n]*?;) \}/,
  (m, suma) => "for (const t of toks) { if (!i._s.includes(t)) { s = -1; break; } " + suma + " }" + nl +
    "    const ap = toks.ap;" + nl +
    "    if (ap && ap.va(i) && ap.resto.every((t) => i._s.includes(t))) s = Math.max(s, ap.puntos ? ap.puntos(i) : 2 * ap.frases + ap.resto.length);" + nl +
    "    if (s < 0) return -1;",
  'la función score');

// el buscador ordena los resultados corregidos por lo que de verdad se buscó
h = h.replace('s = Math.max(s, 2 * ap.frases + ap.resto.length);', 's = Math.max(s, ap.puntos ? ap.puntos(i) : 2 * ap.frases + ap.resto.length);');

// letra de la tienda: Plus Jakarta Sans (si una subida trae las letras anteriores, se cambian otra vez)
h = h.replace('family=Libre+Franklin:wght@300..900&family=Source+Serif+4:opsz,wght@8..60,400..700', 'family=Plus+Jakarta+Sans:wght@300..800')
  .replace('--font-t: "Source Serif 4", Georgia, "Times New Roman", serif;', '--font-t: "Plus Jakarta Sans", system-ui, sans-serif;')
  .replace('--font: "Libre Franklin", ', '--font: "Plus Jakarta Sans", ')
  // nombres de productos sin negrilla
  .replace('.card__name { font-size: 14.5px; font-weight: 600;', '.card__name { font-size: 14.5px; font-weight: 400;');

// ficha técnica en PDF en el idioma elegido (idiomas.js); en español no cambia nada
if (fs.existsSync('idiomas.js') && !h.includes('const T = (s) => window.tx')) {
  [
    ["const text = (s, x, yy, size, bold, color = '#18203a') => ops.push(", "const T = (s) => window.tx ? window.tx(String(s)) : s;\n    const text = (s, x, yy, size, bold, color = '#18203a') => ops.push(window.pdfImg && /[\\u2e80-\\u9fff\\uff00-\\uffef]/.test(s) ? window.pdfImg(String(s), x, yy, size, bold, rgb(color)) : "],
    ["text('Materiales eléctricos · ' + ", "text(T('Materiales eléctricos') + ' · ' + "],
    ["text('FICHA TÉCNICA', W - M - measure('FICHA TÉCNICA', 12, true),", "text(T('FICHA TÉCNICA'), W - M - measure(T('FICHA TÉCNICA'), 12, true),"],
    ["const heading = (t) => { need(40);", "const heading = (t) => { t = T(t); need(40);"],
    ["text('Imagen de referencia', M + 8", "text(T('Imagen de referencia'), M + 8"],
    ["wrap(i.n, 16, true, tw)", "wrap(T(i.n), 16, true, tw)"],
    ["[['Referencia', i.id], ['Categoría', i.sc], ['Se vende por', unitOf(i.u)]]) { text(k + ':',", "[['Referencia', i.id], ['Categoría', T(i.sc)], ['Se vende por', T(unitOf(i.u))]]) { text(T(k) + ':',"],
    ["text('por ' + unitOf(i.u) + ' · precio de lista',", "text(T('por') + ' ' + T(unitOf(i.u)) + ' · ' + T('precio de lista'),"],
    ["text('Información oficial del fabricante, recopilada por Eléctricos e Ingeniería M&A S.A.S. · ' + new Date().toLocaleDateString('es-CO'),", "text(T('Información oficial del fabricante, recopilada por Eléctricos e Ingeniería M&A S.A.S.') + ' · ' + new Date().toLocaleDateString(window.tx ? document.documentElement.lang : 'es-CO'),"],
    ["text(`Página ${k + 1} de ${pages.length}`, W - M - measure(`Página ${k + 1} de ${pages.length}`, 8, false),", "text(T(`Página ${k + 1} de ${pages.length}`), W - M - measure(T(`Página ${k + 1} de ${pages.length}`), 8, false),"],
    // en chino no hay espacios: la línea puede partir en cualquier carácter
    ["for (const word of String(s).split(/\\s+/)) {\n      const t = line ? line + ' ' + word : word;", "for (const [, sep, word] of String(s).matchAll(/(\\s*)([\\u2e80-\\u9fff\\uff00-\\uffef]|[^\\s\\u2e80-\\u9fff\\uff00-\\uffef]+)/g)) {\n      const t = line ? line + (sep ? ' ' : '') + word : word;"],
  ].forEach(([a, b]) => { h = h.split(a.split('\n').join(nl)).join(b.split('\n').join(nl)); });
  h = h.replace(/\/certific\/i/g, '/certific|zertifi|认证/i');
}

// la Tienda muestra más productos por página (60 en computador, 30 en celular)
h = h.replace(/const PER = \(\) => \(mobile\(\) \? 12 : [^\n]*?\);(?=\r?\n)/, "const PER = () => (document.documentElement.classList.contains('is-tienda') ? (mobile() ? 30 : 60) : mobile() ? 12 : 24);");
// aviso de cookies (cookies.js y cookies/): va en la cabecera, antes de que algo guarde datos
if (fs.existsSync('cookies.js')) poner('src="cookies.js', /<meta charset="utf-8">/,
  (m) => m + nl + '<script src="cookies.js?v=7"></script>', 'la cabecera');

h = h.replace(/src="idiomas\.js\?v=[1234567]"/, 'src="idiomas.js?v=8"').replace(/src="cookies\.js\?v=[123456]"/, 'src="cookies.js?v=7"');
// la tienda es «M&A»: si una subida trae los nombres anteriores de lo que se guarda en el navegador, se corrigen
h = h.replace(/'(?:mya|ma)-(carrito|idioma|opiniones|azar|sin-filtros|banner|from-product|pestanas)'/g, "'M&A-$1'")
  .replace(/(const KEY = )'[^']*-cotizacion'/, "$1'M&A-carrito'")
  .replace("const posKey = () => 'pos:' +", "const posKey = () => 'M&A-pos:' +");

// documentos del fabricante anexados (assets/fichas-fabricante/anexos.json): si una subida los quita, vuelven
if (fs.existsSync('assets/fichas-fabricante/anexos.json') && fs.existsSync('fichas.js')) {
  const anexos = JSON.parse(fs.readFileSync('assets/fichas-fabricante/anexos.json', 'utf8'));
  const t = fs.readFileSync('fichas.js', 'utf8');
  const a = t.indexOf('{', t.indexOf('window.FICHAS')), b = t.lastIndexOf('}') + 1;
  const F = JSON.parse(t.slice(a, b));
  let cambios = 0;
  for (const [id, docs] of Object.entries(anexos)) {
    const f = F[id];
    if (!f) continue;
    const faltan = docs.filter(([, url]) => !(f.doc || []).some((d) => d[1] === url));
    if (!faltan.length) continue;
    f.doc = faltan.concat(f.doc || []);
    delete f.x;
    cambios++;
  }
  if (cambios) {
    fs.writeFileSync('fichas.js', t.slice(0, a) + JSON.stringify(F) + t.slice(b));
    const v = String(Date.now());
    h = h.replace(/window\.__V='\d+'/, `window.__V='${v}'`).replace(/data\.js\?v=\d+/, `data.js?v=${v}`);
    if (fs.existsSync('version.json')) fs.writeFileSync('version.json', `{"v":${v}}`);
  }
}

// la página no nombra al proveedor de alojamiento: si una subida trae de vuelta esas frases, se cambian
for (const f of ['cookies.js', 'legal.html']) {
  if (!fs.existsSync(f)) continue;
  const antes = fs.readFileSync(f, 'utf8');
  const despues = [["la página está alojada en GitHub Pages","la página está alojada en un proveedor de alojamiento web"],["la página está alojada en GitHub","la página está alojada en un proveedor de alojamiento web"],["<li>GitHub (alojamiento de la página) y jsDelivr","<li>El proveedor de alojamiento web y jsDelivr"],["the page is hosted on GitHub","the page is hosted by a web hosting provider"],["a página está hospedada no GitHub","a página está hospedada em um provedor de hospedagem web"],["la page est hébergée sur GitHub","la page est hébergée chez un hébergeur web"],["la pagina è ospitata su GitHub","la pagina è ospitata da un fornitore di hosting web"],["die Seite liegt bei GitHub","die Seite liegt bei einem Webhosting-Anbieter"],["网页托管在 GitHub","网页托管在网络托管服务商"]].reduce((s, [a, b]) => s.split(a).join(b), antes);
  if (despues !== antes) fs.writeFileSync(f, despues);
}

// en Tienda, «Proveedores estratégicos» y «Marca propia» miden lo mismo que en el inicio
h = h.replace(/(html\.is-tienda h3\.propia__t \{) font-size: clamp\(26px, 3vw, 38px\) !important; font-weight: 700;/, '$1');

// en Tienda esos dos títulos van en mayúsculas y negrilla
if (!h.includes("html.is-tienda #marcas .sec__head h2, html.is-tienda h3.propia__t { text-transform: uppercase !important; font-weight: 700 !important; }")) h = h.replace("html.is-tienda .propia__logo img", () => "html.is-tienda #marcas .sec__head h2, html.is-tienda h3.propia__t { text-transform: uppercase !important; font-weight: 700 !important; }\nhtml.is-tienda .propia__logo img");

// logo de Marca propia: el mismo tamaño en Inicio y en Tienda
h = [[".propia__logo img { display: block; width: min(460px, 88vw);",".propia__logo img { display: block; width: min(297px, 75.6vw);"],[".propia__logo img { display: block; width: min(621px, calc(100vw - 32px));",".propia__logo img { display: block; width: min(297px, 75.6vw);"],["html.is-tienda .propia__logo img { width: min(220px, 56vw); }","html.is-tienda .propia__logo img { width: min(297px, 75.6vw); }"]].reduce((s, [a, b]) => s.replace(a, () => b), h);

// animación de marcas en celular también en Tienda
if (!h.includes("@media (max-width: 767px) { html.is-tienda #main > .top { display: block; order: 0; } }")) h = h.replace(".verfiltros, .ocultar-col { display: none; }", () => "@media (max-width: 767px) { html.is-tienda #main > .top { display: block; order: 0; } }\n.verfiltros, .ocultar-col { display: none; }");

// buscador en celular: se esconde después de la foto o del primer producto
h = h.replace("const sh = document.getElementById('shelves'); const desde = sh ? sh.getBoundingClientRect().top + y - 150 : 120;", () => "const sh = document.getElementById('shelves'); let desde = sh ? sh.getBoundingClientRect().top + y - 150 : 120; if (!mq.matches) { const ref = document.getElementById('gal-main') || [...document.querySelectorAll('.card')].find((c) => c.offsetParent); if (ref) desde = ref.getBoundingClientRect().bottom + y - hd.offsetHeight; }");

// logo centrado en celular y 20 % más grande
if (!h.includes("@media (max-width: 767px) { .header .logo { justify-self: center; } .header .logo img { height: 48px; } }")) h = h.replace(".verfiltros, .ocultar-col { display: none; }", () => "@media (max-width: 767px) { .header .logo { justify-self: center; } .header .logo img { height: 48px; } }\n.verfiltros, .ocultar-col { display: none; }");

// ajustes para celular (movil.css): si una subida quita el enlace, vuelve
if (fs.existsSync('movil.css')) {
  const enlace = '<link rel="stylesheet" href="movil.css?v=4">';
  if (!h.includes('movil.css')) h = h.replace('</head>', () => enlace + '\n</head>');
  if (fs.existsSync('legal.html')) { const l = fs.readFileSync('legal.html', 'utf8'); if (!l.includes('movil.css')) fs.writeFileSync('legal.html', l.replace('</head>', () => enlace + '\n</head>')); }
}

// Centro legal: sin botón de imprimir y sin la línea naranja sobre los cuadros
if (fs.existsSync('legal.html')) {
  const antes = fs.readFileSync('legal.html', 'utf8');
  let l = antes.replace(/[ \t]*<button[^>]*onclick="print\(\)"[^>]*>[^<]*<\/button>\r?\n?/g, '').replace('border-top:3px solid var(--orange);padding:14px', 'padding:14px');
  // «Volver al índice» tiene que subir también en computador
  l = l.replace("document.addEventListener('click', function (e) { var a = e.target.closest('a[href=\"#indice\"]'); if (a) idx.open = true; });", () => "// en computador el índice va fijo al lado y el enlace solo no movía la página: se sube hasta donde empieza\n  document.addEventListener('click', function (e) { if (!e.target.closest('a[href=\"#indice\"]')) return; e.preventDefault(); idx.open = true; idx.scrollTop = 0; idx.parentElement.scrollIntoView(); });");
  // adjuntar fotos, videos y documentos en la PQR
  l = l.replace(/adjuntos\.js\?v=[12]"/, 'adjuntos.js?v=3"');
  if (fs.existsSync('adjuntos.js') && !l.includes('adjuntos.js')) l = l.replace('</body>', () => '<script src="adjuntos.js?v=3"></script>\n</body>');
  if (l !== antes) fs.writeFileSync('legal.html', l);
}

// al salir del Centro legal la tienda abre arriba, en Inicio
if (fs.existsSync('volver.js')) {
  const enlace = '<script src="volver.js?v=1"></script>';
  const poner = (t) => { if (t.includes('volver.js')) return t; const k = t.lastIndexOf('</body>'); return k < 0 ? t : t.slice(0, k) + enlace + '\n' + t.slice(k); };
  h = poner(h);
  if (fs.existsSync('legal.html')) { const l = fs.readFileSync('legal.html', 'utf8'), n = poner(l); if (n !== l) fs.writeFileSync('legal.html', n); }
}

// la letra va guardada en la tienda: si una subida vuelve a pedirla a Google, la página se frena
if (fs.existsSync('assets/fuentes/letra.html')) h = h
  .replace(/<link rel="preconnect" href="https:\/\/fonts\.(googleapis|gstatic)\.com"[^>]*>\r?\n/g, '')
  .replace(/<link\b[^>]*href="https:\/\/fonts\.googleapis\.com\/css2\?family=Plus\+Jakarta[^>]*>/, () => fs.readFileSync('assets/fuentes/letra.html', 'utf8').trim());

// proveedores estratégicos y marca propia cierran la página de inicio (en Tienda el orden lo pone el estilo)
{
  const a = h.indexOf('  <section class="sec" id="marcas"'), b = h.indexOf('</section>', a) + '</section>'.length, fin = h.indexOf('</main>', a);
  if (a >= 0 && fin > b && h.slice(b, fin).trim()) {
    const salto = h.includes('\r\n') ? '\r\n' : '\n', bloque = h.slice(a, b), resto = h.slice(0, a) + h.slice(b).replace(/^(\r?\n){1,2}/, '');
    const m = resto.indexOf('</main>', a);
    h = resto.slice(0, m) + salto + bloque + salto + resto.slice(m);
  }
}
// en Inicio no van filas de productos por categoría
h = h.replace(/const DEST = \['[^\]]*\]\.filter\(c => CAT\[c\]\);/, 'const DEST = [];   // en Inicio no van filas de productos por categoría');
// tarjetas del inicio con foto de fondo: si una subida trae las de antes, vuelven (copia en .github/tarjetas.html)
{
  const vieja = /<a class="promo promo--a"(?:(?!<\/a>)[\s\S])*?cat-proteccion-640\.webp[\s\S]*?<\/a>/;
  if (vieja.test(h) && fs.existsSync('.github/tarjetas.html') && fs.existsSync('assets/promo-tablero-640.webp')) {
    const [, estilos, ...tres] = fs.readFileSync('.github/tarjetas.html', 'utf8').replace(/\r\n/g, '\n').split(/<!-- (?:estilos|tarjeta [abc]) -->\n/);
    ['a', 'b', 'c'].forEach((c, n) => { h = h.replace(new RegExp('<a class="promo promo--' + c + '"[\\s\\S]*?</a>'), () => tres[n].trim().split('\n').join(nl)); });
    if (!h.includes('promo.promo--a img')) poner('promo.promo--a img', /\.promo--a img \{ width: 58%; \}\r?\n/, (m) => m + estilos.split('\n').join(nl), 'los estilos de las tarjetas');
  }
}
// las tres tarjetas con foto van debajo del carrusel de categorías, donde estaban las cuatro de «Compre por línea»
{
  const cuatro = /[ \t]*<section class="icards"[\s\S]*?<\/section>/;
  const tres = /[ \t]*<section class="sec[^"]*" aria-label="Líneas de producto">[\s\S]*?<\/section>(\r?\n){0,2}/;
  const t = h.match(tres);
  if (t && cuatro.test(h)) {
    h = h.replace(tres, '');
    h = h.replace(cuatro, () => t[0].trimEnd().replace('<section class="sec"', '<section class="sec sec--promos"'));
  }
  h = h.replace(/([ \t]*\/\* -+ tarjetas de imagen del inicio -+ \*\/\r?\n)?[ \t]*const ICARDS = \[[\s\S]*?\$\('#icards'\)\.innerHTML = [^\n]*\n/, '');
  if (!h.includes('.sec.sec--promos {')) h = h.replace('.promos { display: grid;', (m) => '.sec.sec--promos { padding: 18px 0 0; }' + (h.includes('\r\n') ? '\r\n' : '\n') + m);
}
// las tres tarjetas con foto abren la Tienda en su categoría (no el catálogo del Inicio)
for (const [c, cat] of [['a', 'Protección y tableros'], ['b', 'Iluminación'], ['c', 'Canalización']]) {
  h = h.replace('<a class="promo promo--' + c + '" href="#catalogo" data-cat="' + cat + '">', () => '<a class="promo promo--' + c + '" href="?tienda&amp;cat=' + encodeURIComponent(cat) + '">');
}
// en computador las tres tarjetas con foto son más anchas que el resto (misma altura)
if (!h.includes('.wrap.promos {')) h = h.replace('.promos { display: grid;', (m) => '@media (min-width: 1181px) { .wrap.promos { max-width: 1520px; } }' + (h.includes('\r\n') ? '\r\n' : '\n') + m);
// zoom acercado: la foto del producto, la ventana de compra y los botones flotantes no tapan nada
if (!h.includes('id="zoom-cerca"')) h = h.replace('</head>', () => ["<style id=\"zoom-cerca\">","/* con el zoom acercado la ventana queda bajita: nada debe quedar tapado ni aplastado */","@media (min-width: 901px) and (max-height: 820px) { .gal__main { width: min(100%, max(260px, calc(100vh - 200px))); justify-self: center; } }","@media (max-height: 560px) {","  html body .vc { overflow-y: auto; }","  html body .vc .vc__close { position: sticky; top: 8px; right: auto; width: 44px; height: 44px; margin: 8px 8px -52px auto; }","  html body .vc__in { height: auto; grid-template-rows: none; }","  html body .vc__scroll { flex: none; overflow: visible; }","}","@media (max-height: 420px) and (max-width: 767px) {","  html body .wa-float { width: 44px; height: 44px; right: 10px; bottom: 10px; }","  html body .wa-float svg { width: 26px; height: 26px; }","  html body .cart-float, html body .cart-float[hidden] { width: 44px; height: 44px; right: 62px; bottom: 10px; }","  html body .toast { bottom: 64px; }","}","/* el menú de idiomas abierto queda por encima de los botones flotantes */","html body header:has(.i18n__menu:not([hidden])) { z-index: 61; }","</style>"].concat('</head>').join(h.includes('\r\n') ? '\r\n' : '\n'));
// franja de ventajas: iconos acordes al texto, sin recuadros y centrada
if (!h.includes('id="ventajas-centradas"')) {
  const ico = ["<path d=\"M3.5 12.6V4.5a1 1 0 0 1 1-1h8.1l8.4 8.4a1.2 1.2 0 0 1 0 1.7l-7.4 7.4a1.2 1.2 0 0 1-1.7 0z\"/><circle cx=\"7.6\" cy=\"7.6\" r=\"1.1\"/><path class=\"a\" d=\"M15.3 11.3c-.4-.7-1.1-1-1.9-1-1.1 0-1.9.6-1.9 1.5 0 2 3.9 1.1 3.9 3.1 0 .9-.9 1.6-2 1.6-.9 0-1.7-.4-2.1-1.1M13.4 9.200v1.100M13.400 16.500v1.100\"/>","<path d=\"M2.5 18.5h19M4.5 18.5v-3a7.5 7.5 0 0 1 15 0v3\"/><path class=\"a\" d=\"M9.5 8.6V6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2.600M9.500 8.600V12M14.500 8.600V12\"/>","<path d=\"M3.5 20.5l1.3-4.4a8.700 8.700 0 1 1 3.200 3.2z\"/><path class=\"a\" d=\"M8.900 8.200c.3-.6 1-.7 1.400-.3l1.100 1.9-.8 1.1c.7 1.400 1.800 2.500 3.200 3.200l1.1-.9 1.9 1c.4.3.3 1.100-.2 1.500-.8.8-2 .9-3.400.3-2.200-.9-4.100-2.800-4.900-5-.4-1.200-.1-2.200.6-2.800z\"/>","<path d=\"M3 17.5V10a6.500 6.500 0 0 1 13 0v7.500z\"/><circle cx=\"9.5\" cy=\"10.5\" r=\"2.4\"/><path class=\"a\" d=\"M16 14h5v3.500h-5M18.500 14v1.600M21 13v5.500\"/>"];
  let i = 0;
  h = h.replace(/(<svg class="perk__svg"[^>]*>)[\s\S]*?(<\/svg>)/g, (m, x, y) => ico[i] ? x + ico[i++] + y : m);
  h = h.replace('</head>', () => ["<style id=\"ventajas-centradas\">","/* franja de ventajas sin recuadro, centrada bajo las tarjetas y a media distancia del título siguiente */","html body .perks { padding: 40px 0; }","@media (min-width: 1181px) { html body .perks .wrap { max-width: 1520px; } }","html body .perks__row { background: none; box-shadow: none; border-radius: 0; }","html body .perks__row .perk { flex-direction: column; justify-content: flex-start; text-align: center; gap: 10px; padding: 0 16px; border: 0; }","html body .perk__svg { width: 44px; height: 44px; stroke-width: 1.5; }","html body .perks + #shelves:empty + .sec { padding-top: 0; }","@media (max-width: 1023px) { html body .perks__row { row-gap: 28px; } }","@media (max-width: 767px) { html body .perks { padding: 28px 0; } }","</style>"].concat('</head>').join(h.includes('\r\n') ? '\r\n' : '\n'));
}
// título de marcas centrado; en la Tienda el buscador se oculta solo al pasar el carrusel de categorías
if (!h.includes('id="titulo-marcas"')) h = h.replace('</head>', () => ["<style id=\"titulo-marcas\">","/* «Marcas que distribuimos»: título centrado y en mayúsculas */","html body .sec__head:has(#b4-h) { justify-content: center; text-align: center; padding-inline: 0; gap: 0; } html body .sec__head:has(#b4-h) { display: block; } html body .sec__head:has(#b4-h) > div { width: 100%; max-width: none; margin: 0; padding: 0; }","html body h2#b4-h { text-transform: uppercase; font-weight: 400 !important; line-height: 1.15; }","html body h2#b4-h::after { content: \"\"; display: block; width: 64px; height: 4px; border-radius: 2px; background: var(--orange); margin: 10px auto 0; }","</style>"].concat('</head>').join(h.includes('\r\n') ? '\r\n' : '\n'));
if (!h.includes('const carrusel =')) h = h.replace(/^([ \t]*)if \(y < desde \|\| \(hd\.contains/m, (m, s) => s + "const carrusel = document.documentElement.classList.contains('is-tienda') && document.querySelector('.cats-first'); if (carrusel && carrusel.offsetHeight) desde = carrusel.getBoundingClientRect().bottom + y - hd.offsetHeight;" + (h.includes('\r\n') ? '\r\n' : '\n') + m);
// en Inicio el buscador se oculta al pasar las tarjetas de líneas de producto (canalización)
if (!h.includes('const lineas =')) h = h.replace(/^([ \t]*)if \(y < desde \|\| \(hd\.contains/m, (m, s) => s + "const lineas = !document.documentElement.classList.contains('is-tienda') && document.querySelector('.promos'); if (lineas && lineas.offsetHeight) desde = lineas.getBoundingClientRect().bottom + y - hd.offsetHeight;" + (h.includes('\r\n') ? '\r\n' : '\n') + m);
// adornos del Carnaval de Barranquilla (se quitan solos después del martes de Carnaval)
if (!h.includes('carnaval.js')) h = h.replace('<body>', () => '<body>' + (h.includes('\r\n') ? '\r\n' : '\n') + '<script src="carnaval.js?v=14"></script>');
h = h.replace(/<script src="carnaval\.js\?v=\d+"><\/script>/, '<script src="carnaval.js?v=14"></script>');
// Mantener el diseño de «Marcas que distribuimos» y sus imágenes.
{
  const ruta = '.github/colecciones-marcas.json';
  if (fs.existsSync(ruta)) {
    const colecciones = JSON.parse(fs.readFileSync(ruta, 'utf8'));
    if (!h.includes('id="colecciones-marcas-redesign"')) h = h.replace('</head>', () => colecciones.css + nl + '</head>');
    if (!h.includes('assets/colecciones/${lg}.webp')) {
      h = h.replace(/  const B4 = [^\n]*\r?\n[ \t]*\$\('#b4'\)\.innerHTML = [^\n]*/, () => colecciones.js);
    }
  }
}
fs.writeFileSync('index.html', h);
