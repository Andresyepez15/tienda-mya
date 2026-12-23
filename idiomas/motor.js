/* Traduce los nombres de los productos por términos (no palabra por palabra), con el glosario de idiomas/nombres-xx.js.
   Los productos nuevos se traducen solos; marcas, referencias y medidas se dejan como están. */
(function (raiz) {
  const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const piezas = (s) => String(s).match(/\s+|\p{L}+|\p{N}+|[^\s\p{L}\p{N}]/gu) || [];
  const solidas = (s) => piezas(s).filter((p) => p.trim()).map(norm);
  const CJK = /([\u3000-\u9fff\uff00-\uffef]) +(?=[\u3000-\u9fff\uff00-\uffef])/g;
  // glosario: filas [español, traducción, clase (H nombre, C color, A adjetivo, P otra frase), 'f' si es femenino]
  raiz.MotorNombres = (idioma, filas, marcas) => {
    const indice = new Map();
    const meter = (es, tr, clase, genero) => {
      const k = solidas(es);
      if (!k.length) return;
      if (!indice.has(k[0])) indice.set(k[0], []);
      indice.get(k[0]).push({ k, tr, clase, genero });
    };
    filas.forEach((f) => meter(...f));
    marcas.forEach((m) => meter(m, null, 'B'));
    indice.forEach((l) => l.sort((a, b) => b.k.length - a.k.length));
    const antepone = idioma === 'en' || idioma === 'zh'; // el color y el adjetivo van antes del nombre
    return (nombre) => {
      const p = piezas(nombre);
      const s = []; // posiciones de las piezas que no son espacios
      p.forEach((x, i) => { if (x.trim()) s.push(i); });
      const n = s.map((i) => norm(p[i]));
      const partes = [];
      let genero = '';
      for (let i = 0; i < s.length;) {
        // pegado a un número es parte de una referencia (RJ45, DL41): no se traduce
        const lista = (indice.get(n[i]) || []).filter((e) => e.k.every((w, j) => n[i + j] === w) &&
          !(/\p{L}$/u.test(e.k[e.k.length - 1]) && /^\d/.test(p[s[i + e.k.length - 1] + 1] || '')));
        const largo = lista.length ? lista[0].k.length : 0;
        const iguales = lista.filter((e) => e.k.length === largo);
        // al principio manda el nombre del producto; después, la frase o el adjetivo
        const e = iguales.find((x) => x.clase === 'B') || iguales.find((x) => (x.clase === 'H') === (i === 0)) || iguales[0];
        const ini = s[i], fin = e ? s[i + largo - 1] : ini;
        const espacio = ini > 0 && !p[ini - 1].trim() ? ' ' : '';
        let t = p.slice(ini, fin + 1).join('');
        if (e && e.tr !== null) {
          const [m, f] = e.tr.includes('/') && (e.clase === 'C' || e.clase === 'A') ? e.tr.split('/') : [e.tr];
          t = genero === 'f' && f ? f : m;
          if (e.tr === '-') t = '';
        }
        if (i === 0 && e && e.clase === 'H') genero = e.genero || '';
        partes.push({ t, espacio, clase: e ? e.clase : '' });
        i += e ? largo : 1;
      }
      if (antepone && partes.length > 1 && partes[0].clase === 'H') {
        let j = 1;
        while (j < partes.length && partes[j].espacio && (partes[j].clase === 'C' || partes[j].clase === 'A')) j++;
        if (j > 1) {
          const delante = partes.splice(1, j - 1);
          partes[0].espacio = ' ';
          partes.unshift(...delante);
        }
      }
      let r = '', pegar = false;
      partes.forEach((x) => {
        if (!x.t) { pegar = pegar || !!x.espacio; return; }
        r += (r && (x.espacio || pegar) ? ' ' : '') + x.t;
        pegar = false;
      });
      if (idioma === 'zh') r = r.replace(CJK, '$1');
      return r.charAt(0).toUpperCase() + r.slice(1);
    };
  };

  /* Fichas técnicas: se traducen frase por frase. En cada frase el nombre del producto, la marca y las
     cifras se reemplazan por huecos, así una misma traducción sirve para muchos productos.
     Una frase que no esté (producto o ficha nueva) se queda en español. */
  raiz.MotorFichas = (marcas) => {
    const reMarca = new RegExp('(?<![\\p{L}\\d])(' + marcas.slice().sort((a, b) => b.length - a.length)
      .map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![\\p{L}\\d])', 'gu');
    const partir = (t) => String(t).split(/(?<=[.!?:;])\s+/);
    const clave = (frase, nombre) => {
      const marca = [], cifra = [];
      let s = frase.replace(/#/g, '№');
      if (nombre) s = s.split(nombre).join('{N}');
      s = s.replace(reMarca, (m) => { marca.push(m); return '{B}'; })
        .replace(/\d+([.,]\d+)*/g, (m) => { cifra.push(m); return '#'; }).trim();
      return { s, marca, cifra };
    };
    // {N} nombre, {B} marcas y # cifras en su orden; {#2} pide la segunda cifra cuando el idioma cambia el orden
    const llenar = (tr, k, nombreTraducido) => {
      let m = 0, c = 0;
      return tr.replace(/\{N\}|\{B\}|\{#(\d)\}|#/g, (h, n) => h === '{N}' ? nombreTraducido : h === '{B}' ? k.marca[m++] : n ? k.cifra[n - 1] : k.cifra[c++]).replace(/№/g, '#');
    };
    return { partir, clave, llenar };
  };
})(typeof window !== 'undefined' ? window : module.exports);
