/* Aviso y preferencias de cookies de la tienda M&A.
   Librería: CookieConsent 3.3.1 de Orest Bida (licencia MIT), alojada en cookies/.
   Diseño: tarjeta plana en la esquina, dos botones del mismo peso y una confirmación corta al elegir,
   siguiendo el componente «cookie banner» del GOV.UK Design System.
   Va aparte de index.html para que siga funcionando si se sube otra versión.
   Se carga en <head>, antes de cualquier script que guarde cosas en el navegador. */
(function () {
  'use strict';
  const COOKIE = 'M&A_cookies';
  // súbalo solo si cambia para qué se usan los datos: el aviso vuelve a preguntar a todos
  const REVISION = 1;
  // esto solo se guarda si el visitante acepta «Preferencias»
  const OPCIONALES = ['M&A-banner', 'M&A-sin-filtros', 'M&A-escaner-auto'];

  const leida = () => {
    const m = document.cookie.match(new RegExp('(?:^|; )' + COOKIE + '=([^;]*)'));
    if (!m) return null;
    try { return JSON.parse(decodeURIComponent(m[1])); } catch (e) { return null; }
  };
  const permitido = () => {
    const c = leida();
    return !!(c && c.revision === REVISION && Array.isArray(c.categories) && c.categories.includes('preferences'));
  };
  const limpiar = () => {
    if (permitido()) return;
    OPCIONALES.forEach((k) => { try { localStorage.removeItem(k); } catch (e) { /* sin almacenamiento */ } });
  };
  // sin permiso, lo opcional no llega a guardarse, lo escriba quien lo escriba
  const escribir = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    if (OPCIONALES.includes(String(k)) && this === window.localStorage && !permitido()) return undefined;
    return escribir.call(this, k, v);
  };
  // nombres anteriores: lo guardado pasa a los de M&A, para que nadie pierda su carrito ni su idioma
  const mudar = (caja, viejo, nuevo) => {
    const valor = caja.getItem(viejo);
    if (valor === null) return;
    if (caja.getItem(nuevo) === null) caja.setItem(nuevo, valor);
    caja.removeItem(viejo);
  };
  try {
    ['carrito', 'idioma', 'opiniones', 'sin-filtros', 'banner'].forEach((d) => {
      mudar(localStorage, 'ma-' + d, 'M&A-' + d);
      mudar(localStorage, 'mya-' + d, 'M&A-' + d);
    });
    Object.keys(localStorage).filter((k) => /-cotizacion$/.test(k)).forEach((k) => mudar(localStorage, k, 'M&A-carrito'));
    mudar(localStorage, 'ms-auto', 'M&A-escaner-auto');
    Object.keys(sessionStorage).filter((k) => /^(ma-azar|ma-from-product|pos:)/.test(k))
      .forEach((k) => mudar(sessionStorage, k, k.startsWith('pos:') ? 'M&A-' + k : 'M&A-' + k.slice(3)));
  } catch (e) { /* sin almacenamiento */ }
  // la cookie del aviso anterior se borra (con y sin dominio, como la escribe la librería)
  ['ma_cookies', 'mya_cookies'].forEach((n) => {
    document.cookie = n + '=; Max-Age=0; Path=/';
    document.cookie = n + '=; Max-Age=0; Path=/; Domain=' + location.hostname;
  });
  limpiar();

  /* ---------- textos ---------- */
  const T = {
    es: {
      titulo: 'Uso de cookies en M&A',
      texto: 'Eléctricos e Ingeniería M&A S.A.S., como responsable de este sitio, utiliza cookies y tecnologías de almacenamiento local. Las estrictamente necesarias garantizan el funcionamiento del carrito, el idioma y la navegación. Las de preferencias, que requieren su autorización, conservan la configuración de visualización. No se emplean tecnologías de publicidad, analítica ni seguimiento. Puede modificar o revocar su elección en cualquier momento (Ley 1581 de 2012).',
      aceptar: 'Aceptar', rechazar: 'Rechazar', todas: 'Aceptar todas', opcionales: 'Rechazar opcionales', configurar: 'Configurar', guardar: 'Guardar mi elección', cerrar: 'Cerrar',
      listo: 'Guardamos su elección. Puede cambiarla en «Preferencias de cookies», al final de la página.',
      politica: 'Política de cookies', datos: 'Política de datos', preferencias: 'Preferencias de cookies',
      introT: 'Qué guardamos y para qué',
      intro: 'Este sitio utiliza una cookie propia y el almacenamiento del navegador (localStorage, sessionStorage e IndexedDB). A continuación se detallan cada elemento, su finalidad y su plazo de conservación. Puede modificar o revocar su autorización mediante el enlace «Preferencias de cookies», ubicado al final de la página.',
      necT: 'Necesarias (siempre activas)', nec: 'Indispensables para prestar las funciones que usted solicita. No requieren autorización y no se usan para seguimiento ni publicidad.',
      prefT: 'Preferencias (opcionales)', pref: 'Conservan la configuración de visualización de la tienda. Solo se activan con su autorización; rechazarlas no afecta el proceso de compra.',
      terT: 'Servicios de otras empresas',
      ter: 'Para mostrar la tienda, su navegador pide los iconos a jsDelivr, y la página está alojada en un proveedor de alojamiento web. Esas empresas reciben su dirección IP y datos técnicos del navegador. WhatsApp y los sitios de fabricantes solo se abren si usted hace clic.',
      masT: '¿Preguntas?', mas: 'Escríbanos a electricoseingenierias@hotmail.com.',
      hNombre: 'Nombre', hPara: 'Para qué', hDura: 'Cuánto dura',
      eleccion: 'Su elección sobre cookies.', carrito: 'Su carrito.', idioma: 'El idioma que usted eligió.',
      opiniones: 'Las opiniones que usted escriba; se quedan en su equipo.', recorrido: 'El orden de la Tienda y el punto donde iba.',
      lector: 'Archivos del buscador por imagen para leer el texto de una foto sin descargarlos otra vez.',
      filtros: 'Si ocultó los filtros de la Tienda.', anuncio: 'El último anuncio que vio, para mostrarle otro.',
      escaner: 'Si dejó activada la detección automática del buscador por imagen.',
      meses: '6 meses', borrar: 'Hasta que lo borre', pestana: 'Hasta cerrar la pestaña',
    },
    en: {
      titulo: 'Use of cookies at M&A',
      texto: 'Eléctricos e Ingeniería M&A S.A.S., as controller of this site, uses cookies and local storage technologies. Strictly necessary ones ensure the cart, language and navigation work. Preference ones, which require your consent, keep your display settings. No advertising, analytics or tracking technologies are used. You may change or withdraw your choice at any time (Colombian Law 1581 of 2012).',
      aceptar: 'Accept', rechazar: 'Reject', todas: 'Accept all', opcionales: 'Reject optional', configurar: 'Settings', guardar: 'Save my choice', cerrar: 'Close',
      listo: 'Your choice is saved. You can change it under “Cookie settings”, at the bottom of the page.',
      politica: 'Cookie policy', datos: 'Data policy', preferencias: 'Cookie settings',
      introT: 'What we store and why',
      intro: 'This site uses one first-party cookie and browser storage (localStorage, sessionStorage and IndexedDB). Each item, its purpose and retention period are listed below. You may change or withdraw your consent through the “Cookie settings” link at the bottom of the page.',
      necT: 'Necessary (always on)', nec: 'Essential to provide the functions you request. They do not require consent and are not used for tracking or advertising.',
      prefT: 'Preferences (optional)', pref: 'They keep the display settings of the store. They are enabled only with your consent; rejecting them does not affect your purchase.',
      terT: 'Services from other companies',
      ter: 'To display the store, your browser requests the icons from jsDelivr, and the page is hosted by a web hosting provider. Those companies receive your IP address and technical browser data. WhatsApp and manufacturer sites only open if you click.',
      masT: 'Questions?', mas: 'Write to us at electricoseingenierias@hotmail.com.',
      hNombre: 'Name', hPara: 'Purpose', hDura: 'How long',
      eleccion: 'Your cookie choice.', carrito: 'Your cart.', idioma: 'The language you chose.',
      opiniones: 'Reviews you write; they stay on your device.', recorrido: 'The Shop order and where you were.',
      lector: 'Image search files for reading text in a photo without downloading them again.',
      filtros: 'Whether you hid the Shop filters.', anuncio: 'The last banner you saw, to show you another.',
      escaner: 'Whether you left automatic detection on in the image search.',
      meses: '6 months', borrar: 'Until you delete it', pestana: 'Until you close the tab',
    },
    pt: {
      titulo: 'Uso de cookies na M&A',
      texto: 'A Eléctricos e Ingeniería M&A S.A.S., como responsável por este site, utiliza cookies e tecnologias de armazenamento local. Os estritamente necessários garantem o funcionamento do carrinho, do idioma e da navegação. Os de preferências, que exigem a sua autorização, mantêm a configuração de visualização. Não são usadas tecnologias de publicidade, análise ou rastreamento. Pode alterar ou revogar a sua escolha a qualquer momento (Lei colombiana 1581 de 2012).',
      aceptar: 'Aceitar', rechazar: 'Recusar', todas: 'Aceitar todos', opcionales: 'Recusar opcionais', configurar: 'Configurar', guardar: 'Salvar minha escolha', cerrar: 'Fechar',
      listo: 'Sua escolha foi salva. Pode mudá-la em “Preferências de cookies”, no fim da página.',
      politica: 'Política de cookies', datos: 'Política de dados', preferencias: 'Preferências de cookies',
      introT: 'O que guardamos e para quê',
      intro: 'Este site utiliza um cookie próprio e o armazenamento do navegador (localStorage, sessionStorage e IndexedDB). Abaixo se detalham cada item, a sua finalidade e o prazo de conservação. Pode alterar ou revogar a autorização pelo link “Preferências de cookies”, no fim da página.',
      necT: 'Necessários (sempre ativos)', nec: 'Indispensáveis para as funções que você solicita. Não exigem autorização e não são usados para rastreamento nem publicidade.',
      prefT: 'Preferências (opcionais)', pref: 'Mantêm a configuração de visualização da loja. Só são ativados com a sua autorização; recusá-los não afeta a compra.',
      terT: 'Serviços de outras empresas',
      ter: 'Para mostrar a loja, seu navegador pede os ícones ao jsDelivr, e a página está hospedada em um provedor de hospedagem web. Essas empresas recebem seu endereço IP e dados técnicos do navegador. O WhatsApp e os sites de fabricantes só abrem se você clicar.',
      masT: 'Dúvidas?', mas: 'Escreva para electricoseingenierias@hotmail.com.',
      hNombre: 'Nome', hPara: 'Para quê', hDura: 'Duração',
      eleccion: 'Sua escolha sobre cookies.', carrito: 'Seu carrinho.', idioma: 'O idioma que você escolheu.',
      opiniones: 'As avaliações que você escrever; ficam no seu aparelho.', recorrido: 'A ordem da Loja e o ponto em que estava.',
      lector: 'Arquivos da busca por imagem para ler o texto de uma foto sem baixá-los de novo.',
      filtros: 'Se você ocultou os filtros da Loja.', anuncio: 'O último anúncio que viu, para mostrar outro.',
      escaner: 'Se você deixou a detecção automática ligada na busca por imagem.',
      meses: '6 meses', borrar: 'Até você apagar', pestana: 'Até fechar a aba',
    },
    fr: {
      titulo: 'Utilisation des cookies chez M&A',
      texto: 'Eléctricos e Ingeniería M&A S.A.S., responsable de ce site, utilise des cookies et des technologies de stockage local. Les éléments strictement nécessaires assurent le panier, la langue et la navigation. Ceux de préférences, soumis à votre consentement, conservent vos réglages d’affichage. Aucune technologie publicitaire, d’analyse ou de suivi n’est employée. Vous pouvez modifier ou retirer votre choix à tout moment (loi colombienne 1581 de 2012).',
      aceptar: 'Accepter', rechazar: 'Refuser', todas: 'Tout accepter', opcionales: 'Refuser les facultatifs', configurar: 'Paramétrer', guardar: 'Enregistrer mon choix', cerrar: 'Fermer',
      listo: 'Votre choix est enregistré. Vous pouvez le modifier avec « Préférences de cookies », en bas de page.',
      politica: 'Politique de cookies', datos: 'Politique de données', preferencias: 'Préférences de cookies',
      introT: 'Ce que nous enregistrons et pourquoi',
      intro: 'Ce site utilise un cookie propre et le stockage du navigateur (localStorage, sessionStorage et IndexedDB). Chaque élément, sa finalité et sa durée de conservation sont détaillés ci-dessous. Vous pouvez modifier ou retirer votre consentement via le lien « Préférences de cookies », en bas de page.',
      necT: 'Nécessaires (toujours actifs)', nec: 'Indispensables aux fonctions que vous demandez. Ils ne nécessitent pas de consentement et ne servent ni au suivi ni à la publicité.',
      prefT: 'Préférences (facultatifs)', pref: 'Ils conservent les réglages d’affichage de la boutique. Ils ne sont activés qu’avec votre consentement ; les refuser n’affecte pas l’achat.',
      terT: 'Services d’autres entreprises',
      ter: 'Pour afficher la boutique, votre navigateur demande les icônes à jsDelivr, et la page est hébergée chez un hébergeur web. Ces entreprises reçoivent votre adresse IP et des données techniques du navigateur. WhatsApp et les sites des fabricants ne s’ouvrent que si vous cliquez.',
      masT: 'Des questions ?', mas: 'Écrivez-nous à electricoseingenierias@hotmail.com.',
      hNombre: 'Nom', hPara: 'Utilité', hDura: 'Durée',
      eleccion: 'Votre choix sur les cookies.', carrito: 'Votre panier.', idioma: 'La langue que vous avez choisie.',
      opiniones: 'Les avis que vous écrivez ; ils restent sur votre appareil.', recorrido: 'L’ordre de la Boutique et l’endroit où vous étiez.',
      lector: 'Fichiers de la recherche par image pour lire le texte d’une photo sans les retélécharger.',
      filtros: 'Si vous avez masqué les filtres.', anuncio: 'La dernière bannière vue, pour en montrer une autre.',
      escaner: 'Si vous avez laissé la détection automatique de la recherche par image.',
      meses: '6 mois', borrar: 'Jusqu’à suppression', pestana: 'Jusqu’à la fermeture de l’onglet',
    },
    it: {
      titulo: 'Uso dei cookie su M&A',
      texto: 'Eléctricos e Ingeniería M&A S.A.S., titolare di questo sito, utilizza cookie e tecnologie di archiviazione locale. Quelli strettamente necessari garantiscono carrello, lingua e navigazione. Quelli di preferenza, soggetti al tuo consenso, conservano le impostazioni di visualizzazione. Non si usano tecnologie pubblicitarie, di analisi o di tracciamento. Puoi modificare o revocare la scelta in qualsiasi momento (legge colombiana 1581 del 2012).',
      aceptar: 'Accetta', rechazar: 'Rifiuta', todas: 'Accetta tutti', opcionales: 'Rifiuta facoltativi', configurar: 'Personalizza', guardar: 'Salva la mia scelta', cerrar: 'Chiudi',
      listo: 'La tua scelta è salvata. Puoi cambiarla da «Preferenze cookie», in fondo alla pagina.',
      politica: 'Informativa sui cookie', datos: 'Informativa sui dati', preferencias: 'Preferenze cookie',
      introT: 'Cosa salviamo e perché',
      intro: 'Questo sito usa un cookie proprio e la memoria del browser (localStorage, sessionStorage e IndexedDB). Di seguito sono indicati ogni elemento, la finalità e il periodo di conservazione. Puoi modificare o revocare il consenso con il link «Preferenze cookie» in fondo alla pagina.',
      necT: 'Necessari (sempre attivi)', nec: 'Indispensabili per le funzioni che richiedi. Non richiedono consenso e non servono a tracciamento né pubblicità.',
      prefT: 'Preferenze (facoltativi)', pref: 'Conservano le impostazioni di visualizzazione del negozio. Si attivano solo con il tuo consenso; rifiutarli non influisce sull’acquisto.',
      terT: 'Servizi di altre aziende',
      ter: 'Per mostrare il negozio, il browser richiede le icone a jsDelivr, e la pagina è ospitata da un fornitore di hosting web. Queste aziende ricevono il tuo indirizzo IP e dati tecnici del browser. WhatsApp e i siti dei produttori si aprono solo se clicchi.',
      masT: 'Domande?', mas: 'Scrivici a electricoseingenierias@hotmail.com.',
      hNombre: 'Nome', hPara: 'A cosa serve', hDura: 'Durata',
      eleccion: 'La tua scelta sui cookie.', carrito: 'Il tuo carrello.', idioma: 'La lingua che hai scelto.',
      opiniones: 'Le recensioni che scrivi; restano sul tuo dispositivo.', recorrido: 'L’ordine del Negozio e il punto in cui eri.',
      lector: 'File della ricerca per immagine per leggere il testo di una foto senza scaricarli di nuovo.',
      filtros: 'Se hai nascosto i filtri del Negozio.', anuncio: 'L’ultimo banner visto, per mostrartene un altro.',
      escaner: 'Se hai lasciato attivo il rilevamento automatico della ricerca per immagine.',
      meses: '6 mesi', borrar: 'Finché non lo cancelli', pestana: 'Fino alla chiusura della scheda',
    },
    de: {
      titulo: 'Einsatz von Cookies bei M&A',
      texto: 'Eléctricos e Ingeniería M&A S.A.S. verwendet als Verantwortliche dieser Website Cookies und lokale Speichertechnologien. Unbedingt erforderliche sichern Warenkorb, Sprache und Navigation. Präferenz-Einträge, die Ihre Einwilligung erfordern, speichern Ihre Anzeigeeinstellungen. Werbe-, Analyse- oder Tracking-Technologien werden nicht eingesetzt. Sie können Ihre Wahl jederzeit ändern oder widerrufen (kolumbianisches Gesetz 1581 von 2012).',
      aceptar: 'Akzeptieren', rechazar: 'Ablehnen', todas: 'Alle akzeptieren', opcionales: 'Optionale ablehnen', configurar: 'Einstellen', guardar: 'Auswahl speichern', cerrar: 'Schließen',
      listo: 'Ihre Auswahl ist gespeichert. Ändern können Sie sie unter „Cookie-Einstellungen“ am Seitenende.',
      politica: 'Cookie-Richtlinie', datos: 'Datenschutzrichtlinie', preferencias: 'Cookie-Einstellungen',
      introT: 'Was wir speichern und wozu',
      intro: 'Diese Website verwendet ein eigenes Cookie und den Browserspeicher (localStorage, sessionStorage und IndexedDB). Nachfolgend sind jeder Eintrag, sein Zweck und die Speicherdauer aufgeführt. Ihre Einwilligung können Sie über den Link „Cookie-Einstellungen“ am Seitenende ändern oder widerrufen.',
      necT: 'Notwendig (immer aktiv)', nec: 'Unverzichtbar für die von Ihnen angeforderten Funktionen. Sie erfordern keine Einwilligung und dienen weder Tracking noch Werbung.',
      prefT: 'Präferenzen (optional)', pref: 'Sie speichern die Anzeigeeinstellungen des Shops. Sie werden nur mit Ihrer Einwilligung aktiviert; eine Ablehnung beeinträchtigt den Kauf nicht.',
      terT: 'Dienste anderer Unternehmen',
      ter: 'Zur Anzeige des Shops lädt Ihr Browser die Symbole von jsDelivr; die Seite liegt bei einem Webhosting-Anbieter. Diese Unternehmen erhalten Ihre IP-Adresse und technische Browserdaten. WhatsApp und Herstellerseiten öffnen sich nur, wenn Sie klicken.',
      masT: 'Fragen?', mas: 'Schreiben Sie an electricoseingenierias@hotmail.com.',
      hNombre: 'Name', hPara: 'Zweck', hDura: 'Dauer',
      eleccion: 'Ihre Cookie-Auswahl.', carrito: 'Ihr Warenkorb.', idioma: 'Die von Ihnen gewählte Sprache.',
      opiniones: 'Ihre Bewertungen; sie bleiben auf Ihrem Gerät.', recorrido: 'Reihenfolge im Shop und Ihre letzte Position.',
      lector: 'Dateien der Bildsuche, um Text in Fotos zu lesen, ohne sie erneut zu laden.',
      filtros: 'Ob Sie die Filter ausgeblendet haben.', anuncio: 'Das zuletzt gesehene Banner, um ein anderes zu zeigen.',
      escaner: 'Ob Sie die automatische Erkennung der Bildsuche aktiviert gelassen haben.',
      meses: '6 Monate', borrar: 'Bis Sie es löschen', pestana: 'Bis der Tab geschlossen wird',
    },
    zh: {
      titulo: 'M&A 的 Cookie 使用说明',
      texto: 'Eléctricos e Ingeniería M&A S.A.S. 作为本网站的数据控制者，使用 Cookie 及本地存储技术。绝对必要项用于保障购物车、语言和浏览功能；偏好项须经您授权，用于保存显示设置。本网站不使用广告、分析或跟踪技术。您可随时更改或撤回您的选择（哥伦比亚 2012 年第 1581 号法律）。',
      aceptar: '接受', rechazar: '拒绝', todas: '全部接受', opcionales: '拒绝可选项', configurar: '设置', guardar: '保存我的选择', cerrar: '关闭',
      listo: '您的选择已保存。可在页面底部的“Cookie 设置”中更改。',
      politica: 'Cookie 政策', datos: '数据政策', preferencias: 'Cookie 设置',
      introT: '我们保存什么、为什么',
      intro: '本网站使用一个第一方 Cookie 以及浏览器存储（localStorage、sessionStorage 和 IndexedDB）。下文列明各项内容、用途及保存期限。您可通过页面底部的“Cookie 设置”链接更改或撤回授权。',
      necT: '必要项（始终启用）', nec: '为提供您所请求的功能所必需，无需授权，不用于跟踪或广告。',
      prefT: '偏好项（可选）', pref: '保存商店的显示设置，仅在您授权后启用；拒绝不影响购买。',
      terT: '第三方服务',
      ter: '为显示商店，您的浏览器会向 jsDelivr 请求图标，网页托管在网络托管服务商。这些公司会收到您的 IP 地址和浏览器技术信息。只有您点击时才会打开 WhatsApp 和厂商网站。',
      masT: '有疑问？', mas: '请发邮件至 electricoseingenierias@hotmail.com。',
      hNombre: '名称', hPara: '用途', hDura: '保存期限',
      eleccion: '您的 Cookie 选择。', carrito: '您的购物车。', idioma: '您选择的语言。',
      opiniones: '您撰写的评价，仅保存在您的设备上。', recorrido: '商店的排列顺序和您浏览到的位置。',
      lector: '以图搜索识别照片文字所需的文件，避免重复下载。',
      filtros: '您是否隐藏了筛选栏。', anuncio: '您上次看到的广告，以便换一个显示。',
      escaner: '您是否开启了以图搜索的自动识别。',
      meses: '6 个月', borrar: '直到您删除', pestana: '关闭标签页即删除',
    },
  };

  const armar = (t) => {
    const tabla = (filas) => ({ headers: { nombre: t.hNombre, para: t.hPara, dura: t.hDura },
      body: filas.map(([nombre, para, dura]) => ({ nombre, para: t[para], dura: t[dura] })) });
    return {
      consentModal: {
        title: t.titulo, description: t.texto, acceptAllBtn: t.todas, acceptNecessaryBtn: t.opcionales, showPreferencesBtn: t.configurar,
        footer: '<a href="legal.html#cookies">' + t.politica + '</a><a href="legal.html#datos">' + t.datos + '</a>',
      },
      preferencesModal: {
        title: t.preferencias, acceptAllBtn: t.todas, acceptNecessaryBtn: t.opcionales, savePreferencesBtn: t.guardar, closeIconLabel: t.cerrar,
        sections: [
          { title: t.introT, description: t.intro },
          { title: t.necT, description: t.nec, linkedCategory: 'necessary', cookieTable: tabla([
            [COOKIE, 'eleccion', 'meses'], ['M&A-carrito', 'carrito', 'borrar'], ['M&A-idioma', 'idioma', 'borrar'],
            ['M&A-opiniones', 'opiniones', 'borrar'], ['M&A-azar, M&A-pos:…, M&A-from-product', 'recorrido', 'pestana'],
            ['keyval-store', 'lector', 'borrar']]) },
          { title: t.prefT, description: t.pref, linkedCategory: 'preferences', cookieTable: tabla([
            ['M&A-sin-filtros', 'filtros', 'borrar'], ['M&A-banner', 'anuncio', 'borrar'], ['M&A-escaner-auto', 'escaner', 'borrar']]) },
          { title: t.terT, description: t.ter },
          { title: t.masT, description: t.mas },
        ],
      },
    };
  };

  /* ---------- aspecto: plano y discreto, con los colores, la letra y las esquinas de la tienda ---------- */
  // los !important ganan a las reglas para celular de la librería, que también los usan
  const ESTILO = `
#cc-main{--cc-font-family:"Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif;--cc-z-index:75;--cc-modal-margin:20px;--cc-modal-border-radius:6px;--cc-btn-border-radius:2px;
--cc-bg:#fff;--cc-primary-color:#141c33;--cc-secondary-color:#4a5266;--cc-link-color:#1f2b4d;
--cc-btn-primary-bg:#1f2b4d;--cc-btn-primary-border-color:#1f2b4d;--cc-btn-primary-color:#fff;--cc-btn-primary-hover-bg:#141c33;--cc-btn-primary-hover-border-color:#141c33;--cc-btn-primary-hover-color:#fff;
--cc-btn-secondary-bg:#fff;--cc-btn-secondary-border-color:#c9cfdc;--cc-btn-secondary-color:#1f2b4d;--cc-btn-secondary-hover-bg:#f7f8fb;--cc-btn-secondary-hover-border-color:#1f2b4d;--cc-btn-secondary-hover-color:#141c33;
--cc-toggle-on-bg:#1f2b4d;--cc-toggle-readonly-bg:#9aa3b8;--cc-separator-border-color:#e6e9f0;--cc-footer-bg:#fff;--cc-footer-border-color:#e6e9f0;--cc-footer-color:#5b6478;
--cc-cookie-category-block-bg:#fff;--cc-cookie-category-block-border:#e6e9f0;--cc-cookie-category-block-hover-bg:#f7f8fb;--cc-cookie-category-block-hover-border:#d8ddea;
--cc-cookie-category-expanded-block-bg:#fff;--cc-cookie-category-expanded-block-hover-bg:#f7f8fb;--cc-overlay-bg:rgba(12,17,32,.5)}
html.show--preferences #cc-main{--cc-z-index:2147483000}
#cc-main .cm{flex-direction:row;flex-wrap:wrap;align-items:center;column-gap:8px;width:27rem;max-width:calc(100% - 40px);padding:20px;border:1px solid #dfe3ec;box-shadow:0 6px 24px rgba(11,18,32,.12)}
#cc-main .cm__body,#cc-main .cm__texts,#cc-main .cm__btns,#cc-main .cm__btn-group,#cc-main .cm__footer,#cc-main .cm__links,#cc-main .cm__link-group{display:contents!important}
#cc-main .cm__title{flex:0 0 100%;margin:0 0 6px;padding:0!important;font-size:15px;font-weight:700}
#cc-main .cm__title+.cm__desc{flex:0 0 100%;margin:0 0 16px;padding:0!important;font-size:12.5px;line-height:1.55;max-height:45vh}
#cc-main .cm__btns .cm__btn[data-role=all],#cc-main .cm__btns .cm__btn[data-role=necessary]{flex:1 1 calc(50% - 4px)!important;min-width:0;min-height:40px;margin:0!important;padding:6px 8px;font-size:13.5px}
#cc-main .cm__btns .cm__btn[data-role=show]{flex:0 0 auto!important;min-height:0;margin:14px 8px 0 0!important;padding:0;background:none;border:0;border-radius:0;color:#1f2b4d;font-size:12.5px;font-weight:600;text-decoration:underline;text-underline-offset:3px}
#cc-main .cm__link-group a{margin:14px 8px 0 0!important;color:#5b6478;font-size:12.5px;font-weight:400;text-decoration:underline;text-underline-offset:3px}
.cookies-pie{all:unset;cursor:pointer}
.cookies-pie:hover{text-decoration:underline}
.cookies-pie:focus-visible{outline:2px solid #f7941d;outline-offset:2px}
.ma-listo{position:fixed;left:20px;bottom:20px;z-index:75;display:flex;gap:14px;align-items:flex-start;width:23rem;max-width:calc(100% - 40px);box-sizing:border-box;padding:14px 16px;background:#fff;border:1px solid #dfe3ec;border-radius:6px;box-shadow:0 6px 24px rgba(11,18,32,.12);font:13px/1.5 "Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif;color:#141c33}
.ma-listo p{flex:1;margin:0}
.ma-listo button{all:unset;cursor:pointer;color:#1f2b4d;font-weight:600;text-decoration:underline;text-underline-offset:3px}
.ma-listo button:focus-visible{outline:2px solid #f7941d;outline-offset:2px}
@media screen and (max-width:640px){
#cc-main{--cc-modal-margin:8px}
#cc-main .cm{left:8px;right:8px;padding:16px}
#cc-main .cm__title+.cm__desc{margin-bottom:12px;font-size:12px;line-height:1.45;max-height:34vh}
#cc-main .cm__btns .cm__btn[data-role=show]{margin-top:12px!important}
#cc-main .cm__link-group a{margin-top:12px!important}
.ma-listo{left:8px;right:8px;bottom:8px;width:auto;max-width:none}
}`;

  const idiomaActual = () => {
    try { const l = localStorage.getItem('M&A-idioma'); return T.hasOwnProperty(l) ? l : 'es'; } catch (e) { return 'es'; }
  };

  // enlaces al final de la página, para cambiar o retirar la elección en cualquier momento
  const enlaces = (t, lang) => {
    if (document.querySelector('[data-cookies-pie]')) return;
    const columna = [...document.querySelectorAll('.legal-cols > div')].find((d) => d.querySelector('a[href="legal.html#datos"]'));
    const destino = columna || document.querySelector('.footer__legal') || document.querySelector('footer');
    if (!destino) return;
    const piezas = '<a href="legal.html#cookies">' + t.politica + '</a><button type="button" class="cookies-pie" data-cookies>' + t.preferencias + '</button>';
    destino.insertAdjacentHTML('beforeend', columna
      ? piezas.replace('<a ', '<a data-cookies-pie data-no-i18n lang="' + lang + '" ').replace('<button ', '<button data-no-i18n lang="' + lang + '" ')
      : '<p data-cookies-pie data-no-i18n lang="' + lang + '" style="display:flex;gap:16px;flex-wrap:wrap;justify-content:center">' + piezas + '</p>');
  };

  // tras la primera elección, una confirmación corta que dice dónde cambiarla; se va sola o con «Cerrar»
  const confirmar = (t, caja) => {
    const aviso = document.createElement('div');
    aviso.className = 'ma-listo';
    aviso.setAttribute('role', 'status');
    const texto = document.createElement('p');
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.textContent = t.cerrar;
    aviso.append(texto, boton);
    caja.appendChild(aviso);
    requestAnimationFrame(() => { texto.textContent = t.listo; });
    const quitar = () => aviso.remove();
    let reloj = setTimeout(quitar, 10000);
    ['pointerenter', 'focusin'].forEach((ev) => aviso.addEventListener(ev, () => clearTimeout(reloj)));
    boton.addEventListener('click', quitar);
  };

  const iniciar = () => {
    const L = idiomaActual(), t = T[L], lang = L === 'zh' ? 'zh-Hans' : L;
    // los enlaces del pie no dependen de la librería: la política se puede abrir aunque algo la bloquee
    enlaces(t, lang);
    const base = document.createElement('link');
    base.rel = 'stylesheet';
    base.href = 'cookies/cookieconsent.css?v=3.3.1';
    const propio = document.createElement('style');
    propio.textContent = ESTILO;
    const lib = document.createElement('script');
    lib.src = 'cookies/cookieconsent.umd.js?v=3.3.1';
    base.onload = () => document.head.appendChild(lib);
    lib.onload = () => {
      const caja = document.createElement('div');
      caja.setAttribute('data-no-i18n', '');
      caja.lang = lang;
      document.body.appendChild(caja);
      window.CookieConsent.run({
        root: caja,
        mode: 'opt-in',
        revision: REVISION,
        disablePageInteraction: false,
        cookie: { name: COOKIE, expiresAfterDays: 182, sameSite: 'Lax' },
        guiOptions: {
          consentModal: { layout: 'box', position: 'bottom left', equalWeightButtons: true },
          preferencesModal: { layout: 'box', equalWeightButtons: true },
        },
        categories: { necessary: { enabled: true, readOnly: true }, preferences: {} },
        language: { default: L, translations: { [L]: armar(t) } },
        onFirstConsent: () => confirmar(t, caja),
        onConsent: limpiar,
        onChange: limpiar,
      });
    };
    document.head.append(base, propio);
  };

  // si la ventana no alcanza a verse (un bloqueador la oculta o no cargó), el botón igual responde
  const RESPALDO = {
    es: ['La ventana de preferencias no se pudo mostrar; puede que su navegador o un bloqueador de anuncios la esté ocultando. Aquí puede retirar su permiso.', 'Listo: solo se guardan los datos necesarios.'],
    en: ['The preferences window could not be shown; your browser or an ad blocker may be hiding it. You can withdraw your permission here.', 'Done: only the necessary data is stored.'],
    pt: ['Não foi possível mostrar a janela de preferências; o navegador ou um bloqueador de anúncios pode estar a ocultá-la. Aqui pode retirar a sua autorização.', 'Pronto: só se guardam os dados necessários.'],
    fr: ['La fenêtre des préférences n’a pas pu s’afficher ; votre navigateur ou un bloqueur de publicités la masque peut-être. Vous pouvez retirer votre accord ici.', 'C’est fait : seules les données nécessaires sont conservées.'],
    it: ['Impossibile mostrare la finestra delle preferenze; il browser o un blocco annunci potrebbe nasconderla. Qui può revocare il consenso.', 'Fatto: si conservano solo i dati necessari.'],
    de: ['Das Einstellungsfenster konnte nicht angezeigt werden; vielleicht blendet Ihr Browser oder ein Werbeblocker es aus. Hier können Sie Ihre Einwilligung widerrufen.', 'Erledigt: Es werden nur die notwendigen Daten gespeichert.'],
    zh: ['无法显示偏好设置窗口，可能被您的浏览器或广告拦截器隐藏。您可以在此撤回授权。', '已完成：仅保存必要数据。'],
  };
  const respaldo = () => {
    if (document.getElementById('ma-resp')) return;
    const L = idiomaActual(), t = T[L], d = document.createElement('div');
    d.id = 'ma-resp';
    d.setAttribute('role', 'alertdialog');
    d.setAttribute('data-no-i18n', '');
    d.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:2147483000;max-width:460px;margin:0 auto;padding:18px;background:#fff;color:#14181f;border:1px solid #c9cfdc;border-radius:6px;box-shadow:0 10px 34px rgba(11,18,32,.28);font:400 14px/1.5 system-ui,sans-serif';
    const p = document.createElement('p'), no = document.createElement('button'), cerrar = document.createElement('button');
    p.textContent = RESPALDO[L][0];
    p.style.margin = '0 0 12px';
    no.type = cerrar.type = 'button';
    no.textContent = t.opcionales;
    cerrar.textContent = t.cerrar;
    no.style.cssText = 'min-height:42px;padding:0 14px;margin-right:8px;border:1px solid #1f2b4d;border-radius:2px;background:#1f2b4d;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer';
    cerrar.style.cssText = no.style.cssText + ';background:#fff;color:#1f2b4d';
    no.addEventListener('click', () => {
      if (window.CookieConsent) window.CookieConsent.acceptCategory([]);
      ['M&A-sin-filtros', 'M&A-banner', 'M&A-escaner-auto'].forEach((k) => { try { localStorage.removeItem(k); } catch (e) {} });
      p.textContent = RESPALDO[L][1];
      no.remove();
    });
    cerrar.addEventListener('click', () => d.remove());
    d.append(p, no, cerrar);
    document.body.appendChild(d);
    cerrar.focus();
  };
  const seVe = () => {
    const m = document.querySelector('#cc-main .pm');
    return !!m && m.getClientRects().length > 0 && getComputedStyle(m).visibility !== 'hidden' && getComputedStyle(m).display !== 'none';
  };

  document.addEventListener('click', (e) => {
    if (!e.target.closest || !e.target.closest('[data-cookies]')) return;
    e.preventDefault();
    if (window.CookieConsent) window.CookieConsent.showPreferences();
    setTimeout(() => { if (!seVe()) respaldo(); }, window.CookieConsent ? 900 : 2500);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
