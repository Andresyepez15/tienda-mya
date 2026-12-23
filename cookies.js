/* Aviso y preferencias de cookies de la tienda.
   Librería: CookieConsent 3.3.1 de Orest Bida (licencia MIT), alojada en cookies/.
   Va aparte de index.html para que siga funcionando si se sube otra versión.
   Se carga en <head>, antes de cualquier script que guarde cosas en el navegador. */
(function () {
  'use strict';
  const COOKIE = 'ma_cookies';
  // súbalo solo si cambia para qué se usan los datos: el aviso vuelve a preguntar a todos
  const REVISION = 1;
  // esto solo se guarda si el visitante acepta «Preferencias»
  const OPCIONALES = ['ma-banner', 'ma-sin-filtros'];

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
  // nombres anteriores: lo que el visitante ya tenía guardado pasa a los de M&A, para que no lo pierda
  try {
    Object.keys(localStorage).forEach((k) => {
      const nuevo = /-cotizacion$/.test(k) ? 'ma-carrito' : k.startsWith('mya-') ? 'ma-' + k.slice(4) : '';
      if (!nuevo) return;
      if (localStorage.getItem(nuevo) === null) localStorage.setItem(nuevo, localStorage.getItem(k));
      localStorage.removeItem(k);
    });
    document.cookie = 'mya_cookies=; Max-Age=0; Path=/';
  } catch (e) { /* sin almacenamiento */ }
  limpiar();

  /* ---------- textos ---------- */
  const T = {
    es: {
      titulo: 'Su privacidad, su decisión',
      texto: 'Usamos una cookie y el almacenamiento de su navegador para que el carrito y el idioma funcionen. Si usted lo permite, también recordamos cómo prefiere ver la tienda. No usamos cookies de publicidad ni de seguimiento.',
      todas: 'Aceptar todas', rechazar: 'Rechazar opcionales', configurar: 'Configurar', guardar: 'Guardar mi elección', cerrar: 'Cerrar',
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
      filtros: 'Si ocultó los filtros de la Tienda.', anuncio: 'El último anuncio que vio, para mostrarle otro.',
      meses: '6 meses', borrar: 'Hasta que lo borre', pestana: 'Hasta cerrar la pestaña',
    },
    en: {
      titulo: 'Your privacy, your choice',
      texto: 'We use one cookie and your browser’s storage so the cart and language work. If you allow it, we also remember how you like to view the store. We do not use advertising or tracking cookies.',
      todas: 'Accept all', rechazar: 'Reject optional', configurar: 'Settings', guardar: 'Save my choice', cerrar: 'Close',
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
      filtros: 'Whether you hid the Shop filters.', anuncio: 'The last banner you saw, to show you another.',
      meses: '6 months', borrar: 'Until you delete it', pestana: 'Until you close the tab',
    },
    pt: {
      titulo: 'Sua privacidade, sua decisão',
      texto: 'Usamos um cookie e o armazenamento do seu navegador para que o carrinho e o idioma funcionem. Se você permitir, também lembramos como prefere ver a loja. Não usamos cookies de publicidade nem de rastreamento.',
      todas: 'Aceitar todos', rechazar: 'Recusar opcionais', configurar: 'Configurar', guardar: 'Salvar minha escolha', cerrar: 'Fechar',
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
      filtros: 'Se você ocultou os filtros da Loja.', anuncio: 'O último anúncio que viu, para mostrar outro.',
      meses: '6 meses', borrar: 'Até você apagar', pestana: 'Até fechar a aba',
    },
    fr: {
      titulo: 'Votre vie privée, votre choix',
      texto: 'Nous utilisons un cookie et le stockage de votre navigateur pour que le panier et la langue fonctionnent. Si vous l’autorisez, nous retenons aussi votre façon d’afficher la boutique. Aucun cookie publicitaire ni de suivi.',
      todas: 'Tout accepter', rechazar: 'Refuser les facultatifs', configurar: 'Paramétrer', guardar: 'Enregistrer mon choix', cerrar: 'Fermer',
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
      filtros: 'Si vous avez masqué les filtres.', anuncio: 'La dernière bannière vue, pour en montrer une autre.',
      meses: '6 mois', borrar: 'Jusqu’à suppression', pestana: 'Jusqu’à la fermeture de l’onglet',
    },
    it: {
      titulo: 'La tua privacy, la tua scelta',
      texto: 'Usiamo un cookie e la memoria del browser per far funzionare il carrello e la lingua. Se lo consenti, ricordiamo anche come preferisci vedere il negozio. Non usiamo cookie pubblicitari né di tracciamento.',
      todas: 'Accetta tutti', rechazar: 'Rifiuta facoltativi', configurar: 'Personalizza', guardar: 'Salva la mia scelta', cerrar: 'Chiudi',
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
      filtros: 'Se hai nascosto i filtri del Negozio.', anuncio: 'L’ultimo banner visto, per mostrartene un altro.',
      meses: '6 mesi', borrar: 'Finché non lo cancelli', pestana: 'Fino alla chiusura della scheda',
    },
    de: {
      titulo: 'Ihre Privatsphäre, Ihre Entscheidung',
      texto: 'Wir nutzen ein Cookie und den Speicher Ihres Browsers, damit Warenkorb und Sprache funktionieren. Wenn Sie es erlauben, merken wir uns auch Ihre Ansicht des Shops. Keine Werbe- oder Tracking-Cookies.',
      todas: 'Alle akzeptieren', rechazar: 'Optionale ablehnen', configurar: 'Einstellen', guardar: 'Auswahl speichern', cerrar: 'Schließen',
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
      filtros: 'Ob Sie die Filter ausgeblendet haben.', anuncio: 'Das zuletzt gesehene Banner, um ein anderes zu zeigen.',
      meses: '6 Monate', borrar: 'Bis Sie es löschen', pestana: 'Bis der Tab geschlossen wird',
    },
    zh: {
      titulo: '您的隐私，由您决定',
      texto: '我们使用一个 Cookie 和浏览器存储，让购物车和语言功能正常运行。经您允许，我们还会记住您浏览商店的偏好。我们不使用广告或跟踪类 Cookie。',
      todas: '全部接受', rechazar: '拒绝可选项', configurar: '设置', guardar: '保存我的选择', cerrar: '关闭',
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
      filtros: '您是否隐藏了筛选栏。', anuncio: '您上次看到的广告，以便换一个显示。',
      meses: '6 个月', borrar: '直到您删除', pestana: '关闭标签页即删除',
    },
  };

  const armar = (t) => {
    const tabla = (filas) => ({ headers: { nombre: t.hNombre, para: t.hPara, dura: t.hDura },
      body: filas.map(([nombre, para, dura]) => ({ nombre, para: t[para], dura: t[dura] })) });
    return {
      consentModal: {
        title: t.titulo, description: t.texto, acceptAllBtn: t.todas, acceptNecessaryBtn: t.rechazar, showPreferencesBtn: t.configurar,
        footer: '<a href="legal.html#cookies">' + t.politica + '</a><a href="legal.html#datos">' + t.datos + '</a>',
      },
      preferencesModal: {
        title: t.preferencias, acceptAllBtn: t.todas, acceptNecessaryBtn: t.rechazar, savePreferencesBtn: t.guardar, closeIconLabel: t.cerrar,
        sections: [
          { title: t.introT, description: t.intro },
          { title: t.necT, description: t.nec, linkedCategory: 'necessary', cookieTable: tabla([
            [COOKIE, 'eleccion', 'meses'], ['ma-carrito', 'carrito', 'borrar'], ['ma-idioma', 'idioma', 'borrar'],
            ['ma-opiniones', 'opiniones', 'borrar'], ['ma-azar, pos:…, ma-from-product', 'recorrido', 'pestana']]) },
          { title: t.prefT, description: t.pref, linkedCategory: 'preferences', cookieTable: tabla([
            ['ma-sin-filtros', 'filtros', 'borrar'], ['ma-banner', 'anuncio', 'borrar']]) },
          { title: t.terT, description: t.ter },
          { title: t.masT, description: t.mas },
        ],
      },
    };
  };

  /* ---------- aspecto: los colores, la letra y las esquinas de la tienda ---------- */
  const ESTILO = `
#cc-main{--cc-font-family:"Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif;--cc-z-index:75;--cc-modal-border-radius:6px;--cc-btn-border-radius:2px;
--cc-bg:#fff;--cc-primary-color:#141c33;--cc-secondary-color:#4a5266;--cc-link-color:#1f2b4d;
--cc-btn-primary-bg:#1f2b4d;--cc-btn-primary-border-color:#1f2b4d;--cc-btn-primary-color:#fff;--cc-btn-primary-hover-bg:#141c33;--cc-btn-primary-hover-border-color:#141c33;--cc-btn-primary-hover-color:#fff;
--cc-btn-secondary-bg:#fff;--cc-btn-secondary-border-color:#1f2b4d;--cc-btn-secondary-color:#1f2b4d;--cc-btn-secondary-hover-bg:#f4f6fa;--cc-btn-secondary-hover-border-color:#1f2b4d;--cc-btn-secondary-hover-color:#141c33;
--cc-toggle-on-bg:#c9740a;--cc-toggle-readonly-bg:#9aa3b8;--cc-separator-border-color:#e2e6ee;--cc-footer-bg:#f4f6fa;--cc-footer-border-color:#e2e6ee;--cc-footer-color:#4a5266;
--cc-cookie-category-block-bg:#f4f6fa;--cc-cookie-category-block-border:#e2e6ee;--cc-cookie-category-block-hover-bg:#eef1f7;--cc-cookie-category-block-hover-border:#d5dbe7;
--cc-cookie-category-expanded-block-bg:#fff;--cc-cookie-category-expanded-block-hover-bg:#f4f6fa;--cc-overlay-bg:rgba(12,17,32,.55)}
html.show--preferences #cc-main{--cc-z-index:2147483000}
#cc-main .cm{box-shadow:0 12px 40px rgba(11,18,32,.28);border-top:4px solid #f7941d}
.cookies-pie{all:unset;cursor:pointer}
.cookies-pie:hover{text-decoration:underline}
.cookies-pie:focus-visible{outline:2px solid #f7941d;outline-offset:2px}
@media screen and (max-width:640px){
#cc-main .cm__title{font-size:15px}
#cc-main .cm__desc{font-size:13px;line-height:1.45;max-height:28vh}
#cc-main .cm__texts{padding-top:12px}
#cc-main .cm__btns{padding-top:10px;padding-bottom:10px}
#cc-main .cm__btns .cm__btn-group:first-child{flex-direction:row!important;gap:8px}
#cc-main .cm__btns .cm__btn-group:first-child .cm__btn{flex:1 1 0!important;margin:0!important;min-width:0}
#cc-main .cm__btns .cm__btn{min-height:42px;padding:6px 8px;line-height:1.25}
}`;

  const idiomaActual = () => {
    try { const l = localStorage.getItem('ma-idioma'); return T.hasOwnProperty(l) ? l : 'es'; } catch (e) { return 'es'; }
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

  const iniciar = () => {
    const L = idiomaActual(), t = T[L], lang = L === 'zh' ? 'zh-Hans' : L;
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
          consentModal: { layout: 'box wide', position: 'bottom center', equalWeightButtons: true },
          preferencesModal: { layout: 'box' },
        },
        categories: { necessary: { enabled: true, readOnly: true }, preferences: {} },
        language: { default: L, translations: { [L]: armar(t) } },
        onConsent: limpiar,
        onChange: limpiar,
      });
      enlaces(t, lang);
    };
    document.head.append(base, propio);
  };

  document.addEventListener('click', (e) => {
    if (!e.target.closest || !e.target.closest('[data-cookies]') || !window.CookieConsent) return;
    e.preventDefault();
    window.CookieConsent.showPreferences();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
