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
    [/^juego de empalme/, 'Kit para unir o derivar cables.', 'Permite hacer una unión aislada. Revise en la ficha si sirve para enterrar o para sitios húmedos.'],
    [/^juego de bombillo/, 'Juego de bombillos.', 'Da luz en casas y negocios.'],
    [/^cinta (neoflex|neon)/, 'Tira de luz flexible con efecto de neón.', 'Sirve para hacer avisos, figuras y decorar fachadas, muebles y techos.'],
    [/^cinta bandit/, 'Fleje de acero.', 'Sujeta firmemente cajas, herrajes y tubos a los postes.'],
    [/^cinta .*aislante/, 'Cinta para aislar.', 'Cubre empalmes y uniones para que no haya contacto con partes con corriente.'],
    [/^arrancador sodio/, 'Pieza de arranque para lámparas de sodio.', 'Ayuda a que las lámparas grandes de alumbrado enciendan.'],
    [/^riel (din|omega)/, 'Riel metálico para tableros.', 'Sobre él se enganchan los breakers y demás equipos de control.'],
    [/^riel (para )?spot|^riel spot/, 'Riel con corriente para lámparas dirigibles.', 'Permite colocar y mover los spots a lo largo del techo.'],
    [/^soporte (bipin|gu10|colgante de caucho)|^base (circular|rectangular)/, 'Base donde se conecta el bombillo o el tubo.', 'Sirve para instalarlo y darle energía.'],
    [/^base (de )?(ojo de buey|de sobreponer)|^base de/, 'Base decorativa para bombillo.', 'Sostiene el bombillo en el techo, empotrado o por encima.'],
    [/^bombona/, 'Vidrio protector para lámpara.', 'Cubre el bombillo y lo resguarda de golpes, polvo y agua.'],
    [/^rodamiento/, 'Balinera.', 'Permite que un eje gire suave; se cambia en motores y máquinas cuando suena o se traba.'],
    [/^cadena/, 'Cadena de usos varios.', 'Sirve para colgar, sujetar o asegurar objetos y lámparas.'],
    /* ---- cables ---- */
    [/^alambre thhn|^alambre /, 'Alambre de cobre de un solo hilo, forrado en plástico.', 'Sirve para llevar la electricidad a tomas, interruptores y lámparas, casi siempre por dentro de tubería en casas, locales e industrias.'],
    [/^cable .*(hal[oó]geno|lszh)/, 'Cable de cobre con un forro que en un incendio produce poco humo y no suelta gases tóxicos.', 'Se usa en sitios donde se reúne mucha gente, como clínicas, colegios, hoteles y centros comerciales.'],
    [/^cable .*soldador/, 'Cable grueso y muy flexible, con forro resistente.', 'Conecta el equipo de soldar con el portaelectrodo y la pinza de tierra; también se usa para unir baterías.'],
    [/^cable .*(veh[ií]culo|automotriz|awm)/, 'Cable delgado y flexible, resistente al calor.', 'Se usa en la instalación eléctrica de carros y motos, y en el cableado interno de equipos.'],
    [/^cable .*encauchetado/, 'Cable con varios conductores dentro de una funda gruesa y flexible.', 'Se usa donde el cable se mueve o está expuesto al trato duro del trabajo diario.'],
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
    [/^l[aá]mpara .*herm[eé]tic/, 'Lámpara sellada contra el agua y el polvo.', 'Está hecha para sitios húmedos o con suciedad.'],
    [/^l[aá]mpara .*(colgante|colmena)/, 'Lámpara decorativa para techo.', 'Da luz y buena presentación a locales, talleres, oficinas y espacios del hogar.'],
    [/^l[aá]mpara .*(recargable)/, 'Lámpara con batería que se carga y se puede llevar a donde haga falta.', 'Útil en apagones, ventas al aire libre, camping y trabajos sin toma cercana.'],
    [/^l[aá]mpara/, 'Lámpara lista para instalar.', 'Ilumina habitaciones, cocinas, locales, oficinas y zonas de trabajo.'],
    [/^luminaria/, 'Luminaria para exteriores.', 'Ilumina calles, fachadas, parqueaderos y zonas comunes.'],
    [/^bombillo .*solar/, 'Bombillo con batería que se carga con energía solar.', 'Sirve para tener luz donde no hay toma eléctrica o cuando se va la energía.'],
    [/^bombillo .*infrarrojo/, 'Bombillo que además de luz produce calor.', 'Se usa para criar pollos y lechones y para mantener comida caliente.'],
    [/^bombillo .*estrobosc/, 'Bombillo que destella rápidamente.', 'Sirve para llamar la atención en fiestas, avisos y señales de alerta.'],
    [/^bombillo|^vintage /, 'Bombillo que se enrosca en la lámpara.', 'Da luz en casas, negocios y decoraciones; si es LED, gasta mucha menos energía que los antiguos.'],
    [/^panel solar/, 'Panel que convierte la luz del sol en electricidad.', 'Sirve para generar energía propia en casas, fincas y negocios, sola o junto con la red.'],
    [/^panel .*emergencia/, 'Panel LED con respaldo de batería.', 'Alumbra normalmente y sigue encendido cuando se va la energía.'],
    [/^panel/, 'Lámpara LED plana y delgada.', 'Se instala en el techo, empotrada o por encima, y reemplaza las lámparas tradicionales.'],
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
    [/^pararrayo/, 'Protector contra descargas de rayos.', 'Desvía a tierra los picos de voltaje para ayudar a proteger el transformador y la red.'],
    [/^dps/, 'Protector contra picos de voltaje.', 'Ayuda a reducir el daño por subidas bruscas de energía, como las que causa un rayo. Necesita puesta a tierra.'],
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
    [/^interruptor.*\+ ?toma/, 'Interruptor y toma en una sola pieza.', 'Permite prender la luz y conectar un aparato en el mismo punto de la pared.'],
    [/^interruptor/, 'Interruptor de pared.', 'Sirve para prender y apagar las luces.'],
    [/^toma .*(coaxial|tel[eé]f)/, 'Toma de pared para televisión o teléfono.', 'Es el punto de la pared donde se conecta el televisor o el teléfono.'],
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
    [/^empalme/, 'Kit para unir o derivar cables.', 'Permite hacer una unión aislada. Revise en la ficha si sirve para exteriores.'],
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
    [/^estabilizador|^elevador|regulador de voltaje/, 'Regulador de voltaje.', 'Ayuda a mantener estable la energía de computadores, neveras y otros equipos ante subidas y bajadas.'],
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

  // segunda parte del texto, según la subcategoría: [características y consejo, ideal para]
  const L = {
    'Alambre THHN/THWN': ['El conductor es de cobre y el forro de PVC lleva una capa de nailon que ayuda a que resbale por la tubería y aguante el roce, el calor y la humedad. Se escoge por calibre según la corriente del circuito, y conviene usar un color distinto para fase, neutro y tierra.', 'Ideal para instalaciones nuevas, remodelaciones y reparaciones en casas, apartamentos, locales y bodegas.'],
    'Cable THHN/THWN': ['Al estar formado por varios hilos se dobla con más facilidad que el alambre, y su forro resiste el calor, la humedad y el roce al pasarlo por la tubería. El calibre se escoge según la carga que va a alimentar.', 'Ideal para acometidas internas, tableros, circuitos de mayor consumo y equipos como estufas, duchas y aires acondicionados.'],
    'Antifraude, concéntrico y aluminio': ['Está pensado para trabajar a la intemperie y soportar sol, lluvia y el propio peso entre apoyos. El calibre y el número de conductores se definen según la carga del inmueble y lo que exija el operador de energía.', 'Ideal para acometidas, redes de distribución y alimentadores en obras y urbanizaciones.'],
    'Automotriz y de soldador': ['Su cobre está formado por muchos hilos finos, por eso es muy flexible y aguanta el movimiento sin partirse. El forro resiste el calor, el aceite y el roce del uso diario.', 'Ideal para talleres, electricistas automotrices, soldadores y montajes de baterías.'],
    'Cobre desnudo': ['Es cobre puro a la vista, sin forro, para que haga buen contacto con la tierra y con las partes metálicas que protege. Se conecta a la varilla de puesta a tierra con conectores o soldadura.', 'Ideal para sistemas de puesta a tierra en viviendas, edificios, industrias y subestaciones.'],
    'Datos y telefonía': ['Los hilos van organizados por pares para que la señal viaje limpia y con menos interferencia. Se recomienda tenderlo separado de los cables de energía.', 'Ideal para redes de internet, cámaras de seguridad, telefonía y citofonía en casas y oficinas.'],
    'Dúplex y trenzado': ['Los conductores vienen unidos, lo que ahorra tiempo al instalar y mantiene el cableado ordenado. El calibre se elige según el consumo y la distancia.', 'Ideal para extensiones, lámparas, conexiones provisionales de obra y entradas de energía aéreas.'],
    'Encauchetado': ['La funda exterior gruesa protege los conductores contra golpes, roce y humedad, y aun así el cable sigue siendo manejable. Revise cuántos conductores necesita y el calibre según la potencia del equipo.', 'Ideal para motobombas, máquinas, herramientas, equipos de obra y extensiones de uso pesado.'],
    'Libre de halógenos': ['En caso de incendio libera muy poco humo y no produce gases corrosivos, lo que ayuda a evacuar con seguridad y protege los equipos electrónicos. Se instala igual que un cable convencional.', 'Ideal para hospitales, colegios, centros comerciales, hoteles, teatros y oficinas con mucha gente.'],
    'Cajas, tapas y conduletas': ['Da un espacio seguro para hacer empalmes y montar aparatos, evitando que queden cables a la vista o expuestos. Escoja la medida según la cantidad de cables y el tipo de tubería.', 'Ideal para obra nueva, remodelaciones y ampliación de puntos eléctricos.'],
    'Canaletas y accesorios': ['Permite ampliar la instalación por encima de la pared, sin regatas ni resanes, y deja acceso para agregar cables después. La medida debe coincidir con la de la canaleta que está usando.', 'Ideal para oficinas, locales, consultorios y casas donde no se quiere romper.'],
    'Coraza y tubo flexible': ['Se acomoda a los giros y aguanta la vibración donde un tubo rígido no sirve. Verifique el diámetro para que ajuste bien con la tubería o el equipo.', 'Ideal para la llegada a motores, bombas, aires acondicionados y maquinaria.'],
    'Curvas': ['Hace el cambio de dirección de forma suave, para halar los cables sin dañar el forro. Escoja el mismo material y diámetro del tubo.', 'Ideal para recorridos con esquinas, subidas a tableros y entradas a cajas.'],
    'Grapas, amarres y soportes': ['Mantiene tubos y cables firmes y ordenados, lo que mejora la presentación y evita que se suelten con el tiempo. La medida se escoge según el diámetro que va a sujetar.', 'Ideal para instalaciones a la vista, tableros, bodegas y montajes industriales.'],
    'Tubería EMT': ['Es un accesorio metálico resistente que asegura la tubería EMT a muros, techos o perfiles. Se fija con tornillo o chazo según la superficie.', 'Ideal para instalaciones a la vista en locales, parqueaderos, bodegas e industrias.'],
    'Tubería IMC y galvanizada': ['Es tubería metálica de pared gruesa con recubrimiento galvanizado, que soporta golpes y resiste la corrosión. Se une con accesorios roscados.', 'Ideal para acometidas, exteriores e industrias donde los cables necesitan máxima protección.'],
    'Tubería PVC y manguera': ['El material no se oxida y es liviano, fácil de cortar y de instalar, tanto empotrado como enterrado según el tipo. Escoja el diámetro de acuerdo con la cantidad de cables.', 'Ideal para obra de vivienda, redes enterradas y remodelaciones.'],
    'Uniones, conectores y capacetes': ['Hace que la tubería quede bien unida y rematada, sin filos que maltraten los cables ni aberturas por donde entre el agua. Debe coincidir el tipo de tubo y el diámetro.', 'Ideal para terminar recorridos en cajas, tableros y acometidas.'],
    'Capacitores de arranque': ['Entrega un empujón de energía en el momento del arranque y luego sale del circuito. Al cambiarlo, respete los microfaradios y el voltaje del original.', 'Ideal para reparar motobombas, compresores y motores monofásicos.'],
    'Capacitores de marcha': ['Permanece conectado mientras el motor trabaja y ayuda a que rinda sin recalentarse. Reemplácelo por uno del mismo valor y voltaje igual o superior.', 'Ideal para aires acondicionados, bombas, ventiladores y compresores.'],
    'Condensadores': ['Es una pieza pequeña pero clave para que el motor arranque y gire con fuerza. Si el ventilador o la bomba zumban y no se mueven, suele ser la causa; respete el valor del original.', 'Ideal para técnicos de mantenimiento y reparaciones en casa.'],
    'Aisladores': ['Está fabricado en material que no conduce la electricidad y soporta sol, lluvia y la tensión del cable. Se escoge según el voltaje de la línea y el tipo de montaje.', 'Ideal para redes aéreas, cercas y barrajes de tableros.'],
    'Cintas aislantes y termoencogibles': ['Se adapta a la forma del empalme y lo deja protegido contra el contacto y la suciedad. Los colores ayudan a identificar fases, neutro y tierra.', 'Ideal para electricistas, talleres y arreglos del hogar.'],
    'Conectores, borneras y empalmes': ['Permite hacer uniones firmes que no se calientan ni se aflojan cuando están bien instaladas. Escoja el modelo según el calibre y el material de los cables.', 'Ideal para tableros, redes, acometidas y derivaciones.'],
    'Puesta a tierra': ['Hace parte del sistema que desvía a la tierra las fugas y descargas, para que no pasen por las personas ni por los equipos. Es un requisito de seguridad del reglamento eléctrico.', 'Ideal para instalaciones nuevas, mejoras de tierra en edificios, industrias y redes.'],
    'Terminales': ['Se coloca con ponchadora o a presión y deja una conexión pareja, segura y fácil de desmontar. El color o la medida indican el calibre de cable que recibe.', 'Ideal para tableros, maquinaria, vehículos y equipos de control.'],
    'Arrancadores y guardamotores': ['Reúne en un solo equipo el mando y la protección del motor, para que no se queme por sobrecarga o falta de fase. Se selecciona según la corriente que indica la placa del motor.', 'Ideal para bombas de agua, compresores, bandas y máquinas de taller.'],
    'Contactores y bobinas': ['Permite manejar cargas grandes a distancia y de forma repetida sin desgastar los interruptores. Verifique la corriente y el voltaje de la bobina antes de instalarlo.', 'Ideal para tableros de control de motores, iluminación y sistemas automáticos.'],
    'Relés, temporizadores y pilotos': ['Ayuda a automatizar el tablero y a saber qué está pasando en él. Confirme el voltaje de trabajo y la cantidad de contactos o pines.', 'Ideal para tableros de control, automatizaciones y mantenimiento industrial.'],
    'Sensores y fotoceldas': ['Actúa solo, sin que nadie tenga que estar pendiente, y con eso se ahorra energía y se gana comodidad. Revise el voltaje y la potencia máxima que puede manejar.', 'Ideal para entradas, pasillos, fachadas, parqueaderos, tanques y zonas comunes.'],
    'Baterías y fuentes': ['No requiere que le agreguen agua y entrega energía de forma estable. Al reemplazarla, respete el voltaje y la capacidad del equipo.', 'Ideal para UPS, alarmas, cercas eléctricas, control de acceso y sistemas solares.'],
    'Paneles y cable solar': ['Aprovecha la energía del sol, con lo que se reduce el consumo de la red y se tiene respaldo cuando falta la luz. Ubíquelo donde le dé sol la mayor parte del día.', 'Ideal para fincas, zonas rurales, negocios, camping y emergencias.'],
    'UPS y estabilizadores': ['Protege los equipos de las variaciones de energía que pueden dañar tarjetas y motores. Escoja la capacidad sumando el consumo de lo que va a conectar y dejando un margen.', 'Ideal para oficinas, tiendas, consultorios y casas con computadores, neveras o equipos delicados.'],
    'Chazos y anclajes': ['Se abre o se ajusta dentro del hueco y sostiene el peso mucho mejor que un tornillo solo. Use la broca de la misma medida.', 'Ideal para colgar tableros, tuberías, lámparas, muebles y soportes.'],
    'Herramientas, brocas y discos': ['Es un apoyo para hacer el trabajo más rápido y con mejor acabado. Use siempre gafas y guantes, y la medida correcta para el material.', 'Ideal para electricistas, ornamentadores, maestros de obra y arreglos del hogar.'],
    'Pernos, tornillos y tuercas': ['El acabado metálico ayuda a resistir la corrosión y a que la fijación dure. Escoja el diámetro y el largo según las piezas que va a unir.', 'Ideal para montajes, muebles, estructuras, cielo raso y mantenimiento.'],
    'Soldadura, construcción y químicos': ['Es un insumo de obra que complementa el montaje y el mantenimiento. Siga las indicaciones del empaque y trabaje en un lugar ventilado.', 'Ideal para obras, talleres y reparaciones.'],
    'Varios': ['Es un complemento práctico para trabajos de instalación, montaje o reparación. Revise la medida y el uso antes de instalarlo.', 'Ideal para mantenimiento en casas, locales y talleres.'],
    'Crucetas, soportes y abrazaderas': ['Fabricado para aguantar peso y trabajar a la intemperie sin deformarse. Escoja la medida según el poste, el tubo o el equipo.', 'Ideal para redes eléctricas, acometidas y montajes exteriores.'],
    'Pernería para postes y herrajes': ['Es una pieza de acero galvanizado que resiste la corrosión y mantiene firmes los herrajes. Verifique el diámetro y el largo que pide el montaje.', 'Ideal para cuadrillas de redes, contratistas y montajes en poste.'],
    'Red aérea y retenidas': ['Soporta tensión y clima, para que la línea y el poste se mantengan firmes durante años. Debe instalarse con personal capacitado.', 'Ideal para construcción y mantenimiento de redes de energía y telecomunicaciones.'],
    'Bombillos': ['Se instala enroscándolo, sin herramientas, después de apagar el interruptor. Revise el tipo de rosca y el voltaje; los LED duran más y se calientan menos.', 'Ideal para salas, habitaciones, locales, avisos y decoraciones.'],
    'Cintas, mangueras y neón LED': ['Es flexible y se adapta a curvas y esquinas, con un consumo bajo. Antes de comprar, confirme el voltaje y si necesita adaptador o fuente.', 'Ideal para cielo raso, muebles, vitrinas, fachadas y decoración de Navidad.'],
    'Emergencia y avisos': ['La batería se carga sola mientras hay energía, así que está lista cuando se necesita. Conviene probarla cada cierto tiempo.', 'Ideal para edificios, locales, clínicas, colegios y rutas de evacuación.'],
    'Lámparas colgantes y apliques': ['Además de alumbrar, le da un toque decorativo al espacio. Revise si trae el bombillo y la altura a la que la va a instalar.', 'Ideal para comedores, salas, terrazas, restaurantes, tiendas y fachadas.'],
    'Lámparas herméticas e industriales': ['Tiene una carcasa resistente que protege la luz del agua, el polvo y los golpes. Alumbra áreas grandes con pocas unidades.', 'Ideal para bodegas, talleres, parqueaderos, lavaderos, vías y patios.'],
    'Lámparas LED': ['La tecnología LED enciende al instante, gasta poco y dura mucho más que los tubos y bombillos antiguos. Se instala fácil en pared o techo.', 'Ideal para cocinas, muebles, vitrinas, oficinas y talleres.'],
    'Paneles LED': ['Da una luz pareja y sin parpadeo que no cansa la vista, con bajo consumo y un diseño delgado. Antes de abrir el hueco, mida el tamaño del panel.', 'Ideal para salas, cocinas, baños, oficinas, consultorios y locales comerciales.'],
    'Portalámparas y extensiones': ['Permite poner luz justo donde se necesita, con una instalación sencilla. Verifique el tipo de rosca y la potencia máxima antes de conectar.', 'Ideal para casas, negocios, obras, terrazas y celebraciones.'],
    'Reflectores': ['Tiene carcasa resistente y un soporte que permite orientar la luz hacia donde haga falta. Entre más vatios, mayor alcance.', 'Ideal para fachadas, canchas, parqueaderos, bodegas, fincas y vallas.'],
    'Spots, ojos de buey y balas': ['Es compacta y discreta, y sirve para crear ambientes o resaltar detalles. Revise la medida del hueco y si lleva bombillo aparte.', 'Ideal para salas, pasillos, baños, escaleras, jardines y vitrinas.'],
    'Tubos y balastos': ['Sirve para renovar o reparar lámparas lineales sin cambiar toda la instalación. Confirme el largo del tubo y la potencia compatible.', 'Ideal para oficinas, colegios, supermercados, bodegas y cocinas.'],
    'Breakers enchufables': ['Se encaja a presión en el tablero y se acciona con una palanca; cuando se dispara, se revisa la causa y se vuelve a subir. El amperaje debe corresponder al calibre del cable que protege.', 'Ideal para tableros de casas, apartamentos y locales.'],
    'Breakers industriales y diferenciales': ['Ofrece una protección confiable para circuitos de mayor exigencia y permite cortar la energía de forma segura para hacer mantenimiento. Selecciónelo según la corriente, los polos y la capacidad de corte.', 'Ideal para tableros de comercios, edificios e industrias.'],
    'Fusibles, cortacircuitos y DPS': ['Actúa en el momento de la falla para ayudar a que el daño no llegue a los equipos ni a la red. Reemplace siempre por uno del mismo valor.', 'Ideal para transformadores, redes de media tensión y tableros generales.'],
    'Tableros y accesorios': ['Mantiene los breakers organizados, cubiertos y fáciles de identificar. Calcule los circuitos que necesita y deje espacios libres para ampliaciones.', 'Ideal para viviendas, locales, oficinas y bodegas.'],
    'Clavijas': ['Se arma con destornillador en la punta del cable y queda firme para el uso diario. Verifique el amperaje y si necesita polo a tierra.', 'Ideal para extensiones, equipos de cocina, herramientas, obra y taller.'],
    'Datos, TV y teléfono': ['Deja los puntos de red, televisión o teléfono terminados de forma limpia y segura. Revise que sea compatible con su cable y su tapa.', 'Ideal para casas, oficinas, cámaras de seguridad y redes de internet.'],
    'Interruptores y conmutadores': ['Tiene un accionamiento suave y un acabado que se integra con la pared. Revise cuántos puestos necesita y si la luz se maneja desde uno o dos lugares.', 'Ideal para obra nueva, remodelaciones y reemplazo de interruptores dañados.'],
    'Pulsadores, timbres y sirenas': ['Es resistente al uso repetido y de fácil montaje. Confirme el voltaje y el diámetro de la perforación antes de instalarlo.', 'Ideal para porterías, colegios, fábricas y tableros de mando.'],
    'Tapas y suplementos': ['Permite rematar la instalación y proteger las conexiones del polvo y del contacto accidental. La medida debe coincidir con la de la caja.', 'Ideal para terminar obra, remodelar y corregir puntos que quedaron expuestos.'],
    'Tomas y multitomas': ['Los contactos sujetan bien la clavija para evitar chispas y calentamiento. Revise el amperaje y si el aparato pide polo a tierra o un voltaje especial.', 'Ideal para casas, oficinas, locales y talleres.'],
    'Medidores': ['Lleva el registro del consumo de forma precisa y permite controlar el gasto. Su instalación ante la red la define el operador de energía.', 'Ideal para edificios, locales arrendados, fincas e industrias.'],
    'Transformadores': ['Trabaja de forma continua y silenciosa adaptando la energía a lo que pide cada carga. Se escoge según la potencia total y los voltajes de entrada y salida.', 'Ideal para urbanizaciones, industrias, tableros de control y equipos especiales.'],
    'Extractores': ['Renueva el aire del espacio y ayuda a evitar hongos y malos olores. Elija el tamaño según el área del lugar.', 'Ideal para baños, cocinas, locales de comida, bodegas y cuartos de máquinas.'],
    'Ventiladores y abanicos': ['Mueve buen volumen de aire con un consumo mucho menor que un aire acondicionado. Instálelo sobre una base firme.', 'Ideal para habitaciones, salas, tiendas y oficinas en clima cálido.']
  };

  // los datos que trae el propio nombre, dichos en una frase
  function ficha(i, n) {
    const d = [];
    if (i.b) d.push('marca ' + i.b);
    const col = n.match(/(?<![a-záéíóúñ])(amarillo|azul|rojo|roja|verde|blanco|blanca|negro|negra|rosado|naranja|morado|morada|gris|beige|café|plateado|bronce)(?![a-záéíóúñ])/i);
    if (col) d.push('color ' + col[1].toLowerCase().replace(/^(blanc|negr|roj|morad)a$/, '$1o'));
    const cal = n.match(/#\s*(\d+(?:\/0)?)/);
    if (cal && /cable|alambre/i.test(n)) d.push('calibre ' + cal[1] + ' AWG');
    const con = n.match(/(?<![\d/.])([2-4])\s?X\s?(\d{1,2})(?![\d/.])/i);
    if (con && /^cable/i.test(n)) d.push(con[1] + ' conductores calibre ' + con[2]);
    const bk = n.match(/(?<!\d)([123])\s?X\s?(\d{2,3})(?!\d)/i);
    if (bk && /^breaker/i.test(n)) d.push(bk[1] + (bk[1] === '1' ? ' polo' : ' polos'), bk[2] + ' amperios');
    const w = n.match(/(\d+(?:\.\d+)?)\s?W(?![a-z])/i);
    if (w) d.push(w[1] + ' vatios de potencia');
    const a = n.match(/(\d+(?:\.\d+)?)\s?(?:AMP|A)(?![a-z0-9])/i);
    if (a && !bk) d.push(a[1] + ' amperios');
    const v = n.match(/(\d{2,3}(?:\s?[-\/]\s?\d{2,3})?)\s?V(?:AC|DC)?(?![a-z])/i);
    if (v) d.push(v[1].replace(/\s/g, '') + ' voltios');
    const k = n.match(/(\d{4})\s?K(?![a-z])/i);
    if (k) d.push('luz de ' + k[1] + ' K');
    const pulg = n.match(/(\d+(?:[ -]\d\/\d)?|\d\/\d)\s?"/);
    if (pulg) d.push('medida de ' + pulg[1] + ' pulgada' + (/^(1|\d\/\d)$/.test(pulg[1]) ? '' : 's'));
    const m = n.match(/(?:x\s?)?(\d+(?:\.\d+)?)\s?(?:MTS|MT)(?![a-z])/i);
    if (m) d.push(m[1] + ' metros de largo');
    return d.length ? 'Esta referencia: ' + d.join(', ') + '.' : '';
  }

  // casos con texto propio completo (revisados artículo por artículo): [patrón, qué es, para qué sirve, ideal para]
  const O = [
    [/^cable aluminio .*desnudo/, 'Cables de aluminio entorchados, con el neutro sin forro.', 'Llevan la energía por el aire desde el poste hasta el inmueble.', 'Ideal para acometidas y redes aéreas.'],
    [/^cable d[uú]plex/, 'Dos cables delgados unidos uno al lado del otro.', 'Sirve para conectar lámparas y aparatos de poco consumo.', 'Ideal para extensiones livianas y arreglos en casa.'],
    [/^cable retenida/, 'Cable de acero trenzado; no conduce electricidad a los equipos.', 'Sirve de tensor o viento para mantener firmes los postes.', 'Ideal para cuadrillas de redes y montajes en poste.'],
    [/^caja .*contador/, 'Caja para instalar el contador de energía.', 'Lo protege del agua y los golpes y deja ver la lectura.', 'Ideal para acometidas de casas, apartamentos y locales.'],
    [/^caja primaria/, 'Portafusible para redes de media tensión.', 'Protege el transformador del poste y permite desconectarlo.', 'Ideal para montajes en poste y redes de distribución.'],
    [/^tapa final/, 'Remate para la punta de la canaleta.', 'Cierra el extremo para que los cables no queden a la vista.', 'Ideal para terminar recorridos en oficinas, locales y casas.'],
    [/^conector varilla/, 'Conector para la varilla de tierra.', 'Sujeta el cable de tierra a la varilla con firmeza.', 'Ideal para sistemas de puesta a tierra.'],
    [/^molde /, 'Molde para soldadura exotérmica.', 'Da forma a la soldadura que une cables de tierra de manera permanente.', 'Ideal para sistemas de puesta a tierra.'],
    [/^platina/, 'Barra plana de cobre.', 'Se usa dentro de tableros para repartir grandes cantidades de corriente.', 'Ideal para tableros generales y montajes industriales.'],
    [/^presostato/, 'Control por presión.', 'Enciende y apaga la motobomba o el compresor según la presión que haya.', 'Ideal para equipos de presión de agua y compresores.'],
    [/^control nivel/, 'Control automático de nivel de agua.', 'Prende y apaga la motobomba según el tanque esté vacío o lleno.', 'Ideal para tanques elevados y cisternas.'],
    [/^vigueta ancla/, 'Pieza de concreto para anclar tensores.', 'Se entierra y sostiene el cable que mantiene firme el poste.', 'Ideal para montajes de redes en poste.'],
    [/^varilla roscada/, 'Barra metálica con rosca en toda su longitud.', 'Sirve para colgar tuberías, bandejas y equipos o para unir piezas con tuercas.', 'Ideal para montajes en techos y estructuras.'],
    [/^varilla anclaje/, 'Varilla de anclaje con ojo para redes.', 'Une el muerto enterrado con el tensor que sostiene el poste.', 'Ideal para cuadrillas de redes y montajes en poste.'],
    [/^rubatex/, 'Tubo de espuma aislante.', 'Forra las tuberías de cobre del aire acondicionado para evitar que suden y pierdan frío.', 'Ideal para instaladores de aire acondicionado y refrigeración.'],
    [/^pomos /, 'Perillas de repuesto para llaves de agua.', 'Reemplazan las manijas dañadas o gastadas de la grifería.', 'Ideal para arreglos de baño y cocina.'],
    [/^base para aire/, 'Soporte metálico para aire acondicionado.', 'Sostiene en la pared la unidad que va por fuera.', 'Ideal para instaladores de aire acondicionado.'],
    [/^grapa beam/, 'Grapa para viga metálica.', 'Permite colgar tuberías y soportes de una viga sin perforarla.', 'Ideal para bodegas y montajes industriales.'],
    [/^grapa (de retenci|tipo pistola|tres perno)/, 'Grapa para redes aéreas.', 'Sujeta con fuerza el cable o el tensor en el poste.', 'Ideal para construcción y mantenimiento de redes.'],
    [/^soporte tensor/, 'Herraje para sujetar el cable de entrada.', 'Mantiene tensa la acometida contra el poste o la pared.', 'Ideal para acometidas y redes aéreas.'],
    [/^conector para cinta/, 'Pieza para conectar la cinta LED de neón.', 'Une la cinta con el cable de alimentación sin soldar.', 'Ideal para avisos y decoración con luz.'],
    [/^l[aá]mpara maya/, 'Lámpara decorativa con un puesto para bombillo.', 'Da luz y estilo al lugar donde se cuelga o instala.', 'Ideal para salas, comedores y locales.'],
    [/^l[aá]mpara sodio/, 'Luminaria de sodio para exteriores.', 'Da una luz amarilla potente en vías y patios.', 'Ideal para calles, parqueaderos y fincas.'],
    [/^l[aá]mpara tortuga/, 'Lámpara compacta y resistente para pared o techo.', 'Alumbra zonas de paso y exteriores.', 'Ideal para entradas, pasillos y escaleras.'],
    [/^l[aá]mpara probador/, 'Lámpara de luz ultravioleta para revisar billetes.', 'Deja ver las marcas de seguridad y ayuda a detectar billetes falsos.', 'Ideal para tiendas, droguerías y puntos de pago.'],
    [/^luminaria led canopi/, 'Luminaria plana para techos de gran altura.', 'Da luz potente y pareja hacia abajo.', 'Ideal para estaciones de servicio, parqueaderos y bodegas.'],
    [/^tubo fluorescente/, 'Tubo fluorescente.', 'Es el repuesto de las lámparas lineales tradicionales; necesita balasto para encender.', 'Ideal para oficinas, cocinas, locales y bodegas.'],
    [/^conector rj/, 'Conector que se pone en la punta del cable de red.', 'Permite enchufar el cable al computador, el router o la cámara.', 'Ideal para instaladores de internet y cámaras.'],
    [/^pulsador (de )?timbre/, 'Botón de timbre.', 'Al presionarlo hace sonar el timbre de la casa o el local.', 'Ideal para entradas de casas, apartamentos y oficinas.'],
    [/^pulsador .*emergencia/, 'Botón de parada de emergencia.', 'Detiene de inmediato la máquina al golpearlo.', 'Ideal para máquinas, bandas y tableros de control.'],
    [/^soldadura gruesa|^soldadura .*60(11|13)/, 'Electrodo para soldadura eléctrica.', 'Se usa con el equipo de soldar para unir piezas de hierro.', 'Ideal para talleres, ornamentación y obra.'],
    [/^bombillo sodio/, 'Bombillo de sodio de luz amarilla.', 'Se usa en luminarias de calle y necesita su equipo de arranque.', 'Ideal para alumbrado exterior, parqueaderos y patios.'],
    [/^bombillo .*recargable/, 'Bombillo con batería recargable.', 'Sigue encendido cuando se va la energía.', 'Ideal para casas, negocios y ventas al aire libre.']
  ];

  window.textoDe = function (i) {
    const n = String(i.n || '').toLowerCase().trim();
    const propio = O.find((x) => x[0].test(n));
    if (propio) return [propio[1], propio[2], propio[3], ficha(i, i.n || '')].filter(Boolean).join(' ');
    const r = R.find((x) => x[0].test(n));
    const base = r ? [r[1], r[2]] : ['Material eléctrico' + (i.sc ? ' de la línea ' + i.sc.toLowerCase() : '') + '.', 'Complementa instalaciones eléctricas en hogares, comercios e industrias.'];
    const largo = /^protector/.test(n) ? ['Trabaja solo, sin que usted tenga que estar pendiente, y muestra con sus luces cuando está protegiendo. Escoja el voltaje y el amperaje según el aparato que va a conectar.', 'Ideal para neveras, congeladores, aires acondicionados, lavadoras y equipos de oficina.'] : L[i.sc] || L['Varios'];
    const luz = detalles(i.n || '');
    return base.concat(luz.slice(0, 1), largo[1], ficha(i, i.n || '')).filter(Boolean).join(' ');
  };
})();
