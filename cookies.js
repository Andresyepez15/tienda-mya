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
      titulo: 'Cookies en M&A',
      texto: 'Guardamos lo necesario para que funcionen el carrito y el idioma. Con su permiso, también recordamos cómo prefiere ver la tienda. No hay publicidad ni seguimiento.',
      aceptar: 'Aceptar', rechazar: 'Rechazar', todas: 'Aceptar todas', opcionales: 'Rechazar opcionales', configurar: 'Configurar', guardar: 'Guardar mi elección', cerrar: 'Cerrar',
      listo: 'Guardamos su elección. Puede cambiarla en «Preferencias de cookies», al final de la página.',
      politica: 'Política de cookies', datos: 'Política de datos', preferencias: 'Preferencias de cookies',
      introT: 'Qué guardamos y para qué',
      intro: 'Una cookie es un dato pequeño que la página guarda en su navegador; el «almacenamiento local» hace lo mismo. Aquí puede ver cada uno y decidir. Puede cambiar su elección cuando quiera con el enlace «Preferencias de cookies», al final de la página.',
      necT: 'Necesarias (siempre activas)', nec: 'Hacen funcionar lo que usted pide. No sirven para seguirlo ni para publicidad.',
      prefT: 'Preferencias (opcionales)', pref: 'Recuerdan detalles de cómo ve la tienda. Si las rechaza, puede comprar igual.',
      terT: 'Servicios de otras empresas',
      ter: 'Para mostrar la tienda, su navegador pide la letra a Google Fonts y los iconos a jsDelivr, y la página está alojada en GitHub. Esas empresas reciben su dirección IP y datos técnicos del navegador. WhatsApp y los sitios de fabricantes solo se abren si usted hace clic.',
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
      titulo: 'Cookies at M&A',
      texto: 'We store what the cart and language need to work. With your permission, we also remember how you like to view the shop. No advertising, no tracking.',
      aceptar: 'Accept', rechazar: 'Reject', todas: 'Accept all', opcionales: 'Reject optional', configurar: 'Settings', guardar: 'Save my choice', cerrar: 'Close',
      listo: 'Your choice is saved. You can change it under “Cookie settings”, at the bottom of the page.',
      politica: 'Cookie policy', datos: 'Data policy', preferencias: 'Cookie settings',
      introT: 'What we store and why',
      intro: 'A cookie is a small piece of data a page keeps in your browser; “local storage” does the same. Here you can see each one and decide. You can change your choice at any time with the “Cookie settings” link at the bottom of the page.',
      necT: 'Necessary (always on)', nec: 'They make what you ask for work. They are not used to track you or for advertising.',
      prefT: 'Preferences (optional)', pref: 'They remember details of how you view the store. If you reject them, you can still buy.',
      terT: 'Services from other companies',
      ter: 'To display the store, your browser requests the font from Google Fonts and the icons from jsDelivr, and the page is hosted on GitHub. Those companies receive your IP address and technical browser data. WhatsApp and manufacturer sites only open if you click.',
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
      titulo: 'Cookies na M&A',
      texto: 'Guardamos o necessário para o carrinho e o idioma funcionarem. Com a sua permissão, também lembramos como prefere ver a loja. Sem publicidade nem rastreamento.',
      aceptar: 'Aceitar', rechazar: 'Recusar', todas: 'Aceitar todos', opcionales: 'Recusar opcionais', configurar: 'Configurar', guardar: 'Salvar minha escolha', cerrar: 'Fechar',
      listo: 'Sua escolha foi salva. Pode mudá-la em “Preferências de cookies”, no fim da página.',
      politica: 'Política de cookies', datos: 'Política de dados', preferencias: 'Preferências de cookies',
      introT: 'O que guardamos e para quê',
      intro: 'Um cookie é um pequeno dado que a página guarda no seu navegador; o “armazenamento local” faz o mesmo. Aqui você pode ver cada um e decidir. Pode mudar sua escolha quando quiser pelo link “Preferências de cookies”, no fim da página.',
      necT: 'Necessários (sempre ativos)', nec: 'Fazem funcionar o que você pede. Não servem para rastrear nem para publicidade.',
      prefT: 'Preferências (opcionais)', pref: 'Lembram detalhes de como você vê a loja. Se recusar, pode comprar do mesmo jeito.',
      terT: 'Serviços de outras empresas',
      ter: 'Para mostrar a loja, seu navegador pede a fonte ao Google Fonts e os ícones ao jsDelivr, e a página está hospedada no GitHub. Essas empresas recebem seu endereço IP e dados técnicos do navegador. O WhatsApp e os sites de fabricantes só abrem se você clicar.',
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
      titulo: 'Les cookies chez M&A',
      texto: 'Nous enregistrons ce qu’il faut pour le panier et la langue. Avec votre accord, nous retenons aussi votre façon d’afficher la boutique. Ni publicité ni suivi.',
      aceptar: 'Accepter', rechazar: 'Refuser', todas: 'Tout accepter', opcionales: 'Refuser les facultatifs', configurar: 'Paramétrer', guardar: 'Enregistrer mon choix', cerrar: 'Fermer',
      listo: 'Votre choix est enregistré. Vous pouvez le modifier avec « Préférences de cookies », en bas de page.',
      politica: 'Politique de cookies', datos: 'Politique de données', preferencias: 'Préférences de cookies',
      introT: 'Ce que nous enregistrons et pourquoi',
      intro: 'Un cookie est une petite donnée que la page conserve dans votre navigateur ; le « stockage local » fait de même. Vous pouvez voir chacun et décider. Vous pouvez changer d’avis à tout moment avec le lien « Préférences de cookies », en bas de page.',
      necT: 'Nécessaires (toujours actifs)', nec: 'Ils font fonctionner ce que vous demandez. Ils ne servent ni à vous suivre ni à la publicité.',
      prefT: 'Préférences (facultatifs)', pref: 'Ils retiennent des détails de votre affichage. Si vous les refusez, vous pouvez acheter quand même.',
      terT: 'Services d’autres entreprises',
      ter: 'Pour afficher la boutique, votre navigateur demande la police à Google Fonts et les icônes à jsDelivr, et la page est hébergée sur GitHub. Ces entreprises reçoivent votre adresse IP et des données techniques du navigateur. WhatsApp et les sites des fabricants ne s’ouvrent que si vous cliquez.',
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
      titulo: 'Cookie su M&A',
      texto: 'Salviamo ciò che serve a carrello e lingua. Con il tuo permesso ricordiamo anche come preferisci vedere il negozio. Niente pubblicità né tracciamento.',
      aceptar: 'Accetta', rechazar: 'Rifiuta', todas: 'Accetta tutti', opcionales: 'Rifiuta facoltativi', configurar: 'Personalizza', guardar: 'Salva la mia scelta', cerrar: 'Chiudi',
      listo: 'La tua scelta è salvata. Puoi cambiarla da «Preferenze cookie», in fondo alla pagina.',
      politica: 'Informativa sui cookie', datos: 'Informativa sui dati', preferencias: 'Preferenze cookie',
      introT: 'Cosa salviamo e perché',
      intro: 'Un cookie è un piccolo dato che la pagina conserva nel browser; la «memoria locale» fa lo stesso. Qui puoi vedere ciascuno e decidere. Puoi cambiare scelta quando vuoi con il link «Preferenze cookie» in fondo alla pagina.',
      necT: 'Necessari (sempre attivi)', nec: 'Fanno funzionare ciò che chiedi. Non servono a seguirti né alla pubblicità.',
      prefT: 'Preferenze (facoltativi)', pref: 'Ricordano dettagli di come vedi il negozio. Se li rifiuti, puoi comprare lo stesso.',
      terT: 'Servizi di altre aziende',
      ter: 'Per mostrare il negozio, il browser richiede il carattere a Google Fonts e le icone a jsDelivr, e la pagina è ospitata su GitHub. Queste aziende ricevono il tuo indirizzo IP e dati tecnici del browser. WhatsApp e i siti dei produttori si aprono solo se clicchi.',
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
      titulo: 'Cookies bei M&A',
      texto: 'Wir speichern, was Warenkorb und Sprache brauchen. Mit Ihrer Erlaubnis merken wir uns auch, wie Sie den Shop ansehen. Keine Werbung, kein Tracking.',
      aceptar: 'Akzeptieren', rechazar: 'Ablehnen', todas: 'Alle akzeptieren', opcionales: 'Optionale ablehnen', configurar: 'Einstellen', guardar: 'Auswahl speichern', cerrar: 'Schließen',
      listo: 'Ihre Auswahl ist gespeichert. Ändern können Sie sie unter „Cookie-Einstellungen“ am Seitenende.',
      politica: 'Cookie-Richtlinie', datos: 'Datenschutzrichtlinie', preferencias: 'Cookie-Einstellungen',
      introT: 'Was wir speichern und wozu',
      intro: 'Ein Cookie ist eine kleine Angabe, die die Seite in Ihrem Browser ablegt; der „lokale Speicher“ tut dasselbe. Hier sehen Sie jeden Eintrag und entscheiden. Sie können Ihre Wahl jederzeit über den Link „Cookie-Einstellungen“ am Seitenende ändern.',
      necT: 'Notwendig (immer aktiv)', nec: 'Sie sorgen dafür, dass funktioniert, was Sie anfordern. Sie dienen weder der Verfolgung noch der Werbung.',
      prefT: 'Präferenzen (optional)', pref: 'Sie merken sich Details Ihrer Ansicht. Auch wenn Sie sie ablehnen, können Sie einkaufen.',
      terT: 'Dienste anderer Unternehmen',
      ter: 'Zur Anzeige des Shops lädt Ihr Browser die Schrift von Google Fonts und die Symbole von jsDelivr; die Seite liegt bei GitHub. Diese Unternehmen erhalten Ihre IP-Adresse und technische Browserdaten. WhatsApp und Herstellerseiten öffnen sich nur, wenn Sie klicken.',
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
      titulo: 'M&A 的 Cookie',
      texto: '我们只保存购物车和语言功能所需的数据。经您同意，我们还会记住您浏览商店的偏好。没有广告，也不做追踪。',
      aceptar: '接受', rechazar: '拒绝', todas: '全部接受', opcionales: '拒绝可选项', configurar: '设置', guardar: '保存我的选择', cerrar: '关闭',
      listo: '您的选择已保存。可在页面底部的“Cookie 设置”中更改。',
      politica: 'Cookie 政策', datos: '数据政策', preferencias: 'Cookie 设置',
      introT: '我们保存什么、为什么',
      intro: 'Cookie 是网页保存在您浏览器中的一小段数据；“本地存储”作用相同。您可以在此查看每一项并作出决定，也可随时通过页面底部的“Cookie 设置”链接更改。',
      necT: '必要项（始终启用）', nec: '用于实现您要求的功能，不用于跟踪或广告。',
      prefT: '偏好项（可选）', pref: '记住您浏览商店的一些细节。拒绝后仍可正常购买。',
      terT: '第三方服务',
      ter: '为显示商店，您的浏览器会向 Google Fonts 请求字体、向 jsDelivr 请求图标，网页托管在 GitHub。这些公司会收到您的 IP 地址和浏览器技术信息。只有您点击时才会打开 WhatsApp 和厂商网站。',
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
        title: t.titulo, description: t.texto, acceptAllBtn: t.aceptar, acceptNecessaryBtn: t.rechazar, showPreferencesBtn: t.configurar,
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
#cc-main .cm{flex-direction:row;flex-wrap:wrap;align-items:center;column-gap:8px;width:23rem;max-width:calc(100% - 40px);padding:20px;border:1px solid #dfe3ec;box-shadow:0 6px 24px rgba(11,18,32,.12)}
#cc-main .cm__body,#cc-main .cm__texts,#cc-main .cm__btns,#cc-main .cm__btn-group,#cc-main .cm__footer,#cc-main .cm__links,#cc-main .cm__link-group{display:contents!important}
#cc-main .cm__title{flex:0 0 100%;margin:0 0 6px;padding:0!important;font-size:15px;font-weight:700}
#cc-main .cm__title+.cm__desc{flex:0 0 100%;margin:0 0 16px;padding:0!important;font-size:13px;line-height:1.55;max-height:40vh}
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
#cc-main .cm__title+.cm__desc{margin-bottom:12px;font-size:12.5px;line-height:1.5;max-height:28vh}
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

  document.addEventListener('click', (e) => {
    if (!e.target.closest || !e.target.closest('[data-cookies]')) return;
    e.preventDefault();
    if (window.CookieConsent) window.CookieConsent.showPreferences();
    else if (!/legal\.html/.test(location.pathname)) location.href = 'legal.html#cookies';
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
