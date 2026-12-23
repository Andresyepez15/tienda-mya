/* Enlaces legales del pie y autorización de datos antes de enviar la cotización. */
(function () {
  'use strict';
  const pie = document.querySelector('.footer__legal');
  if (pie) pie.insertAdjacentHTML('beforebegin', '<nav class="wrap legal-nav" aria-label="Información legal">' +
    '<span>NIT 901751650-8</span><a href="legal.html#condiciones">Condiciones generales</a><a href="legal.html#garantia">Garantía y devoluciones</a>' +
    '<a href="legal.html#datos">Política de datos</a><a href="legal.html#pqr">PQR</a><a href="https://www.sic.gov.co" target="_blank" rel="noopener">Superintendencia de Industria y Comercio</a></nav>');
  const enviar = document.getElementById('send-wa');
  if (enviar) enviar.insertAdjacentHTML('beforebegin', '<label class="legal-ok"><input type="checkbox" id="legal-ok"> <span>Autorizo el tratamiento de mis datos según la ' +
    '<a href="legal.html#datos" target="_blank">política de datos</a> y acepto las <a href="legal.html#condiciones" target="_blank">condiciones</a>.</span></label>' +
    '<p class="legal-falta" role="alert" hidden>Marque la casilla para poder enviar.</p>');
  const css = document.createElement('style');
  css.textContent = '.legal-nav{display:flex;flex-wrap:wrap;gap:8px 18px;padding-bottom:14px;font-size:12.5px;color:#c4ccdf}.legal-nav a{color:#c4ccdf}' +
    '.drawer__foot .legal-ok,.drawer__foot .legal-falta{grid-column:1/-1}.drawer__foot .legal-ok{display:flex;gap:8px;align-items:flex-start;font-size:12.5px;line-height:1.45}.drawer__foot .legal-ok input{width:18px;height:18px;flex:none;box-shadow:none;margin:0}' +
    '.legal-falta{margin:0;font-size:12.5px;color:#b42318}';
  document.head.appendChild(css);
  // en fase de captura: sin autorización, el envío no llega a ejecutarse
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('#send-wa, #send-mail');
    const ok = document.getElementById('legal-ok');
    if (!b || !ok) return;
    const falta = document.querySelector('.legal-falta');
    falta.hidden = ok.checked;
    if (ok.checked) return;
    e.preventDefault(); e.stopImmediatePropagation(); ok.focus();
  }, true);
})();
