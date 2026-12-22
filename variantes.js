/* Variantes de un artículo.
   Cómo funciona: del nombre se sacan TODAS sus características (color, calibre, polos, amperios, medida…).
   Lo que queda (tipo de artículo + marca) es la «familia». Dentro de una familia cada característica que
   cambia se muestra como un selector. Solo se guardan referencias: precio, foto y nombre salen de data.js.
   La subcategoría NO cuenta: el sistema a veces reparte una misma familia en dos subcategorías. */
(function () {
  const MARCAS = ['procables', 'centelsa', 'nexans', 'argos', 'cerrowire', 'lumek', 'vatio', 'lexmana', 'tercol', 'sylvania', 'munilux', 'bayter', 'codelca', 'chint', 'legrand', 'leviton', 'schneider', 'dexson', 'acme leon', 'karluz', 'netion', 'titanium', 'zafiro', 'deko', 'kdk', 'binson', 'colmena', 'tecnosa', 'tucosta', 'adler', 'ciles', 'luminex', 'siemens', 'eaton', 'steck', 'abb', 'merlin gerin', 'merlin', 'square d', 'hyundai', 'ebc', 'radwel', 'philips', 'osram', 'interlight', 'excelite', 'cheka', 'magnetron', 'inelca', 'namsen', 'nexxt', 'roker', 'eco line', 'nader', 'moeller', 'delixi', 'marwa', 'disproel', '3m', 'dewalt', 'incolma', 'brink electric', 'kernel', 'selecta', 'inadisa', 'sekuro', 'kairos', 'dekolight', 'prismalite', 'altalink', 'interflex', 'famatel', 'werk', 'bester', 'delca', 'danilux', 'whelen', 'magom', 'nicomar', 'startec', 'copyline', 'philip', 'newlighting', 'roy alpha', 'prismalite', 'indelpa', 'imel', 'ecological', 'ecologica', 'ecológica', 'onix', 'inducables', 'conducol', 'gelport', 'fundelec', 'silvania', 'te connectivity', 'ancla', 'burdy', 'panduit'];
  const COLORES = 'amarillo|amarilla|azul|rojo|roja|verde|blanco|blanca|negro|negra|rosado|rosada|rosa|naranja|morado|morada|gris|marrón|café|marfil|beige|dorado|dorada|plateado|plateada|cromado|salmón|multicolor|rgb';
  const CANON = { amarilla: 'amarillo', roja: 'rojo', blanca: 'blanco', negra: 'negro', rosada: 'rosado', rosa: 'rosado', morada: 'morado', dorada: 'dorado', plateada: 'plateado' };
  const num = (t) => { let m = String(t).match(/^(\d+)[\s.-]+(\d+)\/(\d+)/); if (m) return +m[1] + m[2] / m[3]; m = String(t).match(/^(\d+)\/(\d+)/); return m ? m[1] / m[2] : parseFloat(t); };
  const awg = (t) => /mcm/i.test(t) ? 1000 + parseInt(t, 10) : /\/0/.test(t) ? 100 + parseInt(t, 10) : 100 - parseInt(t, 10);
  const FRAC = '(?:[1-9][\\s.-]+[1357]/(?:16|2|4|8)|[1357]/(?:16|2|4|8))';

  /* una sola forma de escribir cada nombre */
  function limpio(i) {
    let n = ' ' + String(i.n).toLowerCase() + ' ';
    n = n.replace(/”|''|″|¨/g, '"').replace(/(\d)\s*\*\s*(\d)/g, '$1x$2').replace(/#\s+/g, '#')
      .replace(/(?<![a-z])(?:no\.?|n[º°])\s*(?=\d)/g, '#').replace(/(\d)\s+x\s*(?=\d)/g, '$1x').replace(/(\d)x\s+(?=\d)/g, '$1x')
      .replace(/(\d)\s*(amperios|amps?)(?![a-z])\.?/g, '$1amp').replace(/(\d)\s*(mts?|metros)(?![a-z])/g, '$1mts')
      .replace(/(\d)\s*(mm|cm|w|v|k|a|mfd|uf|kva|kv|va)(?![a-z0-9])/g, '$1$2')
      .replace(/[()]/g, ' ').replace(/sch\s?40/g, 'schedule').replace(/enchufables/g, 'enchufable')
      .replace(/x ?500(mts)?(?![a-z0-9])|carreto|(?<=negro )mts(?![a-z])/g, ' ')
      .replace(/(?<![a-z])p\/n[co][\w-]*|(?<![a-z])dxn ?\d+(?: [sd])?(?![a-z0-9])|(?<![a-z])(ul|cod)\.? ?\d{4,6}(?!\d)|(?<![\w./-])\d{5,6}(?![\w./-])/g, ' ')
      .replace(/(disproel) (\d{3})(?!\w)/, '$1 $2v');
    n = n.replace(/(?<![a-z])silvania/g, 'sylvania').replace(/merlin gerin|merlin(?! gerin)/g, 'merlin')
      .replace(/(\d\/\d|\d)\s?x\s?(\d+(?:\.\d+)?)mts/g, '$1 $2mts').replace(/(?<![a-z])cap\.(?= )/g, 'capacitor').replace(/(\d+) ?pies(?![a-z])/g, ' ')
      .replace(/(?<![a-z])(gl|dxn)-?\d+[a-z]*/g, ' ').replace(/100v-240v/g, '100-240v');
    if (/^ breaker .*(thql|thqc)/.test(n) && !/enchufable/.test(n)) n += 'enchufable ';
    if (/^ (breaker) /.test(n)) n = n.replace(/doble tornillo|(?<![a-z])(dse-?\d+|q215)(?![a-z0-9])/g, ' ');
    if (/^ panel /.test(n) || /^ lámpara panel /.test(n)) n = n.replace(/^ lámpara /, ' ').replace(/(?<![a-z])de techo(?![a-z])/g, ' ').replace(/red\. /g, 'redondo ');
    if (/^ (curva|capacete|conector|unión) /.test(n)) n = n.replace(/90 ?[º°]|(?<![a-z])(lisa|acero)(?![a-z])/g, ' ');
    if (/^ (curva|capacete) /.test(n)) n = n.replace(/(?<![a-z])imc(?![a-z])/g, ' ');
    if (/desnudo/.test(n)) n = n.replace(/(?<![a-z])(cobre|cu)(?![a-z])/g, ' ');
    if (/^ (patch|cable utp|utp) /.test(n)) n = n.replace(/(?<![a-z])(interior|uso|premium|nivel|connectivity|tee)(?![a-z])/g, ' ').replace(/^ utp /, ' cable utp ');
    if (/vehículo/.test(n)) n = n.replace(/awg\/mtw|(?<![a-z])ec(?![a-z])/g, ' ');
    if (/^ caja (de )?registro /.test(n)) n = n.replace(/- ?\d+x\d+x\d+"?|ce ?\d+x\d+x\d+|(?<![a-z])(cm|ce|lisa)(?![a-z])|(?<![a-z])tapa(?![a-z])/g, ' ');
    if (/^ (interruptor|toma doble) /.test(n)) n = n.replace(/\d+(-\d+)?(\/\d+)?(amp|a|v)(?![a-z0-9])(-\d+(\/\d+)?v)?/g, ' ').replace(/\d+a-\d+(\/\d+)?v/g, ' ');
    n = n.replace(/(?<![a-z])vr-\d+/g, ' ');
    if (/^ tapa ciega /.test(n)) n = n.replace(/(?<![a-z])(lisa|perforada|pvc)(?![a-z])|tpl\w+|calibre \d+/g, ' ');
    if (/^ bombillo /.test(n)) n = n.replace(/(?<![a-z0-9])e27(?![a-z0-9])|(?<![a-z])d(?![a-z])/g, ' ');
    if (/^ extractor /.test(n)) n = n.replace(/(?<![a-z])industrial(?![a-z])/g, ' ');
    if (/^ (cable|alambre) /.test(n)) n = n.replace(/(?<!\d)600v(?![a-z])|75 ?[º°] ?c?/g, ' ');
    if (/\d{4}k(?![a-z])/.test(n)) n = n.replace(/luz (cálida|calida|blanca|amarilla|fría)/g, ' ').replace(/(?<![a-z])(cálido|calido|cálida)(?![a-z])/g, ' ');
    return n;
  }

  /* características, en orden de importancia: la primera manda al escoger las demás */
  const esBreaker = (i) => /breaker|dpx/i.test(i.n);
  const A = [
    { k: 'cond', t: 'Conductores y calibre', si: (i) => /^cable/i.test(i.n), re: /(?<![\d/.])([234]\s?x\s?\d+(?:\/0)?(?:\s?\+\s?\d+(?:\/0)?){0,2})(?![\d])/, v: (m) => m[1].replace(/\s/g, '').toUpperCase(), o: (v) => parseInt(v, 10) * 1000 + awg(v.split('X')[1] || '0') },
    { k: 'polos', t: 'Polos', si: esBreaker, re: /(?<!\d)([123])x(?=\d)/, v: (m) => m[1] + (m[1] === '1' ? ' polo' : ' polos'), o: parseInt },
    { k: 'ampb', t: 'Amperios', si: esBreaker, re: /(?<![\d.])(\d+)(?:amp|a)?(?![\dx])/, v: (m) => m[1] + ' A', o: parseInt },
    { k: 'cal', t: 'Calibre', si: (i) => /cable|alambre|terminal|bornera|conector/i.test(i.n), re: /#(\d+(?:\/0)?)|(?<![\d/])(\d+(?:\/0)?)\s?(?:awg|mcm|kcmil)|(?<![\d/.x])(\d\/0)(?![\d])|(?<=(?:cable (?:aluminio|awg|soldador|thhn\/thwn|cobre desnudo)|vehículo(?: #)?) )(\d{1,3})(?![\dx/."])/, v: (m) => '#' + (m[1] || m[2] || m[3] || m[4]) + (/mcm|kcmil/.test(m[0]) ? ' MCM' : ''), o: (v) => awg(v.slice(1)) },
    { k: 'salidas', t: 'Salidas', si: (i) => /^caja radwel/i.test(i.n), re: /(?<![a-z0-9])(tres|cuatro|cinco|\d)\s?salidas?(?![a-z])/, v: (m) => ({ tres: '3', cuatro: '4', cinco: '5' }[m[1]] || m[1]) + ' salidas', o: parseInt },
    { k: 'circ', t: 'Circuitos', si: (i) => /tablero|caja/i.test(i.n), re: /(?<!\d)(\d+)\s?(?:circuitos?|p(?= riel)|p(?= con))/, v: (m) => m[1] + ' circuitos', o: parseInt },
    { k: 'pulg', t: 'Medida (pulgadas)', si: (i) => !/^(cable|alambre|breaker|bombillo|panel|reflector|l[aá]mpara|cinta aislante)/i.test(i.n), re: new RegExp('(?<![\\d/#x.,-])(' + FRAC + '|\\d{1,2})"|(?<![\\d/#x.,-])(' + FRAC + ')(?![\\dx/])|(?<=(?:emt|imc|pvc|galvanizado|galvanizada|recto|curvo|libre|coraza) (?:de )?)([1-4])(?![\\d/x"a-z])'), v: (m) => (m[1] || m[2] || m[3]).replace(/(\d)[-.](\d\/)/, '$1 $2') + '"', o: (v) => num(v) },
    { k: 'dim', t: 'Medida', si: (i) => !/^(breaker|cable)/i.test(i.n), re: /(?<![\d/.])(\d+(?:\.\d+)?x\d+(?:\.\d+)?(?:x\d+(?:\.\d+)?)*)(?:mm|cm|"|mts)?(?![\d/])/, v: (m) => m[1].toUpperCase(), o: (v) => v.split('X').reduce((a, x) => a * 1000 + (parseFloat(x) || 0), 0) },
    { k: 'mm', t: 'Tamaño', re: /(?<![\d.x/])(\d+(?:\.\d+)?)(mm|cm)(?![a-z])/, v: (m) => m[1] + ' ' + m[2], o: (v) => parseFloat(v) * (/cm/.test(v) ? 10 : 1) },
    { k: 'kva', t: 'Potencia (KVA)', re: /(?<![\d.])(\d+(?:\.\d+)?)\s?(kva|va)(?![a-z])/, v: (m) => m[1] + ' ' + m[2].toUpperCase(), o: (v) => parseFloat(v) * (/KVA/.test(v) ? 1000 : 1) },
    { k: 'mfd', t: 'Capacidad', re: /(\d+(?:-\d+)?)\s?(?:mfd|uf)(?![a-z])/, v: (m) => m[1] + ' µF', o: parseFloat },
    { k: 'amp', t: 'Amperios', si: (i) => !esBreaker(i), re: /(?<![\d./])(\d+(?:\.\d+)?(?:\s?a\s?\d+|\s?-\s?\d+(?:\.\d+)?)?)(?:amp|a)(?![a-z0-9])|(?<=tipo h )(\d+)/, v: (m) => (m[1] || m[2]).replace(/\s?a\s?/, ' a ').replace(/\s?-\s?/, ' a ') + ' A', o: parseFloat },
    { k: 'cat', t: 'Categoría de red', si: (i) => /^(patch|cable utp|utp)/i.test(i.n), re: /cat\.? ?(5e|6a|6)(?![a-z0-9])|(?<![a-z0-9])(5e)(?![a-z0-9])/, v: (m) => 'Cat ' + (m[1] || m[2]).toUpperCase(), o: (v) => v },
    { k: 'w', t: 'Potencia', re: /(?<![\d.+])(\d+(?:\.\d+)?(?:\s?\+\s?\d+)?)\s?w(?![a-z])/, v: (m) => m[1].replace(/\s/g, '') + ' W', o: parseFloat },
    { k: 'mts', t: 'Largo', re: /(?<![\d.])(\d+(?:\.\d+)?)mts(?![a-z])/, v: (m) => m[1] + ' m', o: parseFloat },
    { k: 'volt', t: 'Voltaje', re: /(?<![\d.])(\d{2,3}(?:\s?[-/]\s?\d{2,3})?)v(?![a-z])/, v: (m) => m[1].replace(/\s/g, '') + ' V', o: parseFloat },
    { k: 'kv', t: 'Voltaje', re: /(?<![\d.])(\d+(?:\.\d+)?)kv(?![a-z])/, v: (m) => m[1] + ' KV', o: parseFloat },
    { k: 'puesto', t: 'Puestos', re: /(?<!\d)(\d+)\s?puestos?/, v: (m) => m[1], o: parseInt },
    { k: 'tipo', t: 'Tipo', si: (i) => /^(interruptor|pulsador|toma|clavija|face)/i.test(i.n), re: /(?<![a-z])(sencillo|sencilla|doble|triple)(?![a-z])/, v: (m) => m[1].replace('sencilla', 'sencillo'), o: (v) => ['sencillo', 'doble', 'triple'].indexOf(v) },
    { k: 'alas', t: 'Alas', si: (i) => /^grapa/i.test(i.n), re: /(?<![a-z])(1 ala|doble ala|una ala)(?![a-z])/, v: (m) => m[1] === 'doble ala' ? 'doble ala' : '1 ala', o: (v) => v },
    { k: 'ptubo', t: 'Para tubo', si: (i) => /^grapa/i.test(i.n), re: /(?<![a-z])(?:p\/tubo|para tubo|tubo)? ?(emt|pvc)(?![a-z])/, v: (m) => m[1].toUpperCase(), o: (v) => v },
    { k: 'sch', t: 'Tipo de tubo', si: (i) => /pvc/i.test(i.n), re: /(?<![a-z])(schedule)(?![a-z])/, v: () => 'SCH 40', o: (v) => v },
    { k: 'borde', t: 'Borde', si: (i) => /panel/i.test(i.n), re: /(?<![a-z])(sin borde|borde negro|borde rgb|borde azul|borde cálido|borde rosa|borde 3 tonos|blacklight|backlight)(?![a-z])/, v: (m) => m[1], o: (v) => v },
    { k: 'adh', t: 'Adhesivo', si: (i) => /canaleta/i.test(i.n), re: /(?<![a-z])(c\/adhesivo|s\/adhesivo|con adhesivo|sin adhesivo)(?![a-z])/, v: (m) => /^(c\/|con)/.test(m[1]) ? 'con adhesivo' : 'sin adhesivo', o: (v) => v },
    { k: 'div', t: 'División', si: (i) => /canaleta/i.test(i.n), re: /(?<![a-z])(c\/división|s\/división|con división|sin división)(?![a-z])/, v: (m) => /^(c\/|con)/.test(m[1]) ? 'con división' : 'sin división', o: (v) => v },
    { k: 'acab', t: 'Acabado', si: (i) => /canaleta/i.test(i.n), re: /(?<![a-z])(lisa|ranurada|piso)(?![a-z])/, v: (m) => m[1], o: (v) => v },
    { k: 'conm', t: 'Conmutable', si: (i) => /^interruptor/i.test(i.n), re: /(?<![a-z])(no conmutable|conmutable)(?![a-z])/, v: (m) => m[1], o: (v) => v },
    { k: 'ptierra', t: 'Polo a tierra', si: (i) => /^(toma|clavija)/i.test(i.n), re: /(?<![a-z])(c\/polo|s\/polo|con polo)(?![a-z])/, v: (m) => m[1] === 's/polo' ? 'sin polo' : 'con polo', o: (v) => v },
    { k: 'ip', t: 'Protección', re: /(?<![a-z])ip ?(\d{2})(?!\d)/, v: (m) => 'IP' + m[1], o: (v) => v },
    { k: 'linea', t: 'Línea', si: esBreaker, re: /(?<![a-z])(thql|thqc)(?![a-z])/, v: (m) => m[1].toUpperCase(), o: (v) => v },
    { k: 'forma', t: 'Forma', re: /(?<![a-z])(redondo|redonda|cuadrado|cuadrada|curvo|recto|octagonal)(?![a-z])/, v: (m) => m[1].replace(/a$/, 'o'), o: (v) => v },
    { k: 'inst', t: 'Instalación', re: /(?<![a-z])(incrustar|sobreponer|s\/poner|s\/p)(?![a-z])/, v: (m) => 'de ' + m[1].replace(/s\/p(oner)?/, 'sobreponer'), o: (v) => v },
    { k: 'luz', t: 'Color de la luz', re: /(?<![\w])(\d{4})k(?![a-z])|luz (cálida|calida|blanca|fría)/, v: (m) => m[1] ? m[1] + ' K' : 'luz ' + m[2], o: (v) => parseInt(v, 10) || v },
    { k: 'color', t: 'Color', re: new RegExp('(?<![a-záéíóúñ])(' + COLORES + ')(?![a-záéíóúñ])'), v: (m) => CANON[m[1]] || m[1], o: (v) => v },
    { k: 'marca', t: 'Marca', re: /(?!)/, v: () => '', o: (v) => v }
  ];
  /* palabras que no distinguen un artículo de otro */
  const RUIDO = new Set('de x y und unidad mts original certificado certificada amp led leds para con color la el en awg mcm ul retie marca multimarcas x1 1x'.split(' '));
  /* distintas maneras de escribir lo mismo */
  const IGUAL = { plástica: 'plástico', plasticas: 'plástico', plastica: 'plástico', plastico: 'plástico', galvanizada: 'galvanizado', metálica: 'metálico', estañada: 'estañado', enchaquetada: 'enchaquetado', cap: 'capacitor', transparente: 'transparente', duplex: 'dúplex', terminales: 'terminal', chazos: 'chazo', pernos: 'perno', microswitche: 'microswitch', telefonico: 'telefónico', telefonica: 'telefónico', telefónica: 'telefónico', electronico: 'electrónico', electronica: 'electrónico', ojo: 'ojo', lampara: 'lámpara' };

  const SIN_MARCA = /^(cable (awg.*veh|veh|libre de hal|utp|cobre desnudo|awg.*desnudo|aluminio .*forrado)|utp |patch cord|caja (de )?registro|[aá]ngulo|derivaci|tapa final|tapa ciega|uni[oó]n |tubo (emt|galvanizado)|face plate|conmutador 3|extractor \d)/i;
  function analizar(i) {
    let n = limpio(i);
    let marca = (i.b || '').toLowerCase();
    const enNombre = MARCAS.filter((m) => new RegExp('(^|[^a-z0-9áéíóú])' + m + '([^a-z0-9áéíóú]|$)').test(n));
    for (const m of enNombre) n = n.split(m).join(' ');
    if (marca) n = n.split(marca).join(' ');
    if (!marca && enNombre.length) marca = enNombre[0];
    if (marca === 'dexson' || marca === 'schneider electric') marca = 'schneider';
    const at = {};
    for (const a of A) {
      if (a.si && !a.si(i)) continue;
      const m = n.match(a.re);
      if (!m) continue;
      at[a.k] = a.v(m);
      n = n.slice(0, m.index) + ' ' + n.slice(m.index + m[0].length);
    }
    const resto = [...new Set(n.split(/[\s,;+*]+/).map((w) => w.replace(/^["'.\-/]+|["'.\-/]+$/g, '')).filter((w) => w && !RUIDO.has(w)).map((w) => IGUAL[w] || w))].sort().join(' ');
    const une = SIN_MARCA.test(i.n);
    if (une && marca) at.marca = marca.replace(/(^| )\w/g, (x) => x.toUpperCase());
    return { at, fam: i.c + '|' + (une ? '' : marca) + '|' + resto, resto, marca };
  }

  /* familias que el nombre no permite deducir, revisadas a mano: [título, 'ref=etiqueta|…'] */
  const MANUAL = [
    ["Conductores y calibre", "02459=1X6+6|00610=2X4+4 cobre|00609=2X6+6 cobre|02439=2X6+6 aluminio|00165=2X8+8"],
    ["Potencia (KVA)", "08010=10 KVA|08050=15 KVA|08051=25 KVA|08052=37.5 KVA|08053=50 KVA|08054=75 KVA"],
    ["Potencia (KVA)", "08056=15 KVA|08055=75 KVA"],
    ["Medida", "00901=100 x 2.5 mm|00905=200 x 2.5 mm|00906=200 x 3.5 mm|00912=250 x 3.5 mm|00916=300 x 3.5 mm|00918=300 x 4.8 mm|00919=300 x 5 mm|00920=350 x 4.8 mm|00929=500 x 8 mm"],
    ["Medida (pulgadas)", "08120=1/2\"|08117=3/4\"|08114=1\"|00603=1 1/4\"|08118=1 1/2\"|08115=2\""],
    ["Medida (pulgadas)", "08241=1/2\"|08240=3/4\"|08238=1\"|08239=2\"|08242=3\""],
    ["Largo y diámetro", "08432=120 cm · 1/2\"|08433=120 cm · 5/8\"|08434=150 cm · 1/2\"|08435=150 cm · 5/8\"|08436=180 cm · 1/2\"|08437=180 cm · 5/8\"|08438=240 cm · 1/2\"|08439=240 cm · 5/8\""],
    ["Medida (pulgadas)", "03243=1\"|03241=1 1/4\"|03244=2\""],
    ["Medida", "00637=4-5|03581=5-6|03582=6-7|03583=7-8|03584=8-9|03585=9-10"],
    ["Medida (pulgadas)", "04195=1/2\"|04167=3/4\"|04172=1\""],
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
    ["Forma", "07409=2x4|07414=4x4|07422=octagonal"],
    ["Forma", "07411=2x4|07413=4x4|07421=octagonal"],
    ["Modelo", "07341=6 circ. sin puerta|07311=6 circ. tapa metálica|07314=8 circ. sin puerta|07312=8 circ. tapa metálica|07345=8 circ. tapa plástica|00365=12 circ. galvanizado|07395=12 circ. puerta metálica|00366=18 circ. galvanizado|07334=18 circ. MCP|07364=24 circ. con espacio|07335=24 circ. MCP"],
    ["Medida", "03160=32x12|03164=40x25"],
    ["Medida", "00983=13x7|00988=32x12|00392=40x25|00991=60x40|00979=100x45"],
    ["Color de la luz", "00583=3 tonos|00493=6500 K|00495=RGB"],
    ["Color", "00552=azul|00553=cálido|00554=rosa|05452=RGB"],
    ["Tipo", "00337=sencillo|04854=doble|04955=triple"],
    ["Tipo", "00375=sencillo|04851=doble|04956=triple"],
    ["Largo", "00362=1 m|00447=2 m|00363=3 m"],
    ["Tamaño", "03382=pequeña|00459=grande"],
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
    ["Amperios a 220 V", "03984=25 A|03987=32 A|03989=40 A"],
    ["Amperios a 110 V", "03981=18 A|03983=25 A"],
    ["Amperios a 220 V", "01167=7 a 10 A|01170=9 a 13 A|01140=12 a 18 A|01147=17 a 25 A"],
    ["Amperios", "06948=7 a 10 A|06929=17 a 25 A|06968=23 a 32 A|06934=28 a 36 A"],
    ["Medida", "06500=11 mm|06501=13 mm|06502=16 mm|06503=21 mm|06504=29 mm"],
    ["Conductores y calibre", "02787=2X2+2|00530=2X4+4|00539=2X1/0+1/0|02786=2X4/0+4/0|00573=3X2+2|00571=3X2/0+2/0"],
    ["Color", "03368=amarillo|03396=azul|03397=blanco|03372=rojo|03401=verde|00369=negro|03365=morado|03452=naranja|03366=café"]
  ];

  let idx = null;
  function indice(D) {
    idx = { dato: new Map(), fam: new Map() };
    for (const x of D) { const d = analizar(x); idx.dato.set(x.id, d); let g = idx.fam.get(d.fam); if (!g) idx.fam.set(d.fam, g = []); g.push(x); }
  }
  window.variantesAnalizar = (i) => analizar(i);
  /* [{ titulo, valor, opciones: [{ valor, i }] }] */
  window.variantesDe = function (i, D) {
    if (!idx) indice(D);
    const out = [], usados = new Set();
    for (const [titulo, lista] of MANUAL) {
      const pares = lista.split('|').map((p) => p.split('='));
      if (!pares.some((p) => p[0] === i.id)) continue;
      const opciones = pares.map(([id, valor]) => ({ valor, i: D.find((x) => x.id === id) })).filter((o) => o.i);
      if (opciones.length < 2) continue;
      usados.add(titulo);
      out.push({ k: 'manual', titulo, valor: opciones.find((o) => o.i.id === i.id).valor, opciones });
    }
    const yo = idx.dato.get(i.id), familia = yo && idx.fam.get(yo.fam);
    if (!familia || familia.length < 2) return out;
    const val = (x, k) => idx.dato.get(x.id).at[k] || '';
    const dims = A.filter((a) => new Set(familia.map((x) => val(x, a.k))).size > 1);
    dims.forEach((a, p) => {
      if (usados.has(a.t)) return;
      const conValor = !!val(i, a.k);
      const mejor = new Map();
      for (const x of familia) {
        if (dims.slice(0, p).some((d) => val(x, d.k) && val(i, d.k) && val(x, d.k) !== val(i, d.k))) continue; // respeta lo ya escogido
        const v = val(x, a.k), puntos = x.id === i.id ? 1000 : dims.filter((d) => val(x, d.k) === val(i, d.k)).length;
        if (!mejor.has(v) || puntos > mejor.get(v).puntos) mejor.set(v, { x, puntos });
      }
      // un artículo sin ese dato no se ofrece como opción «Estándar», salvo donde sí significa algo
      if (conValor && ['color', 'amp', 'volt'].includes(a.k) && mejor.size > 2) mejor.delete('');
      if (mejor.size < 2) return;
      // lo que ya muestra un selector revisado a mano no se repite
      const ya = out.filter((u) => u.k === 'manual').flatMap((u) => u.opciones.map((o) => o.i.id));
      if ([...mejor.values()].every((m) => ya.includes(m.x.id))) return;
      const orden = (v) => v === '' ? -Infinity : a.o(v);
      const sinDato = a.k === 'marca' ? 'Genérica' : 'Estándar';
      const opciones = [...mejor].map(([v, m]) => ({ valor: v || sinDato, v, i: m.x }))
        .sort((p1, p2) => { const s = orden(p1.v), t = orden(p2.v); return typeof s === 'number' && typeof t === 'number' ? s - t : String(s).localeCompare(String(t), 'es'); });
      out.push({ k: a.k, titulo: a.t, valor: val(i, a.k) || sinDato, opciones });
    });
    return out;
  };
})();
