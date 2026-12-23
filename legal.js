/* Textos legales de la tienda: pie organizado, condiciones en el carrito, avisos en las fichas y redacción
   de precios e imágenes. Va en un archivo aparte para que siga funcionando si se sube otra versión de index.html. */
(function () {
  'use strict';
  const VERSION = '2.0 del 23/12/2026';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);
  const a = (ancla, texto, nueva) => `<a href="legal.html#${ancla}"${nueva ? ' target="_blank" rel="noopener"' : ''}>${texto}</a>`;

  // lo que viaja en el mensaje de la cotización (index.html lo pide al armar el texto)
  window.legalTexto = () => ($('#legal-tc')?.checked && $('#legal-ok')?.checked
    ? `\n\nSoy mayor de edad, acepto las condiciones de compra (versión ${VERSION}) y autorizo el tratamiento de mis datos según la política publicada en la tienda.`
    : '');

  // ---- pie de página ----
  const legal = $('.footer__legal');
  if (legal) {
    const col = (titulo, filas) => `<div><h3>${titulo}</h3>${filas.join('')}</div>`;
    legal.insertAdjacentHTML('beforebegin', '<nav class="wrap legal-cols" aria-label="Información legal">' +
      col('Comprar', [a('condiciones', 'Condiciones de compra'), a('compra', 'Cómo se compra'), a('precios', 'Precios y disponibilidad'), a('entregas', 'Envíos y entregas')]) +
      col('Ayuda al comprador', [a('pqr', 'Radicar una PQR'), a('garantia', 'Garantía legal'), a('retracto', 'Derecho de retracto'), a('reversion', 'Reversión del pago')]) +
      col('Privacidad y seguridad', [a('datos', 'Política de datos'), a('privacidad', 'Aviso de privacidad'), a('seguridad', 'Seguridad e instalación'), a('certificados', 'Certificados RETIE')]) +
      col('La empresa', ['<span>Eléctricos e Ingeniería M&amp;A S.A.S.</span>', '<span>NIT 901751650-8</span>', '<span>Calle 5 #10-01, Guamal, Magdalena</span>',
        '<a href="mailto:facturacion.electricoseingenierias@hotmail.com">Correo de facturación</a>',
        '<a href="https://www.sic.gov.co" target="_blank" rel="noopener">Superintendencia de Industria y Comercio</a>']) +
      '</nav>');
    legal.innerHTML = '<p><b>Imágenes y marcas.</b> Las imágenes son de referencia y no están a escala. Las marcas y fotografías pertenecen a sus titulares y se usan para identificar ' +
      'los productos; no implican representación oficial, salvo que se indique expresamente. Al escribirnos por WhatsApp o correo, sus datos se tratan según la ' +
      `${a('datos', 'política de datos')}. ${a('marcas', 'Ver aviso completo')}.</p>`;
    // orden del pie: columnas, aviso de imágenes y, al final, los derechos de autor
    const final = $('.footer__bottom');
    if (final) final.before($('.legal-cols'), legal);
  }
  const bajo = $$('.footer__bottom .wrap > span');
  if (bajo.length > 1) {
    bajo[0].innerHTML = `© <span id="year">${new Date().getFullYear()}</span> Eléctricos e Ingeniería M&amp;A S.A.S. · Precios en pesos colombianos con IVA incluido; no incluyen envío.`;
    bajo[1].textContent = 'Se entrega la referencia y la marca indicadas en cada producto.';
  }

  // ---- carrito ----
  const nota = $('.drawer__note');
  if (nota) nota.textContent = 'IVA incluido; el envío se cotiza aparte. Aquí no se paga nada: confirmamos disponibilidad al responder.';
  const enviar = $('#send-wa');
  if (enviar) enviar.insertAdjacentHTML('beforebegin',
    `<label class="legal-ok"><input type="checkbox" id="legal-tc"><span>Soy mayor de edad y acepto las ${a('condiciones', 'condiciones de compra', 1)}, la ${a('garantia', 'garantía', 1)} y el ${a('retracto', 'retracto', 1)}.</span></label>` +
    `<label class="legal-ok"><input type="checkbox" id="legal-ok"><span>Autorizo el tratamiento de mis datos según la ${a('datos', 'política de datos', 1)}.</span></label>` +
    '<p class="legal-falta" role="alert" hidden>Marque las dos casillas para enviar su solicitud.</p>');

  // en fase de captura: sin las dos casillas, el envío no llega a ejecutarse
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('#send-wa, #send-mail');
    const tc = $('#legal-tc'), ok = $('#legal-ok');
    if (!b || !tc || !ok) return;
    const listo = tc.checked && ok.checked;
    $('.legal-falta').hidden = listo;
    if (listo) return;
    e.preventDefault(); e.stopImmediatePropagation(); (tc.checked ? ok : tc).focus();
  }, true);
  document.addEventListener('change', (e) => {
    if ((e.target.id === 'legal-tc' || e.target.id === 'legal-ok') && $('#legal-tc').checked && $('#legal-ok').checked) $('.legal-falta').hidden = true;
  });

  // ---- lo que la tienda dibuja después: ventana de compra, ficha y marcas del inicio ----
  const avisos = () => {
    const vc = $('#vc-in .vc__note:not([data-l])');
    if (vc) { vc.dataset.l = 1; vc.innerHTML = `IVA incluido; envío aparte. ${a('garantia', 'Garantía', 1)} · ${a('retracto', 'Retracto', 1)}`; }

    const compra = $('#pdp .pbuy:not([data-l])');
    if (compra) {
      compra.dataset.l = 1;
      compra.insertAdjacentHTML('afterend', '<ul class="legal-pdp">' +
        `<li>${a('precios', 'IVA incluido')}. El envío se informa aparte, antes de que acepte.</li>` +
        `<li>${a('garantia', 'Garantía legal')}: el plazo anunciado; un año si no se anuncia.</li>` +
        `<li>${a('retracto', 'Retracto')}: 5 días hábiles desde la entrega.</li>` +
        `<li>${a('seguridad', 'Instalación')} por personal competente (RETIE).</li></ul>` +
        `<p class="legal-pdp__datos">Al escribirnos, sus datos se tratan según la ${a('datos', 'política de datos')}.</p>`);
    }

    const notas = $('#notas .notas:not([data-l])');
    if (notas) {
      notas.dataset.l = 1;
      let conCert = false;
      notas.querySelectorAll('li').forEach((li) => {
        const titulo = li.firstElementChild?.textContent || '';
        if (titulo.startsWith('Foto')) {
          li.innerHTML = li.innerHTML.replace('color, diseño, empaque, medida, acabado o marca', 'color, diseño, empaque o acabado');
          li.insertAdjacentText('beforeend', ' No está a escala. Se entrega la referencia, la medida y la marca indicadas en el nombre y la descripción.');
        } else if (titulo.startsWith('Precio')) {
          li.innerHTML = `<b>Precio.</b> En pesos colombianos, con IVA incluido y sin envío. La disponibilidad se confirma al cotizar. ${a('precios', 'Ver condiciones')}.`;
        } else if (titulo.startsWith('Certificaciones')) {
          conCert = true;
          li.insertAdjacentHTML('beforeend', ` ${a('certificados', 'Cómo pedir la copia')}.`);
        }
      });
      notas.insertAdjacentHTML('beforeend',
        `<li><b>Seguridad.</b> Verifique tensión, corriente y si es para corriente alterna o continua. La instalación debe hacerla personal competente. ${a('seguridad', 'Ver recomendaciones')}.</li>` +
        (conCert ? '' : `<li><b>Certificado.</b> Si el producto está sujeto a RETIE, puede pedir copia de su certificado de conformidad. ${a('certificados', 'Cómo pedirla')}.</li>`));
    }

    $$('.b4a__pan strong:not([data-l])').forEach((s) => { s.dataset.l = 1; if (/certificad/i.test(s.textContent)) s.textContent = 'Línea de productos'; });
  };
  avisos();
  new MutationObserver(avisos).observe(document.body, { childList: true, subtree: true });

  const css = document.createElement('style');
  css.textContent = `
.legal-cols{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px;padding-block:28px 20px;border-top:1px solid rgba(255,255,255,.08);font-size:13.5px}
.legal-cols h3{margin-bottom:10px}
.legal-cols a,.legal-cols span{display:block;padding:3px 0;overflow-wrap:anywhere}
.footer__legal a{text-decoration:underline}
@media(max-width:1480px){.footer__bottom .wrap{padding-bottom:88px}}
@media(max-width:900px){.legal-cols{grid-template-columns:repeat(2,minmax(0,1fr))}}
.drawer__foot .legal-ok,.drawer__foot .legal-falta{grid-column:1/-1}
.drawer__foot .legal-ok{display:flex;gap:8px;align-items:flex-start;font-size:12.5px;line-height:1.4}
.drawer__foot .legal-ok input{width:18px;height:18px;flex:none;box-shadow:none;margin:0;padding:0}
.drawer__foot .legal-ok a{text-decoration:underline}
.legal-falta{margin:0;font-size:12.5px;color:#b42318}
@media(max-width:413px){.drawer__btns{grid-template-columns:1fr}}
.legal-pdp{list-style:none;margin:14px 0 0;padding:12px 14px;border:1px solid var(--line);border-radius:2px;font-size:13px;line-height:1.5;display:grid;gap:3px}
.legal-pdp a,.legal-pdp__datos a,.vc__note a,#notas .notas a{color:inherit;text-decoration:underline}
.legal-pdp__datos{font-size:12px;color:var(--muted);margin:6px 0 0}
@media(max-height:760px){.drawer{overflow-y:auto}.drawer__list{flex:0 0 auto;overflow:visible}.drawer__head{position:sticky;top:0;background:#fff;z-index:2}.drawer__head,.drawer__foot{flex-shrink:0}}
`;
  document.head.appendChild(css);
})();
