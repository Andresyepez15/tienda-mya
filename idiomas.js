/* Cambio de idioma de la tienda. El español es el original; los demás salen de idiomas/xx.js.
   Va en un archivo aparte para que siga funcionando si se sube otra versión de index.html.
   Los nombres de productos se traducen por términos (idiomas/motor.js); las marcas y las referencias no.
   El mensaje a la tienda sale en español. */
(function () {
  'use strict';
  const VERSION_DATOS = 10;
  // código: [nombre propio, nombre en español, etiqueta lang]
  const IDIOMAS = { es: ['Español', 'español', 'es'], en: ['English', 'inglés', 'en'], pt: ['Português', 'portugués', 'pt'], fr: ['Français', 'francés', 'fr'],
    it: ['Italiano', 'italiano', 'it'], de: ['Deutsch', 'alemán', 'de'], zh: ['中文', 'chino', 'zh-Hans'] };
  const SUGERENCIA = {
    en: ['This store is available in English.', 'View in English', 'Keep Spanish'],
    pt: ['Esta loja está disponível em português.', 'Ver em português', 'Continuar em espanhol'],
    fr: ['Cette boutique est disponible en français.', 'Voir en français', 'Rester en espagnol'],
    it: ['Questo negozio è disponibile in italiano.', 'Vedi in italiano', 'Resta in spagnolo'],
    de: ['Diesen Shop gibt es auch auf Deutsch.', 'Auf Deutsch ansehen', 'Auf Spanisch bleiben'],
    zh: ['本店提供中文版。', '查看中文版', '继续使用西班牙语'],
  };
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } };
  const leer = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };

  const pedido = new URLSearchParams(location.search).get('lang');
  if (IDIOMAS.hasOwnProperty(pedido)) guardar('M&A-idioma', pedido);
  const elegido = IDIOMAS.hasOwnProperty(pedido) ? pedido : leer('M&A-idioma');
  const L = IDIOMAS.hasOwnProperty(elegido) ? elegido : 'es';
  const esLegal = /legal\.html$/.test(location.pathname);
  const raiz = document.documentElement;

  if (L !== 'es') {
    if (!esLegal) raiz.lang = IDIOMAS[L][2];
    raiz.classList.add('i18n-wait');
    setTimeout(() => raiz.classList.remove('i18n-wait'), 3000);
    document.write('<style>html.i18n-wait body{visibility:hidden}</style>' + [L, 'motor', 'nombres-' + L, 'fichas-' + L].concat(esLegal ? ['legal-' + L] : [])
      .map((n) => '<script src="idiomas/' + n + '.js?v=' + VERSION_DATOS + '"><\/script>').join(''));
  }

  /* ---------- fichas técnicas: solo se carga el idioma elegido y llegan ya traducidas a la página ---------- */
  if (L !== 'es') {
    let fichas;
    Object.defineProperty(window, 'FICHAS', { configurable: true, enumerable: true, get: () => fichas, set: (v) => {
      try { fichas = traducirFichas(v); } catch (e) { fichas = v; console.error(e); }
    } });
  }
  const traducirFichas = (todas) => {
    if (!dic && !armarDiccionario()) return todas;
    const T = window.IDIOMA_FICHAS;
    if (!T || !window.MotorFichas) return todas;
    const productos = new Map((window.CATALOGO || []).filter(Boolean).map((i) => [String(i.id), i]));
    const M = window.MotorFichas([...new Set([...productos.values()].map((i) => i.b).filter(Boolean))]);
    const hecha = {};
    Object.keys(todas).forEach((id) => {
      const nombre = (productos.get(id) || {}).n;
      const traducido = nombre ? dic.get(nombre.replace(/\s+/g, ' ').trim()) || nombre : '';
      const frase = (s) => {
        const directa = dic.get(s);
        if (directa) return directa;
        const k = M.clave(s, nombre);
        return T[k.s] ? M.llenar(T[k.s], k, traducido) : s;
      };
      const t = (v) => Array.isArray(v) ? v.map(t) : typeof v !== 'string' ? v : M.partir(v).map(frase).join(L === 'zh' ? '' : ' ');
      const F = Object.assign({}, todas[id]);
      ['intro', 'usos', 'instal', 'empaque', 'nota'].forEach((k) => { if (F[k]) F[k] = t(F[k]); });
      // las etiquetas que la tienda usa para filtrar se dejan como están
      const fija = /^(Referencia|Marca|Tipo de producto|Unidad de venta)$/;
      if (F.g) F.g = F.g.map(([g, filas]) => [t(g), filas.map(([a, b]) => fija.test(a) ? [a, b] : [t(a), t(b)])]);
      if (F.doc) F.doc = F.doc.map(([nom, url]) => [t(nom), url]);
      hecha[id] = F;
    });
    return hecha;
  };

  /* ---------- buscador: palabras de otros idiomas → las del catálogo ---------- */
  const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  // inglés que no choca con palabras en español: sirve aunque la tienda esté en español
  const INGLES = {
    'circuit breaker': 'breaker', 'breaker box': 'tablero', 'distribution board': 'tablero', 'electrical panel': 'tablero', 'light bulb': 'bombillo', bulb: 'bombillo', lamp: 'lampara',
    'copper wire': 'cobre', wire: 'alambre', 'ground rod': 'varilla tierra', ground: 'tierra', copper: 'cobre', aluminum: 'aluminio', aluminium: 'aluminio',
    switch: 'interruptor', outlet: 'toma', socket: 'toma', 'wall plate': 'tapa', plug: 'clavija', 'extension cord': 'extension', 'power strip': 'multitoma',
    floodlight: 'reflector', 'flood light': 'reflector', 'led strip': 'cinta led', 'insulating tape': 'cinta aislante', 'electrical tape': 'cinta aislante', tape: 'cinta',
    pipe: 'tubo', tube: 'tubo', box: 'caja', fuse: 'fusible', transformer: 'transformador', meter: 'medidor', 'exhaust fan': 'extractor', fan: 'ventilador',
    capacitor: 'capacitor', insulator: 'aislador', connector: 'conector', lug: 'terminal', relay: 'rele', contactor: 'contactor', timer: 'temporizador',
    'motion sensor': 'sensor movimiento', photocell: 'fotocelda', battery: 'bateria', doorbell: 'timbre', siren: 'sirena', 'push button': 'pulsador',
    trunking: 'canaleta', conduit: 'tubo', clamp: 'abrazadera', 'cable tie': 'amarre', anchor: 'chazo', screw: 'tornillo', nut: 'tuerca', washer: 'arandela',
    'drill bit': 'broca', drill: 'broca', welding: 'soldadura', glue: 'pegante', foam: 'espuma', chain: 'cadena', hose: 'manguera', bearing: 'rodamiento',
    emergency: 'emergencia', 'lightning arrester': 'pararrayo', 'surge protector': 'protector', spotlight: 'bala', sconce: 'aplique',
    white: 'blanco', black: 'negro', yellow: 'amarillo', blue: 'azul', green: 'verde',
  };
  // solo con la tienda en inglés, porque en español significan otra cosa
  const SOLO_INGLES = { red: 'rojo' };
  const VACIAS = new Set(['for', 'of', 'the', 'and', 'with', 'de', 'des', 'du', 'pour', 'avec', 'et', 'di', 'da', 'per', 'con', 'para', 'com', 'e', 'fur', 'von', 'mit', 'und', '的']);
  let buscadores = null;
  const armarBuscadores = () => {
    // errores muy comunes en chino (mismo sonido, otro carácter)
    if (L === 'zh') Object.assign(INGLES, { '灯炮': 'bombillo', '电泡': 'bombillo' });
    const todo = Object.assign({}, INGLES, L === 'en' ? SOLO_INGLES : null, window.IDIOMA_DATOS && window.IDIOMA_DATOS.buscar);
    const mapa = new Map(Object.entries(todo).map(([k, v]) => [norm(k), v]));
    const claves = [...mapa.keys()].sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const han = claves.filter((k) => /[\u3400-\u9fff]/.test(k)), latinas = claves.filter((k) => !/[\u3400-\u9fff]/.test(k));
    buscadores = { mapa,
      latin: new RegExp('(?<![a-z0-9ß])(' + latinas.join('|') + ')(?:s|es|n|e)?(?![a-z0-9ß])', 'g'),
      han: han.length ? new RegExp('(' + han.join('|') + ')', 'g') : null };
  };
  const alEspanol = (q) => {
    if (!buscadores) armarBuscadores();
    let cambio = false;
    const poner = (m, k) => { const v = buscadores.mapa.get(k); if (v !== k) cambio = true; return ' ' + v + ' '; };
    let s = norm(q);
    if (buscadores.han) s = s.replace(buscadores.han, poner);
    s = s.replace(buscadores.latin, poner);
    return cambio ? s.split(/\s+/).filter((t) => t && !VACIAS.has(t)) : null;
  };
  // el buscador (sinonimos.js) pide aquí la traducción de lo que se escribe y las palabras que puede corregir
  window.aEspanol = alEspanol;
  window.palabrasExtra = () => { if (!buscadores) armarBuscadores(); return [...buscadores.mapa.keys(), ...(window.IDIOMA_NOMBRES || []).map((f) => norm(f[1]))]; };

  /* ---------- traducción de lo que se ve ---------- */
  let dic = null, plantillas = [];
  const memo = new Map();
  const armarDiccionario = () => {
    const D = window.IDIOMA_DATOS;
    if (dic) return true;
    if (!D) return false;
    dic = new Map(Object.entries(D.d));
    plantillas = D.t.map(([es, tr]) => {
      const marcas = [];
      let fijo = 0;
      const re = es.split(/(\{[#*=L]\})/).map((p) => {
        const m = /^\{([#*=L])\}$/.exec(p);
        if (!m) { fijo += p.length; return p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
        marcas.push(m[1]);
        return m[1] === '#' ? '(\\d[\\d.,]*)' : '(.+?)';
      }).join('');
      return { re: new RegExp('^' + re + '$'), marcas, tr, fijo };
    }).sort((a, b) => b.fijo - a.fijo);
    traducirNombres();
    window.tx = (s) => traducir(String(s).replace(/\s+/g, ' ').trim()) || s;
    if (L === 'zh') window.pdfImg = pdfImagen;
    return true;
  };
  // nombres de productos: se muestran traducidos y el buscador los encuentra en los dos idiomas
  const traducirNombres = () => {
    const G = window.IDIOMA_NOMBRES, productos = (window.CATALOGO || []).filter(Boolean);
    if (!G || !window.MotorNombres) return;
    const nombre = window.MotorNombres(L, G, [...new Set(productos.map((i) => i.b).filter(Boolean))]);
    productos.forEach((i) => {
      const t = nombre(i.n);
      dic.set(i.n.replace(/\s+/g, ' ').trim(), t);
      if (i._s) i._s += ' ' + norm(t);
    });
  };
  const traducir = (x) => {
    if (dic.has(x)) return dic.get(x);
    if (memo.has(x)) return memo.get(x);
    memo.set(x, null);
    const r = componer(x);
    memo.set(x, r);
    return r;
  };
  const componer = (x) => {
    for (const p of plantillas) {
      const m = p.re.exec(x);
      if (!m) continue;
      let vale = true;
      const partes = p.marcas.map((tipo, n) => {
        const v = m[n + 1];
        if (tipo === 'L') return v.split(', ').map((s) => traducir(s) || s).join(L === 'zh' ? '、' : ', ');
        const t = traducir(v);
        if (tipo === '=' && !t) vale = false;
        return t || v;
      });
      if (vale) return p.tr.replace(/\{(\d)\}/g, (_, n) => partes[n - 1]);
    }
    if (x.endsWith(':') && dic.has(x.slice(0, -1))) return dic.get(x.slice(0, -1)) + ':';
    const frases = x.split(/(?<=[.!?])\s+/);
    if (frases.length > 1) {
      const t = frases.map(traducir);
      if (t.every(Boolean)) return t.join(L === 'zh' ? '' : ' ');
    }
    if (x.includes(' | ')) {
      const [primera, ...resto] = x.split(' | '), p = traducir(primera);
      if (p) return [p, ...resto].join(' | ');
    }
    if (x.includes(' · ')) {
      const partes = x.split(' · '), t = partes.map(traducir);
      if (t.some(Boolean)) return partes.map((s, n) => t[n] || s).join(' · ');
    }
    return null;
  };

  const pdfImagen = (s, x, y, tam, negrilla, color) => {
    const escala = 4, c = document.createElement('canvas'), g = c.getContext('2d');
    const letra = (negrilla ? 'bold ' : '') + tam * escala + 'px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
    g.font = letra;
    const w = Math.ceil(g.measureText(s).width) || 1, h = Math.ceil(tam * escala * 1.35);
    c.width = w; c.height = h; g.font = letra; g.textBaseline = 'alphabetic'; g.fillText(s, 0, tam * escala);
    const a = g.getImageData(0, 0, w, h).data, ancho = Math.ceil(w / 8);
    let hex = '';
    for (let f = 0; f < h; f++) for (let b = 0; b < ancho; b++) {
      let byte = 0;
      for (let k = 0; k < 8; k++) if (b * 8 + k < w && a[(f * w + b * 8 + k) * 4 + 3] > 110) byte |= 128 >> k;
      hex += (byte < 16 ? '0' : '') + byte.toString(16);
    }
    return 'q ' + color + ' rg ' + (w / escala).toFixed(2) + ' 0 0 ' + (h / escala).toFixed(2) + ' ' + x.toFixed(1) + ' ' + (y - (h / escala - tam)).toFixed(2) +
      ' cm BI /IM true /W ' + w + ' /H ' + h + ' /BPC 1 /D [1 0] /F /AHx ID\n' + hex + '>\nEI Q';
  };

  const ATRIBUTOS = ['placeholder', 'aria-label', 'title', 'alt'];
  const puesto = new WeakMap();
  const FUERA = 'script,style,textarea,[data-no-i18n]';
  const texto = (n) => {
    if (puesto.get(n) === n.data || !n.parentElement || n.parentElement.closest(FUERA)) return;
    const limpio = n.data.replace(/\s+/g, ' ').trim();
    if (!limpio) return;
    const t = traducir(limpio);
    if (t === null || t === undefined) return;
    const nuevo = (/^\s/.test(n.data) ? ' ' : '') + t + (/\s$/.test(n.data) ? ' ' : '');
    puesto.set(n, nuevo);
    n.data = nuevo;
  };
  const atributos = (el) => {
    if (el.closest('[data-no-i18n]')) return;
    for (const a of ATRIBUTOS) {
      const v = el.getAttribute(a);
      if (!v) continue;
      const t = traducir(v.replace(/\s+/g, ' ').trim());
      if (t && t !== v) el.setAttribute(a, t);
    }
  };
  const recorrer = (nodo) => {
    if (nodo.nodeType === 3) return texto(nodo);
    if (nodo.nodeType !== 1) return;
    const w = document.createTreeWalker(nodo, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    atributos(nodo);
    for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeType === 3 ? texto(n) : atributos(n);
  };

  // avisos propios del idioma y protección de nombres frente al traductor del navegador
  const NOMBRES = '.card__brand, .card__name, .sg-n, .vc__tag, #pdp h1, .logo, [data-brand]';
  const extras = () => {
    document.querySelectorAll(NOMBRES).forEach((e) => { if (!e.hasAttribute('translate')) e.setAttribute('translate', 'no'); });
    if (L === 'es') return;
    const ok = document.getElementById('legal-ok');
    if (ok && !document.querySelector('.i18n-oficial')) ok.closest('label').insertAdjacentHTML('afterend', '<p class="i18n-oficial">La versión en español es la oficial.</p>');
  };

  /* ---------- botón, menú y sugerencia ---------- */
  const GLOBO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9S14.500 18.400 12 21c-2.500-2.600-3.700-5.600-3.700-9S9.500 5.600 12 3z"/></svg>';
  const cambiar = (l) => {
    guardar('M&A-idioma', l);
    const u = new URL(location.href);
    u.searchParams.delete('lang');
    // el Centro legal se vuelve a abrir desde arriba, no en la sección donde se estaba
    if (esLegal) { u.hash = ''; try { history.scrollRestoration = 'manual'; history.replaceState(history.state, '', u.href); } catch (e) {} location.reload(); return; }
    if (u.href === location.href) location.reload(); else location.replace(u.href);
  };
  const selector = (donde, antes) => {
    const d = document.createElement('div');
    d.className = 'i18n';
    d.innerHTML = '<button type="button" class="i18n__btn" aria-haspopup="true" aria-expanded="false" aria-label="Cambiar de idioma" title="Cambiar de idioma">' + GLOBO +
      '<span data-no-i18n>' + L.toUpperCase() + '</span></button><div class="i18n__menu" role="menu" data-no-i18n hidden>' +
      Object.entries(IDIOMAS).map(([c, [propio, , lang]]) => '<button type="button" role="menuitemradio" lang="' + lang + '" data-idioma="' + c + '" aria-checked="' + (c === L) + '">' + propio + '</button>').join('') + '</div>';
    donde.insertBefore(d, antes || null);
    const btn = d.firstElementChild, menu = d.lastElementChild;
    const abrir = (si) => {
      menu.hidden = !si; btn.setAttribute('aria-expanded', si);
      if (!si) return;
      // se abre hacia arriba si abajo no cabe
      d.classList.toggle('i18n--arriba', btn.getBoundingClientRect().bottom + menu.offsetHeight + 8 > innerHeight);
      menu.querySelector('[aria-checked="true"]').focus();
    };
    btn.addEventListener('click', () => abrir(menu.hidden));
    menu.addEventListener('click', (e) => { const b = e.target.closest('[data-idioma]'); if (b) b.dataset.idioma === L ? abrir(false) : cambiar(b.dataset.idioma); });
    d.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) { e.stopPropagation(); abrir(false); btn.focus(); }
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !menu.hidden) {
        e.preventDefault();
        const b = [...menu.children], n = b.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1);
        b[(n + b.length) % b.length].focus();
      }
    });
    document.addEventListener('click', (e) => { if (!d.contains(e.target)) abrir(false); });
    d.addEventListener('focusout', (e) => { if (e.relatedTarget && !d.contains(e.relatedTarget)) abrir(false); });
  };
  const sugerir = () => {
    if (leer('M&A-idioma') || pedido) return;
    const propio = (navigator.languages || [navigator.language || 'es']).map((l) => String(l).slice(0, 2).toLowerCase()).find((l) => IDIOMAS.hasOwnProperty(l));
    if (!propio || propio === 'es') return;
    const [frase, si, no] = SUGERENCIA[propio];
    const d = document.createElement('div');
    d.className = 'i18n-sug'; d.lang = IDIOMAS[propio][2]; d.setAttribute('data-no-i18n', ''); d.setAttribute('role', 'region'); d.setAttribute('aria-label', IDIOMAS[propio][0]);
    d.innerHTML = '<p>' + frase + '</p><button type="button" data-si>' + si + '</button><button type="button" data-no>' + no + '</button>';
    d.addEventListener('click', (e) => {
      if (e.target.closest('[data-si]')) cambiar(propio);
      else if (e.target.closest('[data-no]')) { guardar('M&A-idioma', 'es'); d.remove(); }
    });
    document.body.prepend(d);
  };

  const estilos = () => {
    const css = document.createElement('style');
    css.textContent = `
.i18n{position:relative;display:inline-block}
.i18n__btn{display:inline-flex;align-items:center;gap:6px;height:44px;padding:0 10px;border:1px solid var(--line,#e2e6ee);border-radius:22px;background:#fff;color:#14181f;font:600 13px/1 var(--font,system-ui);cursor:pointer}
.i18n__btn:hover{border-color:#1f2b4d}
.i18n__menu{position:absolute;right:0;top:calc(100% + 6px);z-index:60;min-width:170px;padding:6px;background:#fff;border:1px solid #e2e6ee;border-radius:8px;box-shadow:0 12px 32px rgba(20,28,51,.18);display:grid;max-height:70vh;overflow:auto}
.i18n__menu[hidden]{display:none}
.i18n--arriba .i18n__menu{top:auto;bottom:calc(100% + 6px)}
.i18n__menu button{display:flex;justify-content:space-between;gap:16px;padding:10px 12px;border:0;border-radius:4px;background:none;color:#14181f;font:500 14px/1.2 var(--font,system-ui);text-align:left;cursor:pointer}
.i18n__menu button:hover{background:#f4f6fa}
.i18n__menu [aria-checked="true"]{font-weight:700}
.i18n__menu [aria-checked="true"]::after{content:"✓";color:#9a5400}
.footer__bottom .i18n__menu{left:0;right:auto}
.i18n-sug{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 14px;padding:10px 16px;background:#141c33;color:#fff;font-size:14px}
.i18n-sug p{margin:0}
.i18n-sug button{padding:8px 14px;border:1px solid rgba(255,255,255,.45);border-radius:4px;background:none;color:#fff;font:600 13px var(--font,system-ui);cursor:pointer}
.i18n-sug [data-si]{background:#f7941d;border-color:#f7941d;color:#141c33}
.i18n-oficial{grid-column:1/-1;margin:0;font-size:12px;color:#4a5266}
.i18n-fab{margin:0 0 10px;font-size:12.5px;color:#4a5266}
.i18n-legal{width:min(860px,calc(100% - 32px));box-sizing:border-box;margin:20px auto 0;padding:16px 20px;border:1px solid #e2e6ee;border-left:4px solid #f7941d;background:#fff;font-size:14.5px;line-height:1.55}
.top .i18n{margin-left:auto;margin-right:12px}
@media(max-width:767px){.i18n__btn{height:48px}}`;
    document.head.appendChild(css);
  };

  /* El Centro legal se traduce por bloques (idiomas/legal-xx.js). La clave es una huella del texto en español:
     si un texto cambia o es nuevo, se queda en español en vez de mostrar una traducción vieja. */
  const huella = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return h.toString(36); };
  const seguido = (s) => String(s).replace(/\s+/g, ' ').trim();
  const EN_LINEA = /^(A|B|STRONG|EM|I|BR|SPAN|SMALL|U|SUP|SUB|CODE|ABBR|MARK|BUTTON|WBR)$/;
  const SIN_TEXTO = /^(SCRIPT|STYLE|SVG|INPUT|TEXTAREA|NOSCRIPT)$/i;
  const legal = (es) => (window.IDIOMA_LEGAL || {})[huella(seguido(es))];
  // se conservan los enlaces y botones originales (con su destino y su función); solo cambia lo que dicen
  const trasplantar = (nodo, molde) => {
    const originales = [...nodo.children];
    nodo.replaceChildren(...[...molde.childNodes].map((m) => {
      if (m.nodeType !== 1) return document.createTextNode(m.textContent);
      const k = originales.findIndex((o) => o.tagName === m.tagName);
      if (k < 0) return m.cloneNode(true);
      const o = originales.splice(k, 1)[0];
      if (m.childNodes.length) trasplantar(o, m);
      return o;
    }));
  };
  const porBloques = (e) => {
    if (SIN_TEXTO.test(e.tagName) || e.matches('.i18n,#cc-main,[data-cookies-pie],.i18n-legal,.prod__l')) return;
    if (e.tagName === 'OPTION' && !e.hasAttribute('value')) e.value = e.textContent; // lo que se envía sigue en español
    if (!e.querySelector('input,select,textarea,ul,ol,p,div,li,table,h1,h2,h3,h4') && [...e.children].every((c) => EN_LINEA.test(c.tagName))) {
      const tr = legal(e.textContent);
      if (tr) { const molde = document.createElement('template'); molde.innerHTML = tr; trasplantar(e, molde.content); return; }
      if (!e.children.length) return;
    }
    e.childNodes.forEach((c) => {
      if (c.nodeType === 1) porBloques(c);
      else if (c.nodeType === 3 && c.data.trim()) { const tr = legal(c.data); if (tr) c.data = (/^\s/.test(c.data) ? ' ' : '') + tr + (/\s$/.test(c.data) ? ' ' : ''); }
    });
  };
  const legalEnOtroIdioma = () => {
    const main = document.querySelector('main');
    if (!main || !window.IDIOMA_LEGAL) return;
    raiz.lang = IDIOMAS[L][2];
    // lo que arman otros archivos de la página (adjuntos.js) pide sus textos aquí
    window.txLegal = (s) => legal(s) || s;
    const zonas = [...document.querySelectorAll('header.top, .hero, .grid, main, footer')].filter((z, k, l) => !l.some((o) => o !== z && o.contains(z)));
    zonas.forEach((z) => { porBloques(z); });
    zonas.forEach((z) => { z.setAttribute('data-no-i18n', ''); });
    document.querySelectorAll('[aria-label]').forEach((e) => { const tr = legal(e.getAttribute('aria-label')); if (tr) e.setAttribute('aria-label', tr); });
    // va por fuera de la rejilla índice + texto: dentro sería una tercera columna y aplastaría el texto
    (main.closest('.grid') || main).insertAdjacentHTML('beforebegin', '<aside class="i18n-legal" data-no-i18n lang="' + IDIOMAS[L][2] + '"><p style="margin:0">' + window.IDIOMA_LEGAL.aviso + '</p></aside>');
  };

  const iniciar = () => {
    estilos();
    const acciones = document.querySelector('.header__actions');
    if (acciones) selector(acciones, acciones.firstChild);
    const pie = document.querySelector('.footer__bottom .wrap');
    if (pie) selector(pie);
    const arriba = document.querySelector('.top .wrap');
    if (arriba) selector(arriba, arriba.lastElementChild);
    sugerir();

    if (L !== 'es') {
      // el mensaje de la cotización sigue en español y le dice a la tienda en qué idioma la vio el cliente
      const antes = window.legalTexto;
      window.legalTexto = () => (antes ? antes() : '') + '\n\nEl cliente está viendo la tienda en ' + IDIOMAS[L][1] + '.';
      if (armarDiccionario()) {
        if (esLegal) legalEnOtroIdioma();
        extras();
        recorrer(document.body);
        const titulo = () => { const t = traducir(document.title); if (t && t !== document.title) document.title = t; };
        titulo();
        new MutationObserver((cambios) => {
          extras();
          for (const c of cambios) {
            if (c.type === 'childList') c.addedNodes.forEach(recorrer);
            else if (c.type === 'characterData') texto(c.target);
            else atributos(c.target);
          }
        }).observe(document.body, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ATRIBUTOS });
        const cabeza = document.querySelector('title');
        if (cabeza) new MutationObserver(titulo).observe(cabeza, { childList: true });
      }
      raiz.classList.remove('i18n-wait');
    } else {
      extras();
      new MutationObserver(extras).observe(document.body, { childList: true, subtree: true });
    }
  };
  document.addEventListener('DOMContentLoaded', iniciar);
})();
