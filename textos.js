/* Textos sencillos «para qué sirve» de cada artículo. Se arman a partir del nombre, así que
   los artículos nuevos también reciben el suyo. Reglas: la primera que coincide gana. */
(function () {
  // [patrón sobre el nombre en minúsculas, qué es, para qué sirve]
  const R = [
    /* ---- casos particulares (van primero) ---- */
    [/^soldadura pvc/, 'Pegante para tubería PVC.', 'Une y sella tubos y accesorios plásticos para que no se suelten ni dejen pasar agua.'],
    [/^toma rj/, 'Toma de pared para internet.', 'Es el punto donde se conecta el cable de red del computador o el televisor.'],
    [/^cable .*(antifraude|concentric)/, 'Cable de entrada con el conductor protegido para que nadie lo pueda intervenir.', 'Lleva la energía desde la red hasta el contador.'],
    [/^cable trenzado/, 'Varios cables entorchados entre sí.', 'Se usa en redes aéreas y en la entrada de energía de casas y negocios.'],
    [/^cable .*desnudo/, 'Cable de cobre sin forro.', 'Se usa como línea de tierra, para proteger a las personas y los equipos ante una falla eléctrica.'],
    [/^cable thhn|^cable .*thhn/, 'Cable de cobre de varios hilos forrado en plástico, más flexible que el alambre.', 'Lleva la electricidad por dentro de la tubería a tableros, tomas y equipos.'],
    [/^tee de caucho/, 'Adaptador de enchufe en forma de T.', 'Convierte una toma en varias para conectar más de un aparato.'],
    [/^juego de bushing/, 'Juego de boquillas para tubería.', 'Remata la punta del tubo dentro de la caja para que el cable no se pele.'],
    [/^juego de terminal/, 'Juego de puntas aislantes para cables de media tensión.', 'Termina y protege el extremo del cable donde se conecta al equipo o a la red.'],
    [/^juego de empalme/, 'Kit para unir o derivar cables.', 'Permite hacer una unión segura y aislada, incluso bajo tierra o con humedad.'],
    [/^juego de bombillo/, 'Juego de bombillos.', 'Da luz en casas y negocios.'],
    [/^cinta (neoflex|neon)/, 'Tira de luz flexible con efecto de neón.', 'Sirve para hacer avisos, figuras y decorar fachadas, muebles y techos.'],
    [/^cinta bandit/, 'Fleje de acero.', 'Sujeta firmemente cajas, herrajes y tubos a los postes.'],
    [/^cinta .*aislante/, 'Cinta para aislar.', 'Cubre empalmes y uniones para que no haya contacto con partes con corriente.'],
    [/^arrancador sodio/, 'Pieza de arranque para lámparas de sodio.', 'Ayuda a que las lámparas grandes de alumbrado enciendan.'],
    [/^riel (din|omega)/, 'Riel metálico para tableros.', 'Sobre él se enganchan los breakers y demás equipos de control.'],
    [/^riel (para )?spot|^riel spot/, 'Riel con corriente para lámparas dirigibles.', 'Permite colocar y mover los spots a lo largo del techo.'],
    [/^soporte (bipin|gu10|colgante de caucho)|sockets?$/, 'Base donde se conecta el bombillo o el tubo.', 'Sirve para instalarlo y darle energía.'],
    [/^base (de )?(ojo de buey|de sobreponer)|^base de/, 'Base decorativa para bombillo.', 'Sostiene el bombillo en el techo, empotrado o por encima.'],
    [/^bombona/, 'Vidrio protector para lámpara.', 'Cubre el bombillo y lo resguarda de golpes, polvo y agua.'],
    [/^rodamiento/, 'Balinera.', 'Permite que un eje gire suave; se cambia en motores y máquinas cuando suena o se traba.'],
    [/^cadena/, 'Cadena de usos varios.', 'Sirve para colgar, sujetar o asegurar objetos y lámparas.'],
    /* ---- cables ---- */
    [/^alambre thhn|^alambre /, 'Alambre de cobre de un solo hilo, forrado en plástico.', 'Sirve para llevar la electricidad a tomas, interruptores y lámparas, casi siempre por dentro de tubería en casas, locales e industrias.'],
    [/^cable .*(hal[oó]geno|lszh)/, 'Cable de cobre con un forro que en un incendio produce poco humo y no suelta gases tóxicos.', 'Se usa en sitios donde se reúne mucha gente, como clínicas, colegios, hoteles y centros comerciales.'],
    [/^cable .*soldador/, 'Cable grueso y muy flexible, con forro resistente.', 'Conecta el equipo de soldar con el portaelectrodo y la pinza de tierra; también se usa para unir baterías.'],
    [/^cable .*(veh[ií]culo|automotriz|awm)/, 'Cable delgado y flexible, resistente al calor.', 'Se usa en la instalación eléctrica de carros y motos, y en el cableado interno de equipos.'],
    [/^cable .*encauchetado/, 'Cable con varios conductores dentro de una funda gruesa y flexible.', 'Ideal para extensiones, motobombas, herramientas y máquinas que se mueven o están expuestas a golpes y humedad.'],
    [/^cable .*d[uú]plex/, 'Dos cables delgados unidos uno al lado del otro.', 'Sirve para extensiones livianas y para conectar lámparas y aparatos de poco consumo.'],
    [/^cable .*(acometida)/, 'Cable para la entrada de energía.', 'Lleva la electricidad desde la red de la calle hasta el contador o el tablero del inmueble.'],
    [/^cable .*(acsr|aaac|alumin)/, 'Cable de aluminio, liviano y resistente.', 'Se usa en redes eléctricas aéreas y en alimentadores para transportar energía a distancias largas.'],
    [/^cable .*desnudo/, 'Cable de cobre sin forro.', 'Se usa como línea de tierra, para proteger a las personas y los equipos ante una falla eléctrica.'],
    [/^cable .*(solar|fotovolt)/, 'Cable preparado para soportar sol y lluvia.', 'Conecta los paneles solares con el regulador o el inversor.'],
    [/^cable .*(coaxial|rg ?-?6|rg ?-?59)/, 'Cable para señal de televisión y cámaras.', 'Lleva la imagen desde la antena, el operador o la cámara hasta el televisor o el grabador.'],
    [/^cable .*(utp|cat|red)|^utp /, 'Cable de red con hilos trenzados.', 'Conecta computadores, cámaras, teléfonos y equipos de internet.'],
    [/^cable .*tel[eé]f/, 'Cable para línea telefónica.', 'Lleva la señal del teléfono o citófono hasta el punto donde se necesita.'],
    [/^cable .*(siliconad|alta temperatura)/, 'Cable que aguanta temperaturas altas.', 'Se usa cerca de hornos, resistencias, lámparas y otros equipos que calientan.'],
    [/^cable /, 'Cable eléctrico forrado.', 'Sirve para llevar la electricidad desde el tablero hasta los puntos o equipos que la necesitan.'],
    [/^patch cord/, 'Cable de red corto con conectores ya puestos en las dos puntas.', 'Se enchufa directo entre el computador, el módem, el router o el panel de red.'],

    /* ---- iluminación ---- */
    [/l[aá]mpara .*emergencia|^aviso /, 'Luz con batería propia.', 'Se enciende sola cuando se va la energía, para que las personas puedan ver la salida y moverse con seguridad.'],
    [/(alumbrado p[uú]blico|l[aá]mpara p[uú]blica)/, 'Luminaria grande para exteriores.', 'Ilumina calles, parqueaderos, parques y patios durante la noche.'],
    [/^l[aá]mpara .*herm[eé]tic/, 'Lámpara sellada contra el agua y el polvo.', 'Ideal para parqueaderos, bodegas, talleres, lavaderos y otros sitios húmedos o con suciedad.'],
    [/^l[aá]mpara .*(colgante|colmena)/, 'Lámpara decorativa para techo.', 'Da luz y buena presentación a locales, talleres, oficinas y espacios del hogar.'],
    [/^l[aá]mpara .*(recargable)/, 'Lámpara con batería que se carga y se puede llevar a donde haga falta.', 'Útil en apagones, ventas al aire libre, camping y trabajos sin toma cercana.'],
    [/^l[aá]mpara/, 'Lámpara lista para instalar.', 'Ilumina habitaciones, cocinas, locales, oficinas y zonas de trabajo.'],
    [/^luminaria/, 'Luminaria para exteriores.', 'Ilumina calles, fachadas, parqueaderos y zonas comunes.'],
    [/^bombillo .*solar/, 'Bombillo con batería que se carga con energía solar.', 'Sirve para tener luz donde no hay toma eléctrica o cuando se va la energía.'],
    [/^bombillo .*infrarrojo/, 'Bombillo que además de luz produce calor.', 'Se usa para criar pollos y lechones, mantener comida caliente y en algunos tratamientos.'],
    [/^bombillo .*estrobosc/, 'Bombillo que destella rápidamente.', 'Sirve para llamar la atención en fiestas, avisos y señales de alerta.'],
    [/^bombillo|^vintage /, 'Bombillo que se enrosca en la lámpara.', 'Da luz en casas, negocios y decoraciones; si es LED, gasta mucha menos energía que los antiguos.'],
    [/^panel solar/, 'Panel que convierte la luz del sol en electricidad.', 'Sirve para generar energía propia en casas, fincas y negocios, sola o junto con la red.'],
    [/^panel .*emergencia/, 'Panel LED con respaldo de batería.', 'Alumbra normalmente y sigue encendido cuando se va la energía.'],
    [/^panel/, 'Lámpara LED plana y delgada.', 'Se instala en el techo, empotrada o por encima, y da una luz pareja en salas, cocinas, oficinas y locales.'],
    [/^chasis-base/, 'Marco para montar un panel LED.', 'Permite instalar el panel por encima del techo cuando no se puede empotrar.'],
    [/^reflector/, 'Foco potente que resiste la intemperie.', 'Ilumina patios, canchas, fachadas, avisos y bodegas.'],
    [/^(mini )?bala /, 'Luz LED pequeña y redonda.', 'Se usa para resaltar pisos, escaleras, vitrinas, techos y muebles.'],
    [/ojo de buey/, 'Lámpara pequeña que se empotra en el techo.', 'Da luz puntual en salas, pasillos, baños y vitrinas.'],
    [/^spot|^riel spot/, 'Lámpara dirigible que se monta sobre un riel.', 'Permite apuntar la luz a cuadros, vitrinas y productos en locales y casas.'],
    [/^aplique|^farol/, 'Lámpara de pared.', 'Ilumina y decora fachadas, pasillos, terrazas y habitaciones.'],
    [/^tortuga/, 'Lámpara compacta y resistente para pared o techo.', 'Se usa en entradas, pasillos, escaleras y exteriores.'],
    [/^tubo (led|t8|t5)|^tubo .*(led|puntas)/, 'Tubo de luz LED.', 'Reemplaza a los tubos fluorescentes en oficinas, locales, bodegas y cocinas.'],
    [/^cinta (led|cob)|^manguera de led/, 'Tira flexible con luces LED.', 'Sirve para decorar y alumbrar techos, muebles, avisos, escaleras y fachadas.'],
    [/^perfil/, 'Riel de aluminio para cinta LED.', 'Protege la cinta, ayuda a que no se caliente y deja la instalación con buena presentación.'],
    [/^driver|^adaptador .*cinta|^adaptador de cinta/, 'Fuente o adaptador para iluminación LED.', 'Entrega a la cinta o manguera LED la energía que necesita para encender y funcionar bien.'],
    [/^m[oó]dulo/, 'Módulo de luces LED.', 'Se usa dentro de avisos luminosos y letras para iluminarlos.'],
    [/^chasis/, 'Carcasa de lámpara de pared para exterior.', 'Protege la luz en fachadas, bodegas y parqueaderos.'],
    [/^extensi[oó]n (lineal|ramal|bombillos)|^ramal/, 'Guirnalda o cable con puntos de luz.', 'Sirve para decorar terrazas, jardines, fiestas y la temporada de Navidad.'],
    [/^balasto/, 'Equipo que alimenta los tubos fluorescentes.', 'Hace que el tubo encienda y trabaje de forma estable; se cambia cuando la lámpara parpadea o no prende.'],
    [/^portal[aá]mpara|^plaf[oó]n|^soporte plaf[oó]n|^roseta/, 'Base donde se enrosca el bombillo.', 'Sirve para instalarlo en el techo, la pared o colgando de un cable.'],
    [/^fotocelda/, 'Sensor de luz.', 'Prende las lámparas cuando oscurece y las apaga cuando amanece, sin tocar ningún interruptor.'],
    [/^sensor/, 'Sensor que detecta movimiento.', 'Prende la luz cuando alguien pasa y la apaga después, para ahorrar energía.'],

    /* ---- protección y tableros ---- */
    [/^breaker|^dpx/, 'Interruptor automático de protección (también llamado taco).', 'Corta la corriente cuando hay un cortocircuito o se conecta más de lo que el circuito aguanta, para evitar daños e incendios.'],
    [/^tablero/, 'Caja donde se instalan los breakers.', 'Reparte la electricidad en varios circuitos y permite cortar cada uno por separado.'],
    [/^peine/, 'Barra que une varios breakers.', 'Reparte la energía entre ellos dentro del tablero de forma ordenada y sin puentes de cable.'],
    [/^fusible/, 'Pieza de protección que se funde cuando hay demasiada corriente.', 'Corta el paso de energía para cuidar el transformador o el equipo, y luego se reemplaza.'],
    [/^cortacircuito/, 'Portafusible para redes de media tensión.', 'Protege los transformadores en poste y permite desconectarlos.'],
    [/^pararrayo/, 'Protector contra descargas de rayos.', 'Desvía a tierra los picos de voltaje para que no dañen el transformador ni la red.'],
    [/^dps/, 'Protector contra picos de voltaje.', 'Cuida los equipos de la casa o la empresa cuando cae un rayo o hay subidas bruscas de energía.'],
    [/^protector/, 'Protector de voltaje para aparatos.', 'Desconecta el equipo cuando la energía sube o baja demasiado y lo vuelve a conectar cuando se normaliza.'],
    [/^cuchilla/, 'Interruptor de palanca de gran capacidad.', 'Sirve para conectar y desconectar manualmente una línea de energía.'],
    [/^bloque|^bornera/, 'Pieza de conexión con varios puestos.', 'Permite unir y repartir cables de forma firme y ordenada dentro de tableros y cajas.'],

    /* ---- control y arranque ---- */
    [/^contactor/, 'Interruptor que se acciona con electricidad.', 'Enciende y apaga motores, bombas, compresores y cargas grandes desde un botón o un control automático.'],
    [/^rel[eé] t[eé]rmico/, 'Protector para motores.', 'Se pone junto al contactor y apaga el motor si se está forzando o recalentando.'],
    [/^rele?vo|^rel[eé]/, 'Pequeño interruptor que se activa con una señal eléctrica.', 'Se usa en tableros de control para que un circuito maneje a otro.'],
    [/^base para relevo/, 'Zócalo donde se enchufa un relevo.', 'Facilita cablearlo y cambiarlo sin desarmar el tablero.'],
    [/^base para fotocelda/, 'Base donde se instala la fotocelda.', 'Permite conectarla y cambiarla fácilmente.'],
    [/^bobina/, 'Repuesto para contactor.', 'Es la parte que, al recibir energía, hace que el contactor cierre; se cambia cuando se quema.'],
    [/^guardamotor/, 'Protector e interruptor para motores.', 'Enciende y apaga el motor y lo desconecta si hay sobrecarga o cortocircuito.'],
    [/^arrancador/, 'Equipo listo para encender motores.', 'Arranca, detiene y protege bombas, compresores y máquinas.'],
    [/^conmutador/, 'Selector de varias posiciones.', 'Permite cambiar entre fuentes o modos de trabajo, por ejemplo entre la red y una planta.'],
    [/^pulsador/, 'Botón para tableros de control.', 'Sirve para arrancar o detener máquinas y equipos; el rojo se suele usar para parar y el verde para encender.'],
    [/^piloto/, 'Luz indicadora de tablero.', 'Muestra si un equipo está encendido, apagado o en falla.'],
    [/^microswitch/, 'Interruptor pequeño que se activa con un toque.', 'Detecta cuando una puerta, palanca o pieza llega a su sitio.'],
    [/^programador/, 'Reloj programable.', 'Enciende y apaga luces o equipos a las horas y días que usted elija.'],
    [/^control nivel/, 'Control automático de nivel de agua.', 'Prende y apaga la motobomba según el tanque esté vacío o lleno.'],
    [/^presostato/, 'Control por presión.', 'Enciende y apaga la motobomba o el compresor según la presión que haya.'],
    [/^fuente/, 'Fuente de poder.', 'Convierte la energía de la red a 12 voltios para alimentar luces LED, cámaras y equipos de control.'],
    [/^capacitor|^cap\. |^condensador/, 'Condensador para motores y aparatos.', 'Ayuda a que ventiladores, bombas o compresores arranquen y funcionen; se cambia cuando el motor zumba y no gira.'],
    [/^timbre/, 'Timbre eléctrico.', 'Avisa con sonido cuando alguien llama a la puerta o para marcar turnos.'],
    [/^sirena/, 'Sirena de alarma.', 'Emite un sonido fuerte para avisar emergencias o cambios de turno.'],

    /* ---- tomas e interruptores ---- */
    [/^interruptor ?\+ ?toma/, 'Interruptor y toma en una sola pieza.', 'Permite prender la luz y conectar un aparato en el mismo punto de la pared.'],
    [/^interruptor/, 'Interruptor de pared.', 'Sirve para prender y apagar las luces.'],
    [/^toma .*(coaxial|tel)/, 'Toma de pared para televisión o teléfono.', 'Deja el punto de señal ordenado y con buena presentación.'],
    [/^toma|^tomacorriente/, 'Toma eléctrica.', 'Es el punto donde se conectan los aparatos a la energía.'],
    [/^clavija/, 'Enchufe para armar en la punta de un cable.', 'Sirve para hacer extensiones o reemplazar un enchufe dañado.'],
    [/^extensi[oó]n/, 'Cable de extensión.', 'Lleva la energía a donde no alcanza el cable del aparato.'],
    [/^multitoma/, 'Regleta con varias tomas.', 'Permite conectar varios aparatos a un solo punto, con puertos USB para cargar el celular.'],
    [/^face plate/, 'Tapa de pared para puntos de red.', 'Sostiene los conectores de internet o teléfono y deja el punto terminado.'],
    [/^tapa|^suplemento/, 'Tapa o complemento para cajas eléctricas.', 'Cierra la caja o le da más espacio, y deja la instalación protegida y bien presentada.'],
    [/^torre mecanismo|^pomos/, 'Accesorio de instalación.', 'Complementa el montaje de cajas, puertas y mecanismos.'],

    /* ---- canalización ---- */
    [/^tubo/, 'Tubo para proteger cables.', 'Por dentro se pasan los cables para que queden protegidos de golpes, humedad y roedores.'],
    [/^curva/, 'Tubo doblado.', 'Permite que la tubería cambie de dirección sin maltratar los cables.'],
    [/^uni[oó]n/, 'Pieza para empalmar dos tramos.', 'Une tubos o canaletas para alargar el recorrido de los cables.'],
    [/^(conector|adaptador).*(liqui|emt|imc|pvc|coraza)/, 'Conector para tubería.', 'Fija el tubo o la coraza a la caja o al tablero para que no se suelte.'],
    [/^coraza|^flexiconduit|^acople flexible/, 'Tubería flexible.', 'Protege los cables en tramos con curvas o vibración, como la llegada a motores y equipos.'],
    [/^conduleta/, 'Caja pequeña con tapa que va en la tubería.', 'Facilita halar los cables y hacer giros o derivaciones.'],
    [/^capacete/, 'Remate para la punta del tubo de entrada.', 'Evita que el agua entre a la tubería de la acometida.'],
    [/^canaleta/, 'Ducto plástico con tapa que se pega a la pared.', 'Lleva y esconde cables sin necesidad de romper muros.'],
    [/^[aá]ngulo (externo|interno|plano)?|^derivaci[oó]n|^tee para/, 'Accesorio para canaleta.', 'Cubre esquinas y cruces para que el recorrido quede completo y bien presentado.'],
    [/^caja .*tierra/, 'Caja para el punto de tierra.', 'Deja accesible la varilla de puesta a tierra para revisarla.'],
    [/^caja|^cofre/, 'Caja para instalaciones eléctricas.', 'Guarda y protege empalmes, tomas, interruptores o equipos.'],
    [/^puerta|^bandeja/, 'Puerta o gabinete metálico.', 'Protege tableros y equipos y permite abrirlos para revisarlos.'],
    [/^sonda/, 'Cinta guía para cablear.', 'Se mete por la tubería para halar los cables de un extremo a otro.'],
    [/^doblador/, 'Herramienta para doblar tubo.', 'Permite hacer curvas en la tubería a la medida en la obra.'],
    [/^caucho/, 'Empaque de caucho.', 'Protege el cable en la entrada de tubos y cajas.'],
    [/^prensa estopa/, 'Sello para la entrada de un cable.', 'Sujeta el cable donde entra a una caja e impide que pasen agua y polvo.'],
    [/^organizador|^rack/, 'Accesorio para equipos de red y video.', 'Mantiene ordenados y protegidos los equipos y sus cables.'],
    [/^espiral/, 'Cinta plástica en espiral.', 'Agrupa y protege varios cables para que no queden sueltos.'],

    /* ---- conexión, aislamiento y tierra ---- */
    [/^terminal/, 'Puntera metálica que se pone en el extremo del cable.', 'Permite conectarlo firme a un tornillo o borne, sin hilos sueltos ni falsos contactos.'],
    [/^conector/, 'Pieza para unir cables.', 'Hace empalmes firmes y seguros entre conductores.'],
    [/^empalme/, 'Kit para unir o derivar cables.', 'Permite hacer una unión segura y aislada, incluso en exteriores.'],
    [/^termoencogible/, 'Manguito plástico que se encoge con calor.', 'Aísla y protege empalmes y terminales dejando un acabado limpio.'],
    [/^cinta aislante|^cinta .*(vinilo|autofund|scotch|temflex)|^rubatex/, 'Cinta para aislar.', 'Cubre empalmes y uniones para que no haya contacto con partes con corriente.'],
    [/^cinta/, 'Cinta de trabajo.', 'Sirve para sujetar, marcar o proteger durante la instalación.'],
    [/^varilla/, 'Barra que se entierra en el suelo.', 'Hace parte de la puesta a tierra, que protege a las personas y los equipos ante una falla.'],
    [/^platina/, 'Barra plana de cobre.', 'Se usa en tableros para repartir grandes cantidades de corriente.'],
    [/^soldadura|^molde/, 'Material para soldar.', 'Sirve para unir metales y hacer uniones firmes y duraderas, como las de puesta a tierra.'],
    [/^kit puesta a tierra/, 'Conjunto para puesta a tierra.', 'Trae lo necesario para aterrizar una instalación y protegerla.'],
    [/^bolsa hidrosolta|^bolsa/, 'Material para mejorar la puesta a tierra.', 'Se pone alrededor de la varilla para que la tierra conduzca mejor.'],

    /* ---- transformadores, respaldo y medición ---- */
    [/^transformador/, 'Equipo que cambia el nivel de voltaje.', 'Entrega a cada instalación o equipo el voltaje que necesita.'],
    [/^estabilizador|^elevador|regulador de voltaje/, 'Regulador de voltaje.', 'Mantiene la energía estable para que computadores, neveras y equipos no se dañen con las subidas y bajadas.'],
    [/^ups/, 'Respaldo de energía con batería.', 'Si se va la luz, mantiene encendidos el computador y otros equipos el tiempo suficiente para guardar y apagar.'],
    [/^bater[ií]a/, 'Batería recargable sellada.', 'Se usa en UPS, alarmas y sistemas solares para guardar energía.'],
    [/^medidor|^contador/, 'Contador de energía.', 'Registra cuánta electricidad se consume.'],
    [/^term[oó]metro/, 'Medidor de temperatura sin contacto.', 'Permite saber qué tan caliente está un equipo o una conexión con solo apuntar.'],

    /* ---- ventilación ---- */
    [/^ventilador/, 'Ventilador.', 'Refresca el ambiente; los solares traen panel y batería para funcionar aun sin energía.'],
    [/^extractor/, 'Extractor de aire.', 'Saca el calor, los olores y la humedad de baños, cocinas y locales.'],

    /* ---- ferretería y herrajes ---- */
    [/^grapa/, 'Grapa de sujeción.', 'Fija tubos y cables a la pared, el techo o el riel.'],
    [/^amarre/, 'Correa plástica que se ajusta y queda fija.', 'Sirve para agrupar y ordenar cables.'],
    [/^abrazadera/, 'Aro metálico que se aprieta.', 'Sujeta tubos, mangueras y herrajes en su lugar.'],
    [/^riel/, 'Riel metálico perforado.', 'Sirve de soporte para colgar tubería, bandejas y equipos.'],
    [/^tornillo/, 'Tornillo.', 'Fija piezas, cajas y soportes en lámina, madera o panel de yeso.'],
    [/^arandela/, 'Arandela.', 'Va entre la tuerca y la pieza para apretar mejor y no maltratar la superficie.'],
    [/^tuerca/, 'Tuerca.', 'Asegura pernos y espárragos.'],
    [/^perno|^pernos|^esp[aá]rrago/, 'Perno o barra roscada.', 'Une y asegura estructuras y herrajes.'],
    [/^chazo|^chazos/, 'Chazo o anclaje.', 'Permite atornillar con firmeza en paredes, pisos y techos de concreto o ladrillo.'],
    [/^juego de bushing|^juego/, 'Juego de boquillas para tubería.', 'Remata la punta del tubo dentro de la caja para que el cable no se pele.'],
    [/^collar[ií]n|^percha|^cruceta|^diagonal|^grillete|^guardacabo|^perros|^nudo|^retenci[oó]n|^pletina|^hebilla|^ojo|^pines|^vigueta|^muerto|^alambr[oó]n|^soporte .*(tensi|horquilla|alambr)/, 'Herraje para redes eléctricas.', 'Sirve para sujetar, tensar o apoyar cables y equipos en postes y estructuras.'],
    [/^aislador/, 'Aislador.', 'Sostiene el cable en el poste o el barraje sin que la corriente pase a la estructura.'],
    [/^soporte|^base/, 'Soporte.', 'Sirve para apoyar y fijar equipos o tuberías.'],
    [/^broca|^copa sierra/, 'Accesorio para taladro.', 'Sirve para abrir huecos en muro, lámina o madera.'],
    [/^disco/, 'Disco de corte.', 'Se pone en la pulidora para cortar metal y otros materiales.'],
    [/^ponchadora/, 'Herramienta para armar cables de red.', 'Fija los conectores en la punta del cable.'],
    [/^cemento/, 'Cemento.', 'Se usa en obra para pegar, resanar y fijar.'],
    [/^sika|espuma/, 'Espuma expansiva.', 'Rellena y sella huecos y juntas en muros y alrededor de tubos.'],
    [/^limpiador/, 'Limpiador en aerosol para contactos.', 'Quita suciedad y óxido de partes eléctricas sin mojarlas.'],
    [/^manguera succi/, 'Manguera reforzada.', 'Sirve para succionar y conducir agua, por ejemplo con una motobomba.'],
    [/^v[aá]lvula/, 'Válvula de retención.', 'Deja pasar el agua en un solo sentido e impide que se devuelva.'],
    [/^ventana|^bombona|^cadena|^rodamientos/, 'Artículo de ferretería.', 'Complementa trabajos de mantenimiento, montaje e instalación.']
  ];

  // detalles que se leen del nombre y se explican en palabras sencillas
  function detalles(n) {
    const d = [];
    const k = n.match(/(\d{4})\s?k\b/i);
    if (k) d.push(+k[1] <= 3500 ? 'Su luz es cálida (amarillita), agradable para descansar.' : +k[1] <= 4500 ? 'Su luz es neutra, ni muy blanca ni muy amarilla.' : 'Su luz es blanca, buena para trabajar y ver con claridad.');
    else if (/luz c[aá]lida/i.test(n)) d.push('Su luz es cálida (amarillita).');
    else if (/luz (blanca|fr[ií]a)/i.test(n)) d.push('Su luz es blanca.');
    if (/\brgb\b|multicolor/i.test(n)) d.push('Cambia de color.');
    const ip = n.match(/ip\s?(\d{2})/i);
    if (ip && +ip[1] >= 65) d.push('Resiste agua y polvo, así que sirve en exteriores.');
    if (/sensor de movimiento/i.test(n) && !/^sensor/i.test(n)) d.push('Trae sensor: enciende al detectar movimiento.');
    if (/\bsolar\b/i.test(n) && !/^(panel solar|bombillo|ventilador|cable)/i.test(n)) d.push('Funciona con energía solar.');
    return d.slice(0, 2);
  }

  window.textoDe = function (i) {
    const n = String(i.n || '').toLowerCase().trim();
    const r = R.find((x) => x[0].test(n));
    const base = r ? [r[1], r[2]] : ['Material eléctrico' + (i.sc ? ' de la línea ' + i.sc.toLowerCase() : '') + '.', 'Complementa instalaciones eléctricas en hogares, comercios e industrias.'];
    return base.concat(detalles(i.n || '')).join(' ');
  };
})();
