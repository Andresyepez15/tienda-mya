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

  /* Devuelve null si la búsqueda no trae apodos; si no, { frases, resto, va(articulo) } */
  /* ---------- errores de ortografía ----------
     Solo se corrige una palabra que no aparece en ningún artículo ni apodo, así que una búsqueda bien escrita no cambia. */

  // «como suena»: iguala b/v, s/c/z, g/j, ll/y, k/q/c, la h muda y las letras repetidas
  const sonido = (w) => w.replace(/ch/g, '#').replace(/h/g, '').replace(/ll/g, 'y').replace(/qu(?=[ei])/g, 'k').replace(/gu(?=[ei])/g, 'G')
    .replace(/g(?=[ei])/g, 'j').replace(/c(?=[ei])/g, 's').replace(/[cq]/g, 'k').replace(/[zx]/g, 's').replace(/v/g, 'b').replace(/w/g, 'u').replace(/y$/, 'i')
    .toLowerCase().replace(/(.)\1+/g, '$1');

  // letras cambiadas, sobrantes, faltantes o invertidas entre dos palabras
  const distancia = (a, b) => {
    let p2 = [], p1 = Array.from({ length: b.length + 1 }, (_, k) => k);
    for (let x = 1; x <= a.length; x++) {
      const f = [x];
      for (let y = 1; y <= b.length; y++) {
        let d = Math.min(p1[y] + 1, f[y - 1] + 1, p1[y - 1] + (a[x - 1] === b[y - 1] ? 0 : 1));
        if (x > 1 && y > 1 && a[x - 1] === b[y - 2] && a[x - 2] === b[y - 1]) d = Math.min(d, p2[y - 2] + 1);
        f.push(d);
      }
      p2 = p1; p1 = f;
    }
    return p1[b.length];
  };

  const texto = new WeakMap();
  const textoDe = (i) => { let t = texto.get(i); if (t === undefined) { t = limpio([i.n, i.b, i.id, i.sc, i.c].join(' ')); texto.set(i, t); } return t; };
  let lexico = null;   // se arma en la primera búsqueda, cuando el catálogo ya está cargado
  const armarLexico = () => {
    const todo = (window.CATALOGO || []).map(textoDe).join(' | ');
    const veces = new Map();
    const sumar = (w) => { if (w.length > 2 && !/\d/.test(w)) veces.set(w, (veces.get(w) || 0) + 1); };
    todo.split(/[^a-z]+/).forEach(sumar);
    [...mapa.keys()].forEach((c) => c.split(' ').forEach(sumar));
    lexico = { todo, veces, lista: [...veces].map(([w, n]) => ({ w, n, s: sonido(w) })), memo: new Map() };
  };

  // palabras que el cliente pudo querer escribir
  const opciones = (w) => {
    if (w.length < 3 || /\d/.test(w) || VACIAS.has(w) || lexico.veces.has(w)) return [w];
    const r = raiz(w);
    if (lexico.todo.includes(w)) return r === w ? [w] : [w, r];
    if (r !== w && (lexico.veces.has(r) || lexico.todo.includes(r))) return [r];
    let o = lexico.memo.get(w);
    if (o) return o;
    const s = sonido(r), tope = s.length < 4 ? 0 : s.length < 7 ? 1 : 2;
    let mejor = Infinity, halladas = [];
    for (const c of lexico.lista) {
      if (Math.abs(c.s.length - s.length) > tope) continue;
      const d = distancia(s, c.s);
      if (d > tope) continue;
      // a igual distancia se prefiere la que empieza igual
      const nota = d * 10 + (c.s[0] === s[0] ? 0 : 1);
      if (nota < mejor) { mejor = nota; halladas = [c]; } else if (nota === mejor) halladas.push(c);
    }
    o = halladas.sort((a, b) => b.n - a.n).slice(0, 8).map((c) => c.w);
    if (!o.length) {
      // dos palabras pegadas: «cintaaislante»
      for (let k = 3; k <= w.length - 3; k++) if (lexico.veces.has(w.slice(0, k)) && lexico.veces.has(w.slice(k))) { o = [w.slice(0, k) + ' ' + w.slice(k)]; break; }
    }
    if (!o.length) o = [w];
    lexico.memo.set(w, o);
    return o;
  };

  /* Devuelve null si la búsqueda está bien escrita y no trae apodos; si no, { frases, resto, va(articulo) } */
  function plan(q) {
    if (!lexico) armarLexico();
    // apodo a medio escribir («rabo», «rabo de ra»): solo si ninguna palabra del catálogo empieza así
    const dicho = palabras(q).join(' ');
    if (dicho.length > 2 && !mapa.has(dicho) && /^[a-z ]+$/.test(dicho) && !new RegExp('(^|[^a-z])' + dicho).test(lexico.todo)) {
      const reglas = [...mapa].filter(([clave]) => clave.startsWith(dicho)).flatMap(([, rs]) => rs);
      if (reglas.length) return { frases: 1, resto: [], va: (i) => { const s = reglasDe(i); return reglas.some((k) => s.has(k)); } };
    }
    let w = limpio(q).split(/[^a-z0-9\/.#"-]+/).filter(Boolean);
    // una palabra partida en dos: «porta lampara»
    for (let x = 0; x + 1 < w.length; x++) {
      const junta = w[x] + w[x + 1];
      if (!VACIAS.has(w[x]) && lexico.veces.has(junta) && (!lexico.veces.has(w[x]) || !lexico.veces.has(w[x + 1]))) w.splice(x, 2, junta);
    }
    let cambio = false;
    const ops = [];
    w.forEach((p) => {
      const o = opciones(p);
      if (o.length === 1 && o[0].includes(' ')) { cambio = true; o[0].split(' ').forEach((t) => ops.push([t])); return; }
      if (o.length !== 1 || o[0] !== p) cambio = true;
      ops.push(o);
    });
    const unidades = [];
    let apodo = false;
    for (let x = 0; x < ops.length;) {
      let n = Math.min(largo, ops.length - x), reglas = [];
      for (; n > 0; n--) {
        for (const [clave, rs] of mapa) {
          const p = clave.split(' ');
          // en apodos de varias palabras se perdona una letra aunque el error exista dentro de otra («rato» está en «aparato»)
          const casa = (t, k) => ops[x + k].some((o) => raiz(o) === t || (n > 1 && o.length > 3 && !lexico.veces.has(o) && distancia(sonido(raiz(o)), sonido(t)) <= 1));
          if (p.length === n && p.every(casa)) reglas.push(...rs);
        }
        if (reglas.length) break;
      }
      if (reglas.length) { apodo = true; unidades.push((i) => { const s = reglasDe(i); return reglas.some((k) => s.has(k)); }); x += n; continue; }
      const o = ops[x++];
      if (o.length === 1 && VACIAS.has(o[0])) continue;
      unidades.push((i) => o.some((t) => textoDe(i).includes(t)));
    }
    if ((!apodo && !cambio) || !unidades.length) return null;
    return { frases: unidades.length, resto: [], va: (i) => unidades.every((f) => f(i)) };
  }

  window.apodos = { plan, reglas: R };
  if (typeof module !== 'undefined') module.exports = window.apodos;
})();
