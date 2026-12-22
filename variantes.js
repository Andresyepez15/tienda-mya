/* Variantes de un artículo: otros artículos de la misma línea y marca cuyo nombre solo cambia en UNA
   característica (color, calibre, medida, potencia…). Solo guarda referencias: el precio, la foto y el
   nombre se leen siempre del catálogo (data.js), así un cambio de precio se ve en todas partes. */
(function () {
  const MARCAS = ['procables', 'centelsa', 'nexans', 'argos', 'lumek', 'vatio', 'lexmana', 'tercol', 'sylvania', 'munilux', 'bayter', 'codelca', 'chint', 'legrand', 'leviton', 'schneider', 'dexson', 'acme leon', 'karluz', 'netion', 'titanium', 'zafiro', 'deko', 'kdk', 'binson', 'colmena', 'tecnosa', 'tucosta', 'adler', 'ciles', 'luminex', 'siemens', 'eaton', 'steck', 'abb', 'merlin gerin', 'square d', 'hyundai', 'ebc', 'radwel', 'galica', 'refresh', 'vant', 'esivi', 'munilux', 'philips', 'osram', 'interlight', 'excelite', 'cheka', 'magnetron', 'inelca', 'namsen', 'nexxt', 'roker', 'eco line', 'astral', 'nader', 'moeller', 'delixi', 'marwa', 'disproel', '3m', 'dewalt', 'incolma', 'brink electric', 'kernel', 'selecta', 'inadisa', 'sekuro', 'kairos', 'dekolight', 'prismalite', 'steren', 'selecta', 'altalink', 'interflex', 'famatel', 'werk'];
  const COLORES = 'amarillo|amarilla|azul|rojo|roja|verde|blanco|blanca|negro|negra|rosado|rosada|naranja|morado|morada|gris|marrón|café|marfil|beige|dorado|dorada|plateado|plateada|cromado|salmón|envejecida|multicolor|rgb';
  const canon = { amarilla: 'amarillo', roja: 'rojo', blanca: 'blanco', negra: 'negro', rosada: 'rosado', morada: 'morado', dorada: 'dorado', plateada: 'plateado' };
  const PULG = '(?:[1-9][\\s.-]+[1357]/(?:16|2|4|8)|[1357]/(?:16|2|4|8)|\\d{1,2})';
  const num = (t) => { const m = String(t).match(/^(\d+)[\s.-]+(\d+)\/(\d+)$/); if (m) return +m[1] + m[2] / m[3]; const f = String(t).match(/^(\d+)\/(\d+)$/); return f ? f[1] / f[2] : parseFloat(t); };
  const awg = (t) => /\/0/.test(t) ? 100 + parseInt(t, 10) : /mcm/i.test(t) ? 1000 + parseInt(t, 10) : 100 - parseInt(t, 10);

  // texto del nombre, llevado a una sola forma de escribir
  function limpio(i) {
    let n = ' ' + String(i.n).toLowerCase() + ' ';
    n = n.replace(/”|''|″/g, '"').replace(/(\d)\s*\*\s*(\d)/g, '$1x$2').replace(/#\s+/g, '#').replace(/\bn[º°o]\s*(?=\d)/g, '#')
      .replace(/(\d)\s+x\s+(\d)/g, '$1x$2').replace(/(\d)\s*(amps?|amperios)\b\.?/g, '$1amp').replace(/(\d)\s*(mts?|metros)\b/g, '$1mts')
      .replace(/(\d)\s*(mm|cm|w|v|k|a|mfd|uf|kva|kv)\b/g, '$1$2').replace(/[()]/g, ' ');
    n = n.replace(/sch\s?40/g, 'sch40').replace(/enchufables/g, 'enchufable').replace(/x ?500(mts)?(?![a-z0-9])|carreto|(?<=negro )mts(?![a-z])/g, ' ')
      .replace(/(?<![a-z])p\/n[co][\w-]*|(?<![a-z])dxn ?\d+|(?<![a-z])(ul|cod)\.? ?\d{4,6}(?!\d)|(?<![\w./-])\d{5,6}(?![\w./-])/g, ' ').replace(/(disproel) (\d{3})(?!\w)/, '$1 $2v');
    if (/^ (cable|alambre) /.test(n)) n = n.replace(/(?<!\d)600v(?![a-z])|75 ?[º°] ?c?/g, ' ');
    if (/\d{4}k/.test(n)) n = n.replace(/luz (cálida|calida|blanca|amarilla|fría)/g, ' ');
    return n;
  }
  const marca = (i, n) => (i.b || MARCAS.find((m) => new RegExp('(^|[^a-z0-9])' + m + '([^a-z0-9]|$)').test(n)) || '').toLowerCase();

  // cada característica: cómo encontrarla en el nombre, cómo mostrarla y cómo ordenarla
  const A = [
    { k: 'color', t: 'Color', re: new RegExp('(?<![a-záéíóúñ])(' + COLORES + ')(?![a-záéíóúñ])'), v: (m) => canon[m[1]] || m[1], o: (v) => v },
    { k: 'luz', t: 'Color de la luz', re: /(?<![\w])(\d{4})k(?![a-z])|luz (cálida|calida|blanca|fría)/, v: (m) => m[1] ? m[1] + ' K' : 'luz ' + m[2], o: (v) => parseInt(v, 10) || v },
    { k: 'cal', t: 'Calibre', si: (i) => /cable|alambre|terminal|bornera|conector|tornillo/i.test(i.n), re: /#(\d+(?:\/0)?)(?![\d])|(?<![\d/])(\d+(?:\/0)?)\s?(?:awg|mcm|kcmil)|(?<![\d/.])(\d\/0)(?![\d])|(?<=(?:cable (?:aluminio|awg|soldador|thhn\/thwn)|vehículo(?: no)?) )(\d{1,3})(?![\dx/.])/, v: (m) => m[1] || m[2] ? '#' + (m[1] || m[2]) + (/mcm|kcmil/.test(m[0]) ? ' MCM' : '') : '#' + (m[3] || m[4]), o: (v) => awg(v.slice(1)) },
    { k: 'polos', t: 'Polos', si: (i) => /breaker/i.test(i.n), re: /(?<!\d)([123])x(?=\d)/, v: (m) => m[1] + (m[1] === '1' ? ' polo' : ' polos'), o: parseInt },
    { k: 'ampb', t: 'Amperios', si: (i) => /breaker/i.test(i.n), re: /(?<=[123]x)(\d+)(?:amp|a)?(?![\d])|(?<![\d/x])(\d+)(?:amp|a)(?![a-z])/, v: (m) => (m[1] || m[2]) + ' A', o: parseInt },
    { k: 'cond', t: 'Conductores y calibre', si: (i) => /^cable/i.test(i.n), re: /(?<![\d/.])([234]x\d+(?:\/0)?(?:\+\d+(?:\/0)?)?)(?![\d])/, v: (m) => m[1].toUpperCase(), o: (v) => parseInt(v, 10) * 1000 + awg(v.split('X')[1] || '0') },
    { k: 'dim', t: 'Medida', re: /(?<![\d/.])(\d+(?:\.\d+)?x\d+(?:\.\d+)?(?:x\d+(?:\.\d+)?)*)(?:mm|cm|"|mts)?(?![\d/])/, si: (i) => !/^(breaker|cable)/i.test(i.n), v: (m) => m[0].toUpperCase(), o: (v) => v.split('X').reduce((a, x) => a * 1000 + (parseFloat(x) || 0), 0) },
    { k: 'pulg', t: 'Medida (pulgadas)', si: (i) => !/^(cable|alambre|breaker|bombillo|panel|reflector)/i.test(i.n), re: new RegExp('(?<![\\d/#x.,-])(' + PULG + ')"|(?<![\\d/#x.,-])([1-9][\\s.-][1357]/(?:2|4|8|16)|[1357]/(?:2|4|8|16))(?![\\dx/])|(?<=(?:emt|imc|pvc|galvanizado|galvanizada|recto|curvo) (?:de )?)([1-4])(?![\\d/x"a-z])'), v: (m) => (m[1] || m[2] || m[3]).replace(/[-.](?=\d\/)/, ' ') + '"', o: (v) => num(v.replace('"', '')) },
    { k: 'mm', t: 'Tamaño', re: /(?<![\d.x/])(\d+(?:\.\d+)?)(mm|cm)(?![a-z])/, v: (m) => m[1] + ' ' + m[2], o: parseFloat },
    { k: 'w', t: 'Potencia', re: /(?<![\d.+])(\d+(?:\.\d+)?(?:\+\d+)?)w(?![a-z])/, v: (m) => m[1] + ' W', o: parseFloat },
    { k: 'amp', t: 'Amperios', si: (i) => !/breaker/i.test(i.n), re: /(?<![\d.])(\d+(?:\.\d+)?(?:\s?a\s?\d+|-\d+(?:\.\d+)?)?)(?:amp|a)(?![a-z0-9])|(?<=tipo h )(\d+)/, v: (m) => (m[1] || m[2]).replace(/\s?a\s?/, ' a ') + ' A', o: parseFloat },
    { k: 'mts', t: 'Largo', re: /(?<![\d.])(\d+(?:\.\d+)?)mts(?![a-z])/, v: (m) => m[1] + ' m', o: parseFloat },
    { k: 'circ', t: 'Circuitos', si: (i) => /tablero|caja/i.test(i.n), re: /(?<!\d)(\d+)\s?(?:circuitos?|p(?= riel))/, v: (m) => m[1] + ' circuitos', o: parseInt },
    { k: 'volt', t: 'Voltaje', re: /(?<![\d.])(\d{2,3}(?:[-/]\d{2,3})?)v(?![a-z])/, v: (m) => m[1] + ' V', o: parseFloat },
    { k: 'kv', t: 'Potencia (KVA)', re: /(?<![\d.])(\d+(?:\.\d+)?)\s?kva(?![a-z])/, v: (m) => m[1] + ' KVA', o: parseFloat },
    { k: 'mfd', t: 'Capacidad', re: /(\d+(?:-\d+)?)\s?(?:mfd|uf)(?![a-z])/, v: (m) => m[1] + ' µF', o: parseFloat },
    { k: 'tipo', t: 'Tipo', si: (i) => /^(interruptor|pulsador|toma)/i.test(i.n), re: /(?<![a-z])(sencillo|sencilla|doble|triple)(?![a-z])/, v: (m) => m[1].replace('sencilla', 'sencillo'), o: (v) => ['sencillo', 'doble', 'triple'].indexOf(v) },
    { k: 'forma', t: 'Forma', re: /(?<![a-z])(redondo|redonda|cuadrado|cuadrada|curvo|recto)(?![a-z])/, v: (m) => m[1].replace(/a$/, 'o'), o: (v) => v },
    { k: 'inst', t: 'Instalación', re: /(?<![a-z])(incrustar|sobreponer)(?![a-z])/, v: (m) => 'de ' + m[1], o: (v) => v },
    { k: 'puesto', t: 'Puestos', re: /(?<!\d)(\d+)\s?puestos?/, v: (m) => m[1], o: parseInt }
  ];
  const RUIDO = /^(de|x|y|und|mts|original|certificado|amp|para|con|color|la|el|awg|mcm|ul|\.|-|")$/;
  function clave(i, a) {
    const n = limpio(i), m = n.match(a.re);
    if (!m || (a.si && !a.si(i))) return null;
    const br = marca(i, n);
    let r = n.slice(0, m.index) + ' ~ ' + n.slice(m.index + m[0].length);
    if (br) r = r.split(br).join(' ');
    const resto = r.split(/[\s,]+/).map((w) => w.replace(/^["'.]+|["'.]+$/g, '')).filter((w) => w && !RUIDO.test(w)).sort().join(' ');
    return { key: a.k + '|' + i.sc + '|' + br + '|' + resto, val: a.v(m) };
  }

  const MANUAL = [
    ["Potencia (KVA)", "08010=10 KVA|08050=15 KVA|08051=25 KVA|08052=37.5 KVA|08053=50 KVA|08054=75 KVA"],
    ["Potencia (KVA)", "08056=15 KVA|08055=75 KVA"],
    ["Medida", "00901=100 x 2.5 mm|00905=200 x 2.5 mm|00906=200 x 3.5 mm|00912=250 x 3.5 mm|00916=300 x 3.5 mm|00918=300 x 4.8 mm|00919=300 x 5 mm|00920=350 x 4.8 mm|00929=500 x 8 mm"],
    ["Medida (pulgadas)", "08120=1/2\"|08117=3/4\"|08114=1\"|00603=1 1/4\"|08118=1 1/2\"|08115=2\""],
    ["Medida (pulgadas)", "08241=1/2\"|08240=3/4\"|08238=1\"|08239=2\"|08242=3\""],
    ["Largo y diámetro", "08432=120 cm · 1/2\"|08433=120 cm · 5/8\"|08434=150 cm · 1/2\"|08435=150 cm · 5/8\"|08436=180 cm · 1/2\"|08437=180 cm · 5/8\"|08438=240 cm · 1/2\"|08439=240 cm · 5/8\""],
    ["Medida (pulgadas)", "03243=1\"|03241=1 1/4\"|03244=2\""],
    ["Medida (pulgadas)", "03251=1/2\"|03252=2\"|03253=3\""],
    ["Medida", "00637=4-5|03581=5-6|03582=6-7|03583=7-8|03584=8-9|03585=9-10"],
    ["Medida (pulgadas)", "04166=1/2\"|00714=3/4\"|04165=1\"|04163=1 1/2\"|04161=2\""],
    ["Medida (pulgadas)", "04197=1/2\"|04201=3/4\"|04194=1\"|04193=1 1/4\"|04192=1 1/2\"|04198=2\"|04199=3\"|04202=4\""],
    ["Medida (pulgadas)", "04195=1/2\"|04167=3/4\"|04172=1\""],
    ["Medida (pulgadas)", "03770=1/2\"|03774=3/4\"|03768=1\"|03767=1 1/4\"|03766=1 1/2\"|03772=2\"|03773=3\""],
    ["Medida (pulgadas)", "04742=1/2\"|04745=3/4\"|04744=1\"|04737=3\""],
    ["Medida (pulgadas)", "04748=1\"|04750=3/4\""],
    ["Largo del perno (5/8)", "06321=2\"|06320=3\"|06322=6\"|06317=10\"|06319=14\""],
    ["Largo del perno (5/8)", "06310=8\"|06311=12\""],
    ["Medida", "07990=8 x 1\"|07721=8 x 1 1/2\"|07994=8 x 2\""],
    ["Calibre", "07592=#2|07596=#4|07599=#6|07602=#8|07605=1/0"],
    ["Calibre", "07666=#2|07667=#4|07668=#6|07670=1/0|07671=2/0|07672=3/0|07673=4/0|07705=300 MCM"],
    ["Calibre", "07699=250 MCM|07708=350 MCM|07713=500 MCM"],
    ["Tamaño del ojo", "07540=2-4|07542=2-6"],
    ["Tipo", "07566=hembra|07572=macho"],
    ["Referencia", "00763=4V line post 57-1|00764=6V line post 57-2"],
    ["Referencia", "00767=tensor 54-2|00768=tensor 54-4"],
    ["Referencia", "00745=MS 25|00747=MS 30|00754=MS 51"],
    ["Calibre", "03817=14-8|03810=2/0|03812=3/0"],
    ["Polos y amperios", "02196=1 polo · 20 A|02214=2 polos · 15 A|02400=3 polos · 15 A|02363=3 polos · 90 A"],
    ["Polos y amperios", "02193=1 polo · 15 A|02195=1 polo · 20 A doble tornillo|02367=1 polo · 20 A|02224=2 polos · 50 A"],
    ["Polos y amperios", "02202=1 polo · 40 A|02384=2 polos · 30 A|02403=3 polos · 20 A|02236=3 polos · 40 A"],
    ["Salidas", "03088=3 de 1/2\"|03090=3 de 3/4\"|03086=4 de 3/4\"|03082=5 de 3/4\""],
    ["Salidas", "03096=4 de 1/2\"|03092=5 de 3/4\"|03093=5 de 1\""],
    ["Salidas", "03101=4 de 3/4\"|03100=5 de 1/2\""],
    ["Medida (cm)", "03108=12x12x5|00487=15x15x10|00485=20x20x10|03111=25x25x10|03106=30x30x10|03113=30x30x15|03118=50x50x20"],
    ["Forma", "07409=2x4|07414=4x4|07422=octagonal"],
    ["Forma", "07411=2x4|07413=4x4|07421=octagonal"],
    ["Modelo", "07341=6 circ. sin puerta|07311=6 circ. tapa metálica|07314=8 circ. sin puerta|07312=8 circ. tapa metálica|07345=8 circ. tapa plástica|00365=12 circ. galvanizado|07395=12 circ. puerta metálica|00366=18 circ. galvanizado|07334=18 circ. MCP|07364=24 circ. con espacio|07335=24 circ. MCP"],
    ["Medida", "03160=32x12|03164=40x25"],
    ["Medida", "00983=13x7|00988=32x12|00392=40x25|00991=60x40|00979=100x45"],
    ["Medida", "05006=32x12|00999=40x25|01000=60x40"],
    ["Medida", "05013=32x12|01012=60x40"],
    ["Medida", "04215=20x10|05038=32x12|04219=40x25|04211=100x45"],
    ["Medida", "07435=20x10|05056=32x12|07437=40x25|07438=60x40|07432=100x45"],
    ["Medida", "08390=20x10|08395=32x12|08396=40x25|02980=100x45"],
    ["Protección", "00515=IP44|00516=IP65"],
    ["Color de la luz", "00524=2700 K cálida|00511=RGB de colores"],
    ["Color de la luz", "00512=2700 K cálida|00526=RGB de colores"],
    ["Color de la luz", "00528=2700 K cálida|04435=RGB de colores"],
    ["Color de la luz", "00523=2700 K cálida|00522=RGB de colores"],
    ["Color de la luz", "00583=3 tonos|00493=6500 K|00495=RGB"],
    ["Medida (pulgadas)", "04444=12\"|04455=16\"|04456=17\""],
    ["Potencia", "06810=200 W|06821=400 W"],
    ["Potencia", "00344=200 W|00370=300 W|00347=400 W"],
    ["Color", "00552=azul|00553=cálido|00554=rosa|05452=RGB"],
    ["Potencia", "01680=12 W|01585=20 W"],
    ["Tipo", "00337=sencillo|04854=doble|04955=triple"],
    ["Tipo", "00375=sencillo|04851=doble|04956=triple"],
    ["Largo", "00362=1 m|00447=2 m|00363=3 m"],
    ["Color", "03365=morado|03452=naranja|03366=café"],
    ["Tamaño", "03382=pequeña|00459=grande"],
    ["Color", "03368=amarillo|03396=azul|03397=blanco|03372=rojo|03401=verde"],
    ["Color", "00582=amarillo 3000 K|00581=blanco 6500 K|03432=rojo"],
    ["Color", "03426=amarillo|03423=azul|03424=blanco"],
    ["Aspas", "00093=3|00532=5|00541=6"],
    ["Capacidad", "08415=600 VA|08410=600 W|00470=2200 VA|00462=3 KVA en línea"],
    ["Potencia", "04344=1000 W|04354=2000 W"],
    ["Color", "06563=rojo|06566=verde"],
    ["Color", "06342=rojo|06347=verde"],
    ["Presentación", "07165=1/32|07163=1/16|07173=1/8|07167=1/4"],
    ["Medida", "07179=1/8 x 15 m|07180=1/8 x 30 m|07182=3/16 x 15 m|07184=3/16 x 30 m"],
    ["Medida (pulgadas)", "06447=1/8 x 3/4|06445=1/8 x 1|06452=3/16 x 3/4"],
    ["Perforado", "07061=alto|07063=bajo"],
    ["Modelo", "07066=1 m negro|00534=1 m blanco|07073=2 m negro"],
    ["Medida", "01112=2x2|00484=4x4"],
    ["Voltaje", "00551=15 KV|04113=27 KV"],
    ["Amperios a 220 V", "03984=25 A|03987=32 A|03989=40 A"],
    ["Amperios a 110 V", "03981=18 A|03983=25 A"],
    ["Amperios a 220 V", "01167=7 a 10 A|01170=9 a 13 A|01140=12 a 18 A|01147=17 a 25 A"],
    ["Amperios", "06948=7 a 10 A|06929=17 a 25 A|06968=23 a 32 A|06934=28 a 36 A"],
    ["Medida", "06500=11 mm|06501=13 mm|06502=16 mm|06503=21 mm|06504=29 mm"],
    ["Conductores y calibre", "02787=2X2+2|00530=2X4+4|00539=2X1/0+1/0|02786=2X4/0+4/0|00573=3X2+2|00571=3X2/0+2/0"],
    ["Conductores y calibre", "00610=2X4+4|00609=2X6+6"],
    ["Calibre", "00314=#6|02458=#4|02464=#2|02462=1/0|02465=2/0"]
  ];
  let idx = null;
  function indice(D) {
    idx = new Map();
    for (const x of D) for (const a of A) { const c = clave(x, a); if (!c) continue; let g = idx.get(c.key); if (!g) idx.set(c.key, g = new Map()); if (!g.has(c.val)) g.set(c.val, x); }
  }
  // [{ titulo, valor, opciones: [{ valor, i }] }]
  window.variantesDe = function (i, D) {
    if (!idx) indice(D);
    const out = [], hechos = new Set();
    for (const [titulo, lista] of MANUAL) {
      const pares = lista.split('|').map((p) => p.split('='));
      if (!pares.some((p) => p[0] === i.id)) continue;
      const opciones = pares.map(([id, valor]) => ({ valor, i: D.find((x) => x.id === id) })).filter((o) => o.i);
      if (opciones.length < 2) continue;
      opciones.forEach((o) => hechos.add(o.i.id));
      out.push({ k: 'manual', titulo, valor: opciones.find((o) => o.i.id === i.id).valor, opciones });
    }
    for (const a of A) {
      const c = clave(i, a); if (!c) continue;
      const g = idx.get(c.key); if (!g || g.size < 2) continue;
      const ops = [...g].map(([valor, x]) => ({ valor, i: valor === c.val ? i : x })).sort((p, q) => { const s = a.o(p.valor), t = a.o(q.valor); return typeof s === 'number' && typeof t === 'number' ? s - t : String(s).localeCompare(String(t), 'es'); });
      if (ops.every((o) => hechos.has(o.i.id)) || out.some((u) => u.k === 'manual' && u.titulo === a.t)) continue;
      out.push({ k: a.k, titulo: a.t, valor: c.val, opciones: ops });
    }
    return out;
  };
})();
