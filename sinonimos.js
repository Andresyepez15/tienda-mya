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
  // Errores de una letra en los apodos («rabo de rato»): solo se perdonan en palabras que no existen en el catálogo.
  let conocidas = null;
  const unaLetra = (a, b) => {
    if (Math.abs(a.length - b.length) > 1) return false;
    let x = 0;
    while (x < a.length && a[x] === b[x]) x++;
    return a.slice(x + 1) === b.slice(x + 1) || a.slice(x) === b.slice(x + 1) || a.slice(x + 1) === b.slice(x) ||
      (a[x] === b[x + 1] && a[x + 1] === b[x] && a.slice(x + 2) === b.slice(x + 2));
  };
  const reglasPara = (trozo) => {
    const exacta = mapa.get(trozo.join(' '));
    if (exacta) return exacta;
    conocidas = conocidas || new Set((window.CATALOGO || []).flatMap((i) => palabras([i.n, i.b, i.sc, i.c].join(' '))));
    const parecidas = [];
    for (const [clave, reglas] of mapa) {
      const p = clave.split(' ');
      if (p.length === trozo.length && trozo.every((w, k) => w === p[k] || (w.length > 3 && !/\d/.test(w) && !conocidas.has(w) && unaLetra(w, p[k])))) parecidas.push(...reglas);
    }
    return parecidas.length ? parecidas : undefined;
  };

  function plan(q) {
    const w = palabras(q), frases = [], resto = [];
    for (let x = 0; x < w.length;) {
      let n = Math.min(largo, w.length - x), reglas;
      for (; n > 0; n--) { reglas = reglasPara(w.slice(x, x + n)); if (reglas) break; }
      if (reglas) { frases.push(reglas); x += n; } else { if (!VACIAS.has(w[x])) resto.push(w[x]); x++; }
    }
    if (!frases.length) return null;
    return { frases: frases.length, resto, va: (i) => { const s = reglasDe(i); return frases.every((f) => f.some((k) => s.has(k))); } };
  }

  window.apodos = { plan, reglas: R };
  if (typeof module !== 'undefined') module.exports = window.apodos;
})();
