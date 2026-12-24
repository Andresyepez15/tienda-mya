/* Nombres populares para el buscador. NO cambia los nombres de los artículos.
   Cada regla: [filtro sobre "subcategoría | nombre" (minúsculas, sin tildes), apodos].
   Marca de origen de cada apodo:  *  lo dijo el cliente   +  visto en tiendas o publicaciones colombianas
   sin marca: conocimiento general del oficio, falta confirmarlo. */
(function () {
  'use strict';
  const R = [
    // Protección y media tensión
    [/\| fusible expulsion/, 'rabo de rata*, cola de rata, hilo fusible+, fusible de hilo+, fusible para cañuela+, fusible de cañuela, chicote, fusible de media tension, fusible h+'],
    [/\| cortacircuito|\| caja primaria/, 'cañuela+, caja primaria+, cortacorriente, portafusible de poste, corta circuito'],
    [/breakers[^|]*\| breaker/, 'taco+, breaker+, braker, breker, brequer, automatico, interruptor automatico+, interruptor termomagnetico, disyuntor+, pastilla'],
    [/breakers enchufables \| breaker/, 'taco enchufable, taco de enchufar'],
    [/breaker de riel/, 'taco de riel+'],
    [/\| breaker diferencial/, 'taco diferencial'],
    [/\| breaker industrial|\| breaker de industrial/, 'totalizador+'],
    [/tableros y accesorios \| (tablero|caja plastica|caja \d+ circuitos|caja minipragma)/, 'caja de tacos+, tablero de tacos, caja de breakers+, centro de carga'],
    [/\| dps/, 'supresor de picos, protector de sobretension, descargador de tablero'],
    [/\| pararrayo/, 'descargador, pararrayo de poste'],
    [/\| cuchilla/, 'suiche de cuchilla, interruptor de cuchilla'],

    // Conectores, empalmes y terminales
    [/conector (empalme resorte|resortado)/, 'capuchon+, caperuza, chupete, gorrito, conector de resorte+, conector de torsion, scotchlok+, wire nut'],
    [/conector perro/, 'perrillo, perno partido+, conector de perno partido+, perro de acometida+'],
    [/\| perros galvanizado/, 'perro para guaya, prensacable, grapa para guaya'],
    [/conector (de )?perforacion/, 'conector dentado, conector de chuzo, chuzo'],
    [/\| bornera/, 'regleta, clema, bornes'],
    [/terminales \| terminal/, 'borna, zapata, zapatico, terminal de ojo'],
    [/\| terminal (de )?ponchar/, 'terminal de compresion'],
    [/terminal (enchufar|faston)/, 'terminal de pala'],

    // Cables y alambres
    [/encauchetado \| cable/, 'cable de caucho, cordon encauchetado+, cable cubierto+, cable con chaqueta+, cable para extensiones+, cable st'],
    [/\| cable duplex/, 'cable gemelo, cable siames, cordon polarizado, cable paralelo, cable de lampara'],
    [/\| cable awg.*desnudo|\| cable cobre desnudo/, 'cobre pelado, cable pelado'],
    [/\| cable (awg\/mtw )?vehiculo/, 'cable automotriz, cable de carro'],
    [/\| cable soldador/, 'cable para soldar, cable de soldadura'],
    [/\| cable (antifraude|acometida)/, 'cable concentrico, concentrico, cable de contador'],
    [/\| cable trenzado/, 'trenzada, cable multiplex, cable de acometida aerea'],
    [/\| cable (utp|.*utp)|\| utp|\| patch cord/, 'cable de red, cable de internet, cable ethernet'],
    [/thhn\/thwn \| alambre/, 'alambre rigido, alambre de un hilo'],
    [/thhn\/thwn \| cable/, 'cable de siete hilos, cable de 7 hilos, cable flexible de instalacion'],

    // Canalización
    [/coraza y tubo flexible \| (coraza|flexiconduit)/, 'coraza+, conduit flexible, tubo flexible, manguera metalica, liquid tight+'],
    [/\| capacete/, 'gorro, cachucha, sombrerete, cabeza de acometida'],
    [/\| grapa galvanizada/, 'abrazadera para tubo, grapa omega, omega'],
    [/\| grapa colgante/, 'abrazadera tipo pera, pera'],
    [/\| (riel|grapa) chanel/, 'strut, unistrut, perfil ranurado'],
    [/\| amarre plastico/, 'amarra+, amarra cables+, zuncho plastico+, cincho+, correa plastica, precinto, brida, cintillo, tie wrap'],
    [/\| espiral plastico/, 'organizador de cables, manguera espiral'],
    [/\| prensa estopa/, 'prensaestopa, pasacable, glandula'],
    [/cajas, tapas y conduletas \| caja (de )?(registro|paso)/, 'caja de derivacion, caja de empalmes'],
    [/\| caja (pvc |galvanizada |radwel )?2x4/, 'caja rectangular, chalupa'],
    [/octagonal/, 'caja octogonal, octogono'],
    [/\| caja (para |polic\. trif\. p\/)contador/, 'caja para medidor'],
    [/\| canaleta/, 'moldura, canal para cables'],
    [/\| tubo (pvc|emt|galvanizado)/, 'tubo conduit+, tuberia conduit+'],

    // Puesta a tierra, redes aéreas y herrajes
    [/\| varilla (cobre|enchaquetada|lisa)/, 'varilla de tierra, polo a tierra, varilla copperweld, copperweld'],
    [/\| soldadura 115|exoweld|thermoweld/, 'soldadura exotermica, cadweld'],
    [/\| bolsa hidrosolta/, 'gel para tierra, tratamiento de suelo'],
    [/\| cable retenida/, 'guaya+, cable de vientos, viento, templete+, tensor'],
    [/\| varilla anclaje/, 'varilla de viento, varilla de retenida'],
    [/\| muerto de concreto/, 'viga de anclaje, bloque de anclaje+'],
    [/aislador (porcelana )?tensor|aislador tensor/, 'aislador de nuez, huevo'],
    [/aislador carrete/, 'carreto'],
    [/\| cinta bandit/, 'zuncho metalico, fleje, band it'],
    [/\| hebilla bandit/, 'hebilla para zuncho, grapa para fleje'],
    [/\| collarin/, 'abrazadera para poste'],
    [/\| esparrago/, 'perno doble rosca'],
    [/\| perno (de )?maquina/, 'tornillo de maquina'],

    // Iluminación
    [/bombillos \| bombillo|\| bombillo/, 'foco+, bombilla+'],
    [/\| portalampara|\| ramal con socket|\| soporte plafon|\| base (circular|rectangular) tres/, 'roseta+, boquilla+, socket+, soquete, portabombillo+, casquillo'],
    [/\| soporte plafon/, 'plafon+, roseton+'],
    [/spots, ojos de buey y balas \| (bala|mini bala|ojo de buey|mini ojo|base de ojo)/, 'bala+, ojo de buey+, downlight, spot empotrado'],
    [/paneles led \| (panel|lampara panel)/, 'bala led, panel bala, lampara plana, plafon led, downlight'],
    [/\| reflector/, 'proyector, faro led'],
    [/alumbrado publico/, 'lampara de poste, luminaria cobra, cobra, luminaria vial'],
    [/\| tubo (led|fluorescente)/, 'lampara de tubo, tubo de luz, neon'],
    [/\| balasto/, 'balastro'],
    [/\| cinta led/, 'tira led, manguera led'],
    [/\| extension (lineal|ramal|bombillos)/, 'luces de navidad, luces navideñas, guirnalda'],

    // Interruptores, tomas y control
    [/interruptores y conmutadores \| (interruptor|conmutador)/, 'suiche+, switche, swiche, switch, apagador'],
    [/conmutable/, 'suiche de escalera, three way, tres vias'],
    [/\| pulsador timbre/, 'boton de timbre'],
    [/\| (timbre|sirena)/, 'chicharra, zumbador+'],
    [/tomas y multitomas \| (toma|tomacorriente)/, 'tomacorriente+, toma corriente, enchufe hembra, receptaculo'],
    [/gfci/, 'toma de baño, toma anticorto, falla a tierra'],
    [/toma.*hospitalario/, 'toma naranja, grado hospitalario'],
    [/\| multitoma/, 'regleta, multiple, extension multiple'],
    [/clavijas \| clavija/, 'enchufe+, plug, enchufe macho'],
    [/\| toma aere/, 'toma volante, toma de extension'],
    [/\| fotocelda/, 'fotocontrol, sensor de luz'],
    [/sensores y fotoceldas \| sensor/, 'detector de presencia, detector de movimiento'],
    [/\| (medidor|contador)/, 'contador de luz+, medidor de energia+'],
    [/transformadores \| transformador/, 'trafo'],
    [/\| (capacitor|cap\. |condensador)/, 'condensador+, capacitor+'],
    [/\| (estabilizador|elevador)/, 'regulador de voltaje, elevador de voltaje'],
    [/\| protector (de voltaje|triple)/, 'protector de nevera, protector de electrodomesticos'],

    // Ferretería y varios
    [/\| chazo/, 'taco de pared+, tarugo+, ramplug'],
    [/\| cinta (negra )?aislante|\| cinta temflex|\| cinta ac vinilo/, 'teipe, tape, cinta de aislar, cinta negra'],
    [/\| termoencogible/, 'termoretractil, manguera termocontractil'],
    [/\| tornillo autoperforante/, 'tornillo punta de broca'],
    [/\| sonda /, 'guia pasacables, cinta pescadora, pescacables'],
    [/\| ponchadora/, 'crimpeadora'],
    [/\| copa sierra/, 'sierra copa'],
    [/\| soldadura pvc/, 'pegante pvc, pegamento pvc'],
    [/\| ventilador/, 'abanico'],
    [/\| extractor/, 'ventilador extractor']
  ];

  const limpio = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  // singular aproximado, para que «tacos», «rosetas» o «capuchones» encuentren igual
  const raiz = (w) => (w.length > 4 && /[lnrd]es$/.test(w) ? w.slice(0, -2) : w.length > 3 ? w.replace(/s$/, '') : w);
  const palabras = (s) => limpio(s).split(/[^a-z0-9ñ\/.#"-]+/).filter(Boolean).map(raiz);
  const VACIAS = new Set(['de', 'del', 'para', 'el', 'la', 'un', 'una', 'con']);

  const mapa = new Map();   // apodo -> reglas que lo usan
  let largo = 1;
  R.forEach(([, lista], k) => lista.split(',').forEach((a) => {
    const p = palabras(a.replace(/[*+]/g, ''));
    largo = Math.max(largo, p.length);
    const clave = p.join(' ');
    mapa.set(clave, [...(mapa.get(clave) || []), k]);
  }));

  const cache = new WeakMap();
  const reglasDe = (i) => {
    let s = cache.get(i);
    if (!s) {
      const t = limpio(i.sc + ' | ' + i.n);
      s = new Set();
      R.forEach(([re], k) => { if (re.test(t)) s.add(k); });
      cache.set(i, s);
    }
    return s;
  };

  /* ---------- errores de ortografía ----------
     Solo se corrige una palabra que no existe en el catálogo, en los apodos ni en el idioma elegido:
     lo bien escrito no cambia. */

  // «como suena»: b/v, s/c/z, g/j, ll/y, k/q/c, sh/ch, i/y, n antes de b o p, la h muda y las letras repetidas
  const sonido = (w) => w.replace(/[sc]h/g, '#').replace(/ph/g, 'f').replace(/h/g, '').replace(/ll/g, 'y')
    .replace(/qu(?=[ei])/g, 'k').replace(/gu(?=[ei])/g, 'G').replace(/g(?=[ei])/g, 'j').replace(/c(?=[ei])/g, 's')
    .replace(/[cq]/g, 'k').replace(/[zx]/g, 's').replace(/v/g, 'b').replace(/w/g, 'u').replace(/y(?![aeiou])/g, 'i')
    .replace(/ea/g, 'e').replace(/n(?=[bp])/g, 'm').toLowerCase().replace(/(.)\1+/g, '$1');

  // cuánto pesa cada error: confundir vocales o tocar la tecla de al lado pesa menos que escribir otra cosa
  const vecinas = new Set();
  const TECLAS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  TECLAS.forEach((fila, y) => [...fila].forEach((c, x) => [[0, 1], [1, 0], [1, -1]].forEach(([dy, dx]) => {
    const d = (TECLAS[y + dy] || '')[x + dx];
    if (d) { vecinas.add(c + d); vecinas.add(d + c); }
  })));
  const vocal = (c) => 'aeiou'.includes(c);
  const trocar = (a, b) => (a === b ? 0 : vocal(a) && vocal(b) ? 0.6 : vecinas.has(a + b) ? 0.7 : 1);
  const suelta = (c) => (vocal(c) ? 0.8 : 1);
  const distancia = (a, b) => {
    let p2 = null, p1 = [0];
    for (let y = 0; y < b.length; y++) p1.push(p1[y] + suelta(b[y]));
    for (let x = 1; x <= a.length; x++) {
      const f = [p1[0] + suelta(a[x - 1])];
      for (let y = 1; y <= b.length; y++) {
        let d = Math.min(p1[y] + suelta(a[x - 1]), f[y - 1] + suelta(b[y - 1]), p1[y - 1] + trocar(a[x - 1], b[y - 1]));
        if (p2 && y > 1 && a[x - 1] === b[y - 2] && a[x - 2] === b[y - 1]) d = Math.min(d, p2[y - 2] + 0.8);
        f.push(d);
      }
      p2 = p1; p1 = f;
    }
    return p1[b.length];
  };
  // cuánto error se perdona según el largo de lo escrito
  const tope = (n) => (n < 3 ? 0 : n === 3 ? 0.7 : n < 6 ? 1.2 : n < 8 ? 1.8 : n < 11 ? 2.6 : 3.4);

  // palabras que se escriben al pedir algo y no nombran ningún producto
  ['los', 'las', 'unos', 'unas', 'al', 'y', 'o', 'que', 'en', 'por', 'sin', 'necesito', 'nesesito', 'necesita', 'quiero', 'kiero', 'quisiera', 'busco', 'buscando',
    'tiene', 'tienen', 'tienes', 'hay', 'ay', 'me', 'regala', 'regalas', 'venden', 'vende', 'precio', 'presio', 'cuanto', 'cuando', 'vale', 'bale', 'cuesta', 'valor',
    'favor', 'fabor', 'porfa', 'porfavor', 'algo', 'ese', 'esa', 'eso', 'este', 'esta', 'tipo', 'donde', 'consigo', 'hola', 'buenas', 'buenos', 'dias', 'tardes',
    'senor', 'comprar', 'sirve', 'como', 'mi', 'su', 'se', 'le', 'lo', 'numero', 'num', 'calibre'].forEach((w) => VACIAS.add(w));

  const texto = new WeakMap();
  const textoDe = (i) => { let t = texto.get(i); if (t === undefined) { t = limpio([i.n, i.b, i.id, i.sc, i.c].join(' ')) + ' ' + (i._s || ''); texto.set(i, t); } return t; };
  const nombreDe = new WeakMap();
  const nombre = (i) => { let t = nombreDe.get(i); if (t === undefined) { t = limpio(i.n); nombreDe.set(i, t); } return t; };

  let lexico = null;   // se arma en la primera búsqueda, cuando el catálogo ya está cargado
  const armarLexico = () => {
    const catalogo = window.CATALOGO || [];
    const todo = catalogo.map(textoDe).join(' | ');
    const veces = new Map(), principales = new Set();
    const sumar = (w) => { if (w.length > 2 && !/\d/.test(w)) veces.set(w, (veces.get(w) || 0) + 1); };
    todo.split(/[^a-z]+/).forEach(sumar);
    // las palabras con que se llama cada cosa (la primera del nombre y los apodos) ganan los empates
    catalogo.forEach((i) => principales.add(nombre(i).split(/[^a-z]+/)[0]));
    [...mapa.keys()].forEach((c) => c.split(' ').forEach((w) => { sumar(w); principales.add(w); }));
    const chino = [];
    (window.palabrasExtra ? window.palabrasExtra() : []).forEach((c) => {
      if (/[\u3400-\u9fff]/.test(c)) chino.push(c); else c.split(/[^a-z]+/).forEach((w) => { sumar(w); principales.add(w); });
    });
    lexico = { todo, veces, principales, chino, memo: new Map(), lista: [...veces].map(([w, n]) => ({ w, n, s: sonido(w), p: principales.has(w) })) };
  };

  // las palabras conocidas que más se parecen a la escrita
  const parecidas = (w) => {
    let o = lexico.memo.get(w);
    if (o) return o;
    const s = sonido(w), max = tope(w.length), alcanzadas = [];
    if (s.length < 2 || new Set(w).size < 2) return [];   // «zzzz» no es ninguna palabra
    for (const c of lexico.lista) {
      if (c.s.length < s.length - max - 1) continue;
      let d = Infinity;
      if (c.s.length <= s.length + max + 1) d = Math.min(distancia(s, c.s), distancia(w, c.w));
      // a medio escribir: se compara con el principio de la palabra
      if (w.length >= 5 && c.s.length > s.length) d = Math.min(d, distancia(s, c.s.slice(0, s.length)) + 0.6);
      if (d > max) continue;
      const nota = d + (c.s[0] === s[0] ? 0 : 0.5) - (c.p ? 0.35 : 0) - Math.min(0.3, Math.log10(c.n) / 8);
      alcanzadas.push({ c, d, nota });
    }
    alcanzadas.sort((a, b) => a.nota - b.nota || b.c.n - a.c.n);
    o = alcanzadas.filter((x) => x.nota <= alcanzadas[0].nota + 0.15).slice(0, 5).map((x) => ({ w: x.c.w, d: x.d }));
    lexico.memo.set(w, o);
    return o;
  };
  const conocida = (w) => lexico.veces.has(w) || lexico.todo.includes(w);

  // lo que el cliente pudo querer escribir en una palabra
  const opciones = (w) => {
    if (w.length < 3 || /\d/.test(w) || VACIAS.has(w) || lexico.veces.has(w)) return [w];
    const r = raiz(w);
    if (lexico.todo.includes(w)) return r === w ? [w] : [w, r];
    if (r !== w && conocida(r)) return [r];
    const o = parecidas(r);
    if (o.length && o[0].d <= 1.2) return o.map((x) => x.w);
    // dos palabras pegadas: «sintaislante»
    for (let k = 3; k <= w.length - 3; k++) {
      const a = w.slice(0, k), b = w.slice(k);
      const pa = lexico.veces.has(a) ? { w: a, d: 0 } : parecidas(a)[0], pb = lexico.veces.has(b) ? { w: b, d: 0 } : parecidas(b)[0];
      if (pa && pb && pa.d + pb.d <= 1) return [pa.w + ' ' + pb.w];
    }
    return o.length ? o.map((x) => x.w) : [w];
  };

  // en chino el error es un carácter cambiado: se busca el nombre conocido que comparta casi todos
  const enChino = (q) => q.replace(/[\u3400-\u9fff]{2,}/g, (t) => {
    if (lexico.chino.includes(t) || lexico.todo.includes(t)) return ' ' + t + ' ';
    // solo se ofrecen nombres que de verdad traen artículos; a igual parecido gana el que empieza igual y más se usa
    let mejor = null, nota = 0;
    lexico.chino.forEach((c) => {
      if (Math.abs(c.length - t.length) > 1) return;
      const igual = [...c].filter((x) => t.includes(x)).length / Math.max(c.length, t.length);
      if (igual < 0.5) return;
      const clave = window.aEspanol && window.aEspanol(c);
      const usos = lexico.todo.split(c).length - 1 + (clave ? clave.reduce((s, p) => s + (lexico.veces.get(p) || 0), 0) : 0);
      const n = igual + (c[0] === t[0] ? 0.05 : 0) + Math.min(0.04, usos / 5000);
      if (usos && n > nota) { nota = n; mejor = c; }
    });
    return ' ' + (mejor || t) + ' ';
  });

  const partir = (s) => s.split(/[^a-z0-9\/.#"\u3400-\u9fff-]+/).filter(Boolean);

  /* Devuelve null si la búsqueda está bien escrita y no trae apodos; si no, { va(articulo), puntos(articulo) } */
  function plan(q) {
    if (!lexico) armarLexico();
    // apodo a medio escribir («rabo», «rabo de ra»): solo si ninguna palabra del catálogo empieza así
    const dicho = palabras(q).join(' ');
    if (dicho.length > 2 && !mapa.has(dicho) && /^[a-z ]+$/.test(dicho) && !new RegExp('(^|[^a-z])' + dicho).test(lexico.todo)) {
      const reglas = [...mapa].filter(([clave]) => clave.startsWith(dicho)).flatMap(([, rs]) => rs);
      if (reglas.length) return { frases: 1, resto: [], va: (i) => { const s = reglasDe(i); return reglas.some((k) => s.has(k)); } };
    }
    // «9 vatios» y «cable numero 12» como van escritos en los nombres
    let base = limpio(q).replace(/(\d+)\s*(?:vatios?|batios?|wat+s?)(?![a-z])/g, '$1w').replace(/(?:numero|num|calibre|n°)\s*(?=\d)/g, '#');
    let cambio = base !== limpio(q);
    const traducir = (t) => (window.aEspanol ? window.aEspanol(t) : null);
    if (/[\u3400-\u9fff]/.test(base)) base = enChino(base);
    const directo = traducir(base);
    if (directo) cambio = true;
    let w = directo || partir(base);
    // las palabras de relleno se saltan más abajo (se dejan aquí porque hay apodos que las llevan: «rabo de rata»)
    if (w.some((p) => VACIAS.has(p))) cambio = true;
    // una palabra partida en dos: «porta lampara», «benti lador»
    for (let x = 0; x + 1 < w.length; x++) {
      const a = w[x], b = w[x + 1], junta = a + b;
      if (!/^[a-z]+$/.test(junta) || (lexico.veces.has(a) && lexico.veces.has(b))) continue;
      const j = lexico.veces.has(junta) ? junta : !conocida(a) && !conocida(b) && parecidas(junta)[0] && parecidas(junta)[0].d <= 1 ? parecidas(junta)[0].w : null;
      if (j) { w.splice(x, 2, j); cambio = true; }
    }
    let ops = [];
    w.forEach((p) => {
      const o = opciones(p);
      if (o.length === 1 && o[0].includes(' ')) { cambio = true; o[0].split(' ').forEach((t) => ops.push([t])); return; }
      if (o.length !== 1 || o[0] !== p) cambio = true;
      ops.push(o);
    });
    // ya corregido, puede ser una palabra de otro idioma («lightbulv» → light bulb → bombillo)
    const despues = traducir(ops.map((o) => o[0]).join(' '));
    if (despues) { cambio = true; ops = despues.map((t) => opciones(t)); }

    const unidades = [];
    let apodo = false;
    for (let x = 0; x < ops.length;) {
      let n = Math.min(largo, ops.length - x), reglas = [];
      for (; n > 0; n--) {
        for (const [clave, rs] of mapa) {
          const p = clave.split(' ');
          // en apodos de varias palabras se perdona una letra aunque el error exista dentro de otra («rato» está en «aparato»)
          const casa = (t, k) => ops[x + k].some((o) => raiz(o) === t || (n > 1 && !lexico.veces.has(o) && distancia(sonido(raiz(o)), sonido(t)) <= (o.length > 3 ? 1 : 0.8)));
          if (p.length === n && p.every(casa)) reglas.push(...rs);
        }
        if (reglas.length) break;
      }
      if (reglas.length) {
        apodo = true;
        const va = (i) => { const s = reglasDe(i); return reglas.some((k) => s.has(k)); };
        unidades.push({ va, puntos: () => 2 });
        x += n; continue;
      }
      const o = ops[x++];
      if (o.length === 1 && VACIAS.has(o[0])) continue;
      // primero lo que se llama así, después lo que solo lo menciona
      const puntos = (i) => Math.max(...o.map((t) => { const n2 = nombre(i); return n2.startsWith(t) ? 3 : n2.includes(' ' + t) ? 2 : textoDe(i).includes(t) ? 1 : 0; }));
      unidades.push({ va: (i) => o.some((t) => textoDe(i).includes(t)), puntos, peso: o.some((t) => mapa.has(raiz(t)) || lexico.principales.has(t)) ? 1.5 : 1 });
    }
    if (!unidades.length) return null;
    // si nada cumple todo («bombillo ahorrador»), se muestra lo que más cumpla
    const catalogo = window.CATALOGO || [];
    const cuantas = (i) => unidades.reduce((s, u) => s + (u.va(i) ? u.peso || 1.5 : 0), 0);
    const todas = unidades.reduce((s, u) => s + (u.peso || 1.5), 0);
    let necesarias = todas;
    if (!catalogo.some((i) => cuantas(i) === necesarias)) {
      necesarias = catalogo.reduce((m, i) => Math.max(m, cuantas(i)), 0);
      if (!necesarias || necesarias * 2 < todas) return null;
      cambio = true;
    }
    if (!apodo && !cambio) return null;
    return {
      frases: unidades.length, resto: [],
      va: (i) => cuantas(i) >= necesarias,
      puntos: (i) => unidades.reduce((s, u) => s + (u.va(i) ? u.puntos(i) : 0), 0),
    };
  }

  window.apodos = { plan, reglas: R };
  if (typeof module !== 'undefined') module.exports = window.apodos;
})();
