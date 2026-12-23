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
  (m) => m + nl + '<script src="sinonimos.js?v=5"></script>', 'la carga de scripts');

// arreglo de la ventana de compra (ventana.js)
if (fs.existsSync('ventana.js')) poner('src="ventana.js', /<script src="sinonimos\.js[^"]*"><\/script>/,
  (m) => m + nl + '<script src="ventana.js?v=1"></script>', 'la carga de scripts');

// estilo de botones e iconos (estilo.js)
if (fs.existsSync('estilo.js')) poner('src="estilo.js', /<script src="sinonimos\.js[^"]*"><\/script>/,
  (m) => m + nl + '<script src="estilo.js?v=1"></script>', 'la carga de scripts');

// datos de la empresa, IVA y textos legales (legal.js, legal.html)
h = h.replace("whatsapp: '',", "whatsapp: '573018704924',")
  .replace("telefono: '',", "telefono: '301 870 4924',")
  .replace("correo: '',", "correo: 'electricoseingenierias@hotmail.com',")
  .replace("direccion: 'Barranquilla, Atlántico',", "direccion: 'Calle 5 #10-01, Guamal, Magdalena',")
  .split('IVA según aplique').join('IVA incluido');
if (fs.existsSync('legal.js')) poner('src="legal.js', /<script src="sinonimos\.js[^"]*"><\/script>/,
  (m) => m + nl + '<script defer src="legal.js?v=1"></script>', 'la carga de scripts');

poner('window.apodos.plan', /const tokens = \(q\) => norm\(q\)\.split\(\/\\s\+\/\)\.filter\(Boolean\);/,
  () => "// t.ap: nombres populares (sinonimos.js); amplía los resultados sin quitar ninguno" + nl +
    "  const tokens = (q) => { const t = norm(q).split(/\\s+/).filter(Boolean); t.ap = window.apodos ? window.apodos.plan(q) : null; return t; };",
  'la función tokens');

poner('ap.va(i)', /for \(const t of toks\) \{ if \(!i\._s\.includes\(t\)\) return -1; (s \+= [^\r\n]*?;) \}/,
  (m, suma) => "for (const t of toks) { if (!i._s.includes(t)) { s = -1; break; } " + suma + " }" + nl +
    "    const ap = toks.ap;" + nl +
    "    if (ap && ap.va(i) && ap.resto.every((t) => i._s.includes(t))) s = Math.max(s, 2 * ap.frases + ap.resto.length);" + nl +
    "    if (s < 0) return -1;",
  'la función score');

// letra de la tienda: Plus Jakarta Sans (si una subida trae las letras anteriores, se cambian otra vez)
h = h.replace('family=Libre+Franklin:wght@300..900&family=Source+Serif+4:opsz,wght@8..60,400..700', 'family=Plus+Jakarta+Sans:wght@300..800')
  .replace('--font-t: "Source Serif 4", Georgia, "Times New Roman", serif;', '--font-t: "Plus Jakarta Sans", system-ui, sans-serif;')
  .replace('--font: "Libre Franklin", ', '--font: "Plus Jakarta Sans", ')
  // nombres de productos sin negrilla
  .replace('.card__name { font-size: 14.5px; font-weight: 600;', '.card__name { font-size: 14.5px; font-weight: 400;');

fs.writeFileSync('index.html', h);
