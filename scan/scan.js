// Escáner de productos (búsqueda por imagen): cámara en vivo, galería, lectura de texto y coincidencias en el catálogo.
// Todo se calcula en el propio dispositivo: la foto nunca sale del teléfono ni del computador.
const BASE = new URL('./', import.meta.url).href;
const V = new URL(import.meta.url).searchParams.get('v') || '';
const { createEngine, squareView, autoBox, mkCanvas, norm } = await import('./engine.js' + (V ? '?v=' + V : ''));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => '$ ' + Math.round(+n || 0).toLocaleString('es-CO');
const unitOf = (u) => ({ und: 'unidad', m: 'metro', mts: 'metro', mt: 'metro' }[norm(u)] || u || 'unidad');
const buzz = (ms) => { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(ms); } catch (e) { /* nada */ } };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const picSrc = (f) => `assets/p/${f}-600.webp`;
const prodUrl = (id) => location.pathname + '?p=' + encodeURIComponent(id);
const ic = (n) => `<svg aria-hidden="true"><use href="#ms-i-${n}"/></svg>`;

const ICONS = {
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  flip: '<path d="M11 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/><path d="M13 5h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5"/><circle cx="12" cy="12" r="3"/><path d="m18 22-3-3 3-3"/><path d="m6 2 3 3-3 3"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  box: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  text: '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 8h8"/><path d="M7 12h10"/><path d="M7 16h6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  back: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  spark: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".6" fill="currentColor"/>',
  eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  crop: '<path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>',
  retry: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  full: '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  ruler: '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/>',
};

let root, ui = {}, eng = null, engP = null, engErr = null, items = [], opened = false, lastFocus = null, trigger = null;
let stream = null, facing = 'environment', torchOn = false, torchOK = false, camErr = null, devCount = 0;
let mode = 'producto', view = 'cam';
let src = null, sel = null, srcKind = 'gallery', runId = 0, timer = null, liveTimer = null, liveBusy = false, lastTop = [], lockCount = 0, lastRes = null, shown = 24, filt = 'todos', tyFilter = -2, thumb = '';
let ocrWords = [], ocrHit = new Set();
let autoOn = true, autoCount = 0, autoKey = null; const AUTO_N = 3;
try { autoOn = localStorage.getItem('M&A-escaner-auto') !== '0'; } catch (e) { /* sin almacenamiento */ }

/* ---------- estructura ---------- */
function build() {
  const el = document.createElement('div');
  el.className = 'ms'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Buscar productos con la cámara'); el.dataset.screen = 'cam'; el.dataset.scanmode = 'producto';
  el.innerHTML = `
  <svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">${Object.entries(ICONS).map(([k, v]) => `<symbol id="ms-i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('')}</svg>
  <section class="ms-view ms-cam" aria-label="Cámara">
    <video class="ms-video" playsinline muted autoplay></video>
    <div class="ms-reticle"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i><div class="ms-sweep"></div><div class="ms-autobar" aria-hidden="true"><i></i></div><div class="ms-hint" role="status">Centra el producto en el recuadro</div></div>
    <div class="ms-top">
      <button class="ms-ib" type="button" data-a="close" aria-label="Cerrar el escáner">${ic('x')}</button>
      <h2>Escáner de productos<small>Apunta, toma la foto y lo encuentras</small></h2>
      <button class="ms-ib ms-auto" type="button" data-a="auto" aria-pressed="true" aria-label="Escaneo automático: activado" title="Cuando reconozca el producto, toma la foto sola">${ic('spark')}<span>Auto</span></button>
      <button class="ms-ib" type="button" data-a="torch" aria-pressed="false" aria-label="Encender la linterna" hidden>${ic('zap')}</button>
    </div>
    <div class="ms-loadbar" role="status"><span class="ms-spin"></span><span class="t">Preparando el reconocimiento…</span></div>
    <div class="ms-live" aria-live="polite" hidden><div class="ms-live-t">Se parece a</div><div class="ms-live-row"></div></div>
    <div class="ms-ctrl">
      <div class="ms-mode"><div class="ms-seg" role="group" aria-label="Qué quieres escanear"><i></i>
        <button type="button" data-mode="producto" aria-pressed="true">${ic('box')}Producto</button>
        <button type="button" data-mode="texto" aria-pressed="false">${ic('text')}Caja o etiqueta</button></div></div>
      <button class="ms-gal" type="button" data-a="gallery" aria-label="Elegir una foto de la galería">${ic('image')}<span>Galería</span></button>
      <button class="ms-shutter" type="button" data-a="shoot" aria-label="Tomar la foto y buscar"></button>
      <div class="ms-right"><button class="ms-ib" type="button" data-a="flip" aria-label="Cambiar de cámara" hidden>${ic('flip')}</button></div>
    </div>
    <div class="ms-flash"></div>
    <div class="ms-nocamp"><div class="ms-drop">
      <div class="big">${ic('camera')}</div>
      <h3 data-t="nc-title">Escanea un producto</h3>
      <p data-t="nc-text">Elige o suelta aquí una foto del artículo, de su caja o de la etiqueta y te muestro los productos que se le parecen.</p>
      <div class="row"><button class="ms-btn" type="button" data-a="gallery">${ic('upload')}Elegir una foto</button>
      <button class="ms-btn ghost" type="button" data-a="phonecam" hidden>${ic('camera')}Abrir la cámara</button>
      <button class="ms-btn ghost" type="button" data-a="retrycam" hidden>${ic('retry')}Reintentar cámara</button></div>
      <small>También puedes pegar una imagen con Ctrl + V</small>
    </div></div>
  </section>
  <section class="ms-view ms-res" aria-label="Resultados">
    <div class="ms-rtop">
      <button class="ms-ib" type="button" data-a="back" aria-label="Volver a la cámara">${ic('back')}</button>
      <h2 class="ms-rt" role="status" aria-live="polite">Analizando…<small></small></h2>
      <button class="ms-ib" type="button" data-a="close" aria-label="Cerrar el escáner">${ic('x')}</button>
    </div>
    <div class="ms-rbody">
      <aside class="ms-pic">
        <div class="ms-stagewrap"><div class="ms-stage busy" style="--ar:1"><img alt="Imagen que escaneaste" draggable="false"><div class="ms-words"></div><div class="ms-sel" aria-label="Zona que se analiza"><i class="nw"></i><i class="ne"></i><i class="sw"></i><i class="se"></i></div><div class="ms-fx"></div></div></div>
        <p class="ms-hintsel">${ic('crop')}<span>Mueve o cambia el recuadro para buscar otra zona</span><button class="ms-chip" type="button" data-a="full" style="height:28px">${ic('full')}Toda la imagen</button></p>
        <div class="ms-steps">
          <div class="ms-st" data-st="0"><span class="ms-dot">${ic('check')}</span><span class="l">Analizando la imagen</span><small></small></div>
          <div class="ms-st" data-st="1"><span class="ms-dot">${ic('check')}</span><span class="l">Leyendo el texto</span><small></small></div>
          <div class="ms-st" data-st="2"><span class="ms-dot">${ic('check')}</span><span class="l">Comparando con el catálogo</span><small></small></div>
        </div>
        <div class="ms-reads" hidden><h4>Texto que leí</h4><div class="ms-chips"></div><div class="ms-specs" aria-label="Datos que encontré en el texto"></div></div>
        <div class="ms-btnrow"><button class="ms-btn ghost sm" type="button" data-a="back">${ic('camera')}Otra foto</button><button class="ms-btn ghost sm" type="button" data-a="gallery">${ic('image')}Galería</button></div>
      </aside>
      <div class="ms-list" tabindex="-1"></div>
    </div>
  </section>
  <input class="ms-file" type="file" accept="image/*" hidden>
  <input class="ms-filecam" type="file" accept="image/*" capture="environment" hidden>
  <div class="ms-toast" role="status"></div>`;
  document.body.appendChild(el);
  root = el;
  el.querySelector('.ms-auto').setAttribute('aria-pressed', String(autoOn));
  const q = (s) => el.querySelector(s);
  ui = { top: q('.ms-top'), ctrl: q('.ms-ctrl'), liveT: q('.ms-live-t'), video: q('.ms-video'), reticle: q('.ms-reticle'), hint: q('.ms-hint'), live: q('.ms-live'), liveRow: q('.ms-live-row'), loadbar: q('.ms-loadbar'), flash: q('.ms-flash'), seg: q('.ms-seg'),
    torch: q('[data-a=torch]'), flip: q('[data-a=flip]'), cam: q('.ms-cam'), file: q('.ms-file'), filecam: q('.ms-filecam'), toast: q('.ms-toast'), stage: q('.ms-stage'), img: q('.ms-stage img'), words: q('.ms-words'), selEl: q('.ms-sel'),
    list: q('.ms-list'), rt: q('.ms-rt'), steps: [...el.querySelectorAll('.ms-st')], reads: q('.ms-reads'), chips: q('.ms-reads .ms-chips'), specs: q('.ms-reads .ms-specs'), phonecam: q('[data-a=phonecam]'), retrycam: q('[data-a=retrycam]'), ncTitle: q('[data-t=nc-title]'), ncText: q('[data-t=nc-text]') };
  el.addEventListener('click', onClick);
  ui.file.addEventListener('change', () => { const f = ui.file.files[0]; ui.file.value = ''; if (f) loadFile(f); });
  ui.filecam.addEventListener('change', () => { const f = ui.filecam.files[0]; ui.filecam.value = ''; if (f) loadFile(f); });
  el.addEventListener('dragover', (e) => { e.preventDefault(); el.classList.add('drag'); });
  el.addEventListener('dragleave', (e) => { if (!el.contains(e.relatedTarget)) el.classList.remove('drag'); });
  el.addEventListener('drop', (e) => { e.preventDefault(); el.classList.remove('drag'); const f = [...(e.dataTransfer.files || [])].find((x) => x.type.startsWith('image/')); if (f) loadFile(f); });
  setupSelection();
}

/* ---------- utilidades de interfaz ---------- */
function toast(t) { ui.toast.textContent = t; ui.toast.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => ui.toast.classList.remove('show'), 2400); }
function setView(v) { view = v; root.dataset.screen = v; if (v === 'res') ui.list.scrollTop = 0; }
function setMode(m) {
  mode = m; root.dataset.scanmode = m;
  ui.seg.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
  const b = ui.seg.querySelector(`button[data-mode="${m}"]`), i = ui.seg.querySelector('i');
  if (b && i) { i.style.width = b.offsetWidth + 'px'; i.style.transform = `translateX(${b.offsetLeft - 4}px)`; }
  ui.reticle.classList.toggle('wide', m === 'texto'); layoutCam();
  ui.hint.textContent = m === 'texto' ? 'Enfoca la caja o la etiqueta con el texto' : 'Centra el producto en el recuadro';
  lastTop = []; lockCount = 0; ui.reticle.classList.remove('lock'); ui.hint.hidden = false; ui.hint.classList.remove('live'); ui.live.hidden = true;
}
function setLoad(text, done) { ui.loadbar.querySelector('.t').textContent = text; ui.loadbar.classList.toggle('done', !!done); ui.loadbar.querySelector('.ms-spin').style.display = done ? 'none' : ''; }

/* ---------- motor ---------- */
function loadEngine() {
  if (engP) return engP;
  setLoad('Preparando el reconocimiento… (la primera vez descarga unos 40 MB)');
  engP = createEngine({ catalog: items, onStatus: (t) => setLoad(t) }).then((e) => { eng = e; engErr = null; setLoad('Listo para escanear', true); setTimeout(() => ui.loadbar.classList.add('done'), 1600); return e; })
    .catch((e) => { engErr = e; engP = null; setLoad('No se pudo preparar el reconocimiento', false); ui.loadbar.querySelector('.ms-spin').style.display = 'none'; throw e; });
  engP.catch(() => {});
  return engP;
}

/* ---------- cámara ---------- */
// Calcula el tamaño y la posición del recuadro según el espacio libre entre la barra de arriba y los controles.
function layoutCam() {
  if (!root || !opened) return;
  const H = root.clientHeight, W = root.clientWidth; if (!H || !W) return;
  const top = ui.top.offsetHeight + 16, ctrl = ui.ctrl.offsetHeight, compact = H < 700;
  ui.cam.classList.toggle('compact', compact);
  const live = compact ? 0 : 112, hintH = 52, avail = Math.max(120, H - top - ctrl - hintH - live - 8);
  let w, h; const wide = mode === 'texto';
  if (wide) { w = Math.min(W * 0.92, 640, avail * 1.55); h = w / 1.55; } else { w = h = Math.min(W * 0.78, 430, avail); }
  const rt = top + Math.max(0, (avail - h) / 2);
  const s = ui.reticle.style; s.setProperty('--rw', Math.round(w) + 'px'); s.setProperty('--rh', Math.round(h) + 'px'); s.setProperty('--rt', Math.round(rt) + 'px');
  root.style.setProperty('--ctrl-h', ctrl + 'px');
}
async function startCamera() {
  stopCamera(); camErr = null; ui.cam.classList.remove('nocam');
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw Object.assign(new Error('nosupport'), { name: 'NotSupportedError' });
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
    if (!opened) { stopCamera(); return; }
    ui.video.srcObject = stream; await ui.video.play().catch(() => {});
    const tr = stream.getVideoTracks()[0], caps = (tr.getCapabilities && tr.getCapabilities()) || {};
    torchOK = !!caps.torch; ui.torch.hidden = !torchOK; torchOn = false; ui.torch.setAttribute('aria-pressed', 'false');
    try { if (caps.focusMode && caps.focusMode.includes('continuous')) await tr.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }); } catch (e) { /* no todas las cámaras lo permiten */ }
    try { const d = await navigator.mediaDevices.enumerateDevices(); devCount = d.filter((x) => x.kind === 'videoinput').length; } catch (e) { devCount = 1; }
    ui.flip.hidden = devCount < 2;
    ui.video.style.transform = facing === 'user' ? 'scaleX(-1)' : '';
    ui.hint.hidden = false; scheduleLive(700);
  } catch (e) {
    camErr = e; ui.cam.classList.add('nocam'); ui.live.hidden = true; ui.torch.hidden = true; ui.flip.hidden = true;
    const touch = matchMedia('(pointer: coarse)').matches;
    const n = e && e.name;
    if (n === 'NotAllowedError' || n === 'SecurityError') { ui.ncTitle.textContent = 'La cámara está bloqueada'; ui.ncText.textContent = 'Para usarla, permite el acceso a la cámara en el candado de la barra de direcciones. Mientras tanto, puedes elegir una foto de tu galería.'; }
    else if (n === 'NotFoundError' || n === 'OverconstrainedError') { ui.ncTitle.textContent = 'No encontré una cámara'; ui.ncText.textContent = 'Elige una foto del artículo, de su caja o de su etiqueta y te muestro lo que se le parece.'; }
    else if (n === 'NotReadableError') { ui.ncTitle.textContent = 'La cámara está en uso'; ui.ncText.textContent = 'Otra aplicación la está usando. Ciérrala e inténtalo de nuevo, o elige una foto de la galería.'; }
    else { ui.ncTitle.textContent = 'Escanea un producto'; ui.ncText.textContent = 'Elige o suelta aquí una foto del artículo, de su caja o de la etiqueta y te muestro los productos que se le parecen.'; }
    ui.phonecam.hidden = !touch; ui.retrycam.hidden = !(n === 'NotAllowedError' || n === 'NotReadableError');
  }
}
function stopCamera() {
  clearTimeout(liveTimer); liveTimer = null;
  if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
  try { ui.video.srcObject = null; } catch (e) { /* nada */ }
}
async function toggleTorch() {
  if (!stream) return; const tr = stream.getVideoTracks()[0];
  try { await tr.applyConstraints({ advanced: [{ torch: !torchOn }] }); torchOn = !torchOn; ui.torch.setAttribute('aria-pressed', String(torchOn)); ui.torch.setAttribute('aria-label', torchOn ? 'Apagar la linterna' : 'Encender la linterna'); } catch (e) { toast('Tu cámara no permite la linterna'); }
}
// Zona de la imagen de la cámara que queda dentro del recuadro (en píxeles del video).
function reticleRect() {
  const v = ui.video, vr = v.getBoundingClientRect(), rr = ui.reticle.getBoundingClientRect();
  const W = v.videoWidth || 1280, H = v.videoHeight || 720, k = Math.max(vr.width / W, vr.height / H), ox = (W * k - vr.width) / 2, oy = (H * k - vr.height) / 2;
  let x = (rr.left - vr.left + ox) / k, y = (rr.top - vr.top + oy) / k, w = rr.width / k, h = rr.height / k;
  if (facing === 'user') x = W - x - w;
  return { x: clamp(x, 0, W), y: clamp(y, 0, H), w: Math.min(w, W), h: Math.min(h, H) };
}

/* ---------- sugerencias en vivo ---------- */
function scheduleLive(ms) { clearTimeout(liveTimer); liveTimer = setTimeout(liveTick, ms); }
async function liveTick() {
  if (!opened || view !== 'cam' || !stream) return;
  if (document.hidden || !eng || liveBusy || ui.video.readyState < 2) return scheduleLive(700);
  liveBusy = true;
  try {
    const r = reticleRect(), px = squareView(ui.video, r, 1.0);
    const [v] = await eng.embedViews([px]);
    if (!opened || view !== 'cam') return;
    const res = eng.rank({ views: [v], mode });
    const top = res.list.slice(0, 3), t0 = top[0];
    const ty = res.types && res.types[0], tyOk = !!ty && ty.p >= 0.5;
    const ok = (t0 && t0.score >= LIVE_MIN) || tyOk;
    if (autoOn && mode === 'producto' && tyOk) {
      autoCount = autoKey === ty.k ? autoCount + 1 : 1; autoKey = ty.k; ui.reticle.classList.add('autoing'); ui.reticle.style.setProperty('--auto', Math.min(1, autoCount / AUTO_N));
      if (autoCount >= AUTO_N) { autoCount = 0; autoKey = null; ui.reticle.classList.remove('autoing'); shoot(); return; }
    } else { autoCount = 0; autoKey = null; ui.reticle.classList.remove('autoing'); ui.reticle.style.setProperty('--auto', 0); }
    if (ok) {
      const same = lastTop[0] === t0.item.id; lockCount = same ? lockCount + 1 : 0; lastTop = top.map((x) => x.item.id);
      ui.live.hidden = false;
      ui.liveRow.innerHTML = top.filter((x, i) => x.score >= LIVE_MIN * 0.82 || (tyOk && i < 3)).map((x) => `<a class="ms-lc" href="${prodUrl(x.item.id)}">${x.item.f ? `<img src="${picSrc(x.item.f)}" alt="" width="54" height="54">` : ''}<span><b>${esc(x.item.n)}</b><span>${esc(x.item.b || 'Sin marca')} · <em>${pct(x)}%</em></span></span></a>`).join('');
      ui.reticle.classList.toggle('lock', lockCount >= 1);
      const cmp = ui.cam.classList.contains('compact');
      if (cmp) { ui.hint.hidden = false; ui.hint.classList.add('live'); ui.hint.innerHTML = `<a href="${prodUrl(t0.item.id)}">${esc(t0.item.n.length > 34 ? t0.item.n.slice(0, 33) + '…' : t0.item.n)}</a> · ${pct(t0)}%`; } else ui.hint.hidden = true;
      ui.liveT.textContent = tyOk ? 'Parece ' + (ty.es.charAt(0).toLowerCase() + ty.es.slice(1)) : lockCount >= 1 ? 'Listo: toca el botón blanco' : 'Se parece a';
      if (lockCount === 1) buzz(10);
    } else {
      autoCount = 0; autoKey = null; ui.reticle.classList.remove('autoing'); lastTop = []; lockCount = 0; ui.live.hidden = true; ui.reticle.classList.remove('lock'); ui.hint.hidden = false; ui.hint.classList.remove('live');
      ui.hint.textContent = mode === 'texto' ? 'Enfoca la caja o la etiqueta con el texto' : 'Centra el producto en el recuadro';
    }
  } catch (e) { /* una pasada fallida no detiene el escáner */ }
  finally { liveBusy = false; if (opened && view === 'cam') scheduleLive(420); }
}
const LIVE_MIN = 0.42;
const pct = (row) => clamp(Math.round(row.score * 100), 1, 99);

/* ---------- captura de la imagen ---------- */
function toCanvas(srcEl, w, h, max = 1800) {
  const k = Math.min(1, max / Math.max(w, h)), c = mkCanvas(w * k, h * k), g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high'; g.drawImage(srcEl, 0, 0, c.width, c.height); return c;
}
function shoot() {
  if (!stream || ui.video.readyState < 2) { toast('La cámara aún no está lista'); return; }
  ui.flash.classList.remove('go'); void ui.flash.offsetWidth; ui.flash.classList.add('go'); buzz(18);
  const W = ui.video.videoWidth, H = ui.video.videoHeight, k = Math.min(1, 1800 / Math.max(W, H));
  const r = reticleRect(); const c = mkCanvas(W * k, H * k), g = c.getContext('2d', { willReadFrequently: true });
  if (facing === 'user') { g.translate(c.width, 0); g.scale(-1, 1); }
  g.drawImage(ui.video, 0, 0, c.width, c.height);
  const rx = facing === 'user' ? W - r.x - r.w : r.x;
  stopCamera(); showResult(c, { x: (facing === 'user' ? (W - (r.x + r.w)) : r.x) / W, y: r.y / H, w: r.w / W, h: r.h / H }, 'camera'); void rx;
}
async function loadFile(file) {
  try {
    setView('res'); ui.rt.firstChild.nodeValue = 'Abriendo la foto…';
    let bmp;
    try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
    catch (e) { bmp = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = URL.createObjectURL(file); }); }
    const w = bmp.width || bmp.naturalWidth, h = bmp.height || bmp.naturalHeight;
    const c = toCanvas(bmp, w, h); if (bmp.close) bmp.close();
    stopCamera();
    const box = autoBox(c);
    showResult(c, box || { x: 0.06, y: 0.06, w: 0.88, h: 0.88 }, 'file');
  } catch (e) { setView(stream ? 'cam' : 'cam'); toast('No pude abrir esa imagen. Prueba con otra (JPG o PNG).'); if (!stream) startCamera(); }
}

/* ---------- pantalla de resultados ---------- */
function showResult(canvas, rect, kind) {
  src = canvas; sel = { x: rect.x, y: rect.y, w: rect.w, h: rect.h }; srcKind = kind; lastRes = null; ocrWords = []; ocrHit = new Set(); shown = 24; filt = 'todos'; tyFilter = -2;
  thumb = canvas.toDataURL('image/jpeg', 0.82);
  ui.img.src = thumb; ui.stage.style.setProperty('--ar', (canvas.width / canvas.height).toFixed(4));
  ui.words.innerHTML = ''; ui.reads.hidden = true; ui.chips.innerHTML = ''; ui.specs.innerHTML = '';
  ui.list.innerHTML = skeleton(); setView('res'); placeSel(); analyze();
}
const skeleton = () => `<div class="ms-sum"><div class="ico">${ic('spark')}</div><div><h3>Buscando coincidencias…</h3><p>Estoy mirando la imagen y comparándola con todo el catálogo.</p></div></div><div class="ms-skel" style="height:190px;border-radius:22px"></div><div class="ms-grid" style="margin-top:22px">${'<div class="ms-skel"></div>'.repeat(6)}</div>`;
function setStep(i, st, extra) { const e = ui.steps[i]; e.classList.toggle('run', st === 'run'); e.classList.toggle('ok', st === 'ok'); e.querySelector('small').textContent = extra || ''; }
function resetSteps() { ui.steps.forEach((_, i) => setStep(i, '')); }
function selPx() { return { x: sel.x * src.width, y: sel.y * src.height, w: Math.max(8, sel.w * src.width), h: Math.max(8, sel.h * src.height) }; }
function placeSel() { const s = ui.selEl.style; s.left = sel.x * 100 + '%'; s.top = sel.y * 100 + '%'; s.width = sel.w * 100 + '%'; s.height = sel.h * 100 + '%'; }

async function analyze() {
  const id = ++runId; resetSteps(); ui.stage.classList.add('busy'); ui.rt.firstChild.nodeValue = 'Analizando…'; ui.rt.querySelector('small').textContent = 'Un momento, estoy mirando la imagen';
  setStep(0, 'run', engP && !eng ? 'preparando' : '');
  let e;
  try { e = await loadEngine(); } catch (err) { if (id === runId) fail('No pude preparar el reconocimiento de imágenes. Revisa tu conexión a internet e inténtalo de nuevo.'); return; }
  if (id !== runId) return;
  try {
    const r = selPx(), full = { x: 0, y: 0, w: src.width, h: src.height }, small = r.w * r.h < 0.5 * full.w * full.h;
    const views = mode === 'texto' ? [squareView(src, r, 1.08)] : [squareView(src, r, 1.04), squareView(src, r, 1.32)];
    if (small && mode !== 'texto') views.push(squareView(src, full, 1.0));
    const vs = await e.embedViews(views);
    if (id !== runId) return;
    setStep(0, 'ok'); setStep(2, 'run');
    let res = e.rank({ views: vs, mode });
    render(res, false); setStep(2, 'ok'); setStep(1, 'run', '0%');
    // lectura de texto
    let ocr = null;
    try {
      const pr = (p) => setStep(1, 'run', Math.round(p * 100) + '%');
      const o = { ...r }, ex = Math.max(o.w, o.h) * 0.08; o.x = Math.max(0, o.x - ex); o.y = Math.max(0, o.y - ex); o.w = Math.min(src.width - o.x, o.w + 2 * ex); o.h = Math.min(src.height - o.y, o.h + 2 * ex);
      ocr = await e.readText(src, mode === 'texto' || r.w * r.h > 0.55 * full.w * full.h ? null : o, pr);
    } catch (err) { ocr = null; }
    if (id !== runId) return;
    if (ocr && ocr.lines.length) {
      const lines = ocr.lines.filter((l) => l.text.replace(/[^A-Za-z0-9]/g, '').length >= 3);
      res = e.rank({ views: vs, lines, mode }); showWords(ocr, res);
    } else { ocrWords = []; ui.reads.hidden = true; ui.words.innerHTML = ''; ui.specs.innerHTML = ''; }
    setStep(1, 'ok', ocr && ocr.words.length ? ocr.words.filter((w) => w.conf > 0.6).length + ' palabras' : 'sin texto');
    render(res, true); ui.stage.classList.remove('busy');
  } catch (err) { if (id === runId) { console.error(err); fail('Algo falló al analizar la imagen. Inténtalo de nuevo con otra foto.'); } }
}
function fail(msg) {
  ui.stage.classList.remove('busy'); resetSteps(); ui.rt.firstChild.nodeValue = 'No se pudo completar'; ui.rt.querySelector('small').textContent = '';
  ui.list.innerHTML = `<div class="ms-empty"><div class="big">${ic('retry')}</div><h3>Algo salió mal</h3><p>${esc(msg)}</p><button class="ms-btn" type="button" data-a="again">${ic('retry')}Intentar de nuevo</button></div>`;
}
// Datos técnicos que se pueden sacar del texto leído (voltaje, corriente, potencia, calibre, referencia…)
function extractSpecs(text, brands) {
  const T = ' ' + text.toUpperCase().replace(/[|_]/g, ' ') + ' ', out = [], seen = new Set();
  const add = (k, v) => { const id = k + v; if (!seen.has(id)) { seen.add(id); out.push({ k, v }); } };
  for (const b of brands) add('Marca', b);
  let m;
  const num = (x) => x.replace(',', '.');
  const R = (re, f) => { re.lastIndex = 0; while ((m = re.exec(T))) f(m); };
  R(/(\d{2,4}(?:\s?[-\/–]\s?\d{2,4})?)\s?V(?:AC|DC|CA|CC)?\b/g, (x) => { const v = x[1].replace(/\s/g, ''); if (+v.split(/[-\/–]/)[0] >= 12) add('Voltaje', v + ' V'); });
  R(/\b(\d{1,4}(?:[.,]\d)?)\s?(?:A|AMP|AMPS|AMPERIOS)\b/g, (x) => add('Corriente', num(x[1]) + ' A'));
  R(/\b(\d{1,5}(?:[.,]\d)?)\s?(KVA|VA|KW|W|HP)\b/g, (x) => add('Potencia', num(x[1]) + ' ' + x[2].replace('KVA', 'kVA').replace('KW', 'kW')));
  R(/\b(\d{4})\s?K\b/g, (x) => { if (+x[1] >= 1800 && +x[1] <= 7500) add('Luz', x[1] + ' K'); });
  R(/(?:\bAWG\s?#?\s?(\d{1,2}(?:\/0)?)\b|#\s?(\d{1,2}(?:\/0)?)\s?AWG\b|\b(\d{1,2}(?:\/0)?)\s?AWG\b)/g, (x) => add('Calibre', (x[1] || x[2] || x[3]) + ' AWG'));
  R(/\b(\d+(?:[.,]\d+)?)\s?MM\s?[²2]/g, (x) => add('Sección', num(x[1]) + ' mm²'));
  R(/\b(\d{1,2})\s?(?:P\b|POLOS?\b|CIRCUITOS?\b|CTOS?\b|PUESTOS?\b)/g, (x) => add(/CIRC|CTO|PUESTO/.test(x[0]) ? 'Circuitos' : 'Polos', x[1]));
  R(/\b(\d+(?:[.,]\d+)?)\s?(?:X|×)\s?(\d+(?:[.,]\d+)?)\b/g, (x) => { if (+x[1] <= 8 && +x[2] <= 600) add('Medida', num(x[1]) + ' × ' + num(x[2])); });
  R(/\b(\d{1,3}(?:[.,]\d)?)\s?KA\b/g, (x) => add('Ruptura', num(x[1]) + ' kA'));
  R(/\bREF(?:ERENCIA)?\.?\s*:?\s*([A-Z0-9][A-Z0-9-]{2,15})\b/g, (x) => add('Referencia', x[1]));
  R(/\b(?:MOD(?:ELO)?|CAT(?:ALOGO)?|COD(?:IGO)?)\.?\s*:?\s*([A-Z0-9][A-Z0-9-]{2,15})\b/g, (x) => add('Modelo', x[1]));
  R(/\b(?=[A-Z0-9-]*[A-Z])(?=[A-Z0-9-]*\d)[A-Z0-9-]{5,16}\b/g, (x) => { if (!/^(?:\d+-?V|AWG|THHN|THWN)/.test(x[0]) && !/^\d+(?:MM|AWG)/.test(x[0])) add('Referencia', x[0]); });
  return out.slice(0, 12);
}
function showWords(ocr, res) {
  const matched = new Set(res.text ? res.text.matched.map((m) => m.token) : []), hitTok = new Set();
  const best = res.list[0]; const terms = new Set(res.text ? res.text.matched.filter((m) => best && eng.tindex.tok[best.k].has(m.term)).map((m) => m.token) : []);
  const words = ocr.words.filter((w) => w.conf >= 0.55 && w.text.replace(/[^A-Za-z0-9]/g, '').length >= 2);
  ocrHit = terms; ocrWords = words;
  ui.words.innerHTML = words.slice(0, 80).map((w) => { const b = w.box, hit = terms.has(norm(w.text)) || matched.has(norm(w.text)); return `<b class="${hit ? 'hit' : ''}" style="left:${(b.x / src.width * 100).toFixed(2)}%;top:${(b.y / src.height * 100).toFixed(2)}%;width:${(b.w / src.width * 100).toFixed(2)}%;height:${(b.h / src.height * 100).toFixed(2)}%"></b>`; }).join('');
  const seen = new Set(), chips = [];
  for (const b of (res.text ? res.text.brands : [])) { const nm = items.find((x) => x.b && norm(x.b) === b.name); chips.push(`<span class="ms-chip ms-brand">${ic('tag')}${esc(nm ? nm.b : b.name)}</span>`); seen.add(b.name); }
  for (const w of words) { const t = w.text.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, ''); const k = norm(t); if (t.length < 2 || seen.has(k)) continue; seen.add(k); chips.push(`<span class="ms-chip ${terms.has(k) || matched.has(k) ? 'hit' : ''}">${esc(t)}</span>`); if (chips.length >= 18) break; }
  ui.chips.innerHTML = chips.join('');
  const brandNames = (res.text ? res.text.brands : []).map((b) => { const nm = items.find((x) => x.b && norm(x.b) === b.name); return nm ? nm.b : b.name; });
  const specs = extractSpecs(ocr.lines.map((l) => l.text).join(' | '), brandNames);
  ui.specs.innerHTML = specs.map((p) => `<div class="ms-spec"><small>${esc(p.k)}</small><b>${esc(p.v)}</b></div>`).join('');
  ui.reads.hidden = !chips.length && !specs.length;
}

/* ---------- lista de resultados ---------- */
const LEVELS = [[0.74, 'Coincidencia muy probable'], [0.54, 'Coincidencia probable'], [0.38, 'Posible coincidencia'], [0, 'Los más parecidos']];
const levelOf = (s) => LEVELS.find((l) => s >= l[0]);
function variantsOf(best, list) {
  const t = eng.tindex.tok[best.k], it = best.item;
  const jac = (k) => { const o = eng.tindex.tok[k]; let n = 0; t.forEach((x) => { if (o.has(x)) n++; }); return n / (t.size + o.size - n || 1); };
  return list.filter((r) => r.k !== best.k && r.item.sc === it.sc && r.item.c === it.c && (r.item.f === it.f || (r.item.b === it.b && jac(r.k) >= 0.34))).sort((a, b) => jac(b.k) - jac(a.k)).slice(0, 14);
}
function card(r, i, opts = {}) {
  const it = r.item, p = pct(r), cls = p >= 70 ? 'hi' : p >= 45 ? 'mid' : 'lo';
  return `<article class="ms-card" style="animation-delay:${Math.min(i, 12) * 28}ms"><a class="ms-go" href="${prodUrl(it.id)}" aria-label="Ver ${esc(it.n)}"></a>
    <div class="pic">${it.f ? `<img src="${picSrc(it.f)}" alt="" width="300" height="300" loading="lazy" decoding="async">` : ''}${opts.nopct ? '' : `<span class="pct ${cls}">${p}%</span>`}</div>
    <div class="bd"><span class="br">${esc(it.b || '')}</span><h5>${esc(it.n)}</h5>
    <div class="ft"><span class="pr">${money(it.p)}</span><button class="ad" type="button" data-add="${esc(it.id)}" aria-label="Agregar ${esc(it.n)} al carrito">${ic('plus')}</button></div></div></article>`;
}
function render(res, final) {
  lastRes = res; const list = res.list, best = list[0], lv = levelOf(best.score), sure = best.score >= LEVELS[2][0];
  const txtHit = res.text && res.text.matched.length ? [...new Set(res.text.matched.filter((m) => eng.tindex.tok[best.k].has(m.term)).map((m) => m.term))] : [];
  const why = [];
  if (best.visN > 0.55) why.push(`<span>${ic('eye')}Se parece en la imagen</span>`);
  if (best.brand) why.push(`<span>${ic('tag')}Marca ${esc(best.item.b)}</span>`);
  if (txtHit.length) why.push(`<span>${ic('text')}Leí ${txtHit.slice(0, 4).map((t) => '«' + esc(t.toUpperCase()) + '»').join(' ')}</span>`);
  const vars = sure ? variantsOf(best, list) : [];
  const types = res.types || [], top = types[0], tOf = res.tOf, sureT = !!top && top.p >= 0.5;
  if (tyFilter === -2) tyFilter = sureT ? top.i : -1;
  const brandSet = best.item.b ? list.filter((r) => r.item.b === best.item.b && r.k !== best.k) : [];
  const anyText = list.some((r) => r.txt > 0.28);
  const tychips = types.filter((t, j) => j < 6 && (t.p >= 0.04 || j < 3));
  const filters = [['todos', 'Todos'], ...(brandSet.length ? [['marca', 'Misma marca']] : []), ...(anyText ? [['texto', 'Coincide con el texto']] : [])];
  const apply = (rows) => rows.filter((r) => (tyFilter < 0 || !tOf || tOf[r.k] === tyFilter) && (filt !== 'marca' || r.item.b === best.item.b) && (filt !== 'texto' || r.txt > 0.28));
  const vk = new Set(vars.map((v) => v.k)); const rest = apply(list.slice(1)).filter((r) => !vk.has(r.k) || filt !== 'todos');
  const pool = rest.slice(0, shown), more = rest.length > shown;
  ui.rt.firstChild.nodeValue = sure ? 'Esto es lo que encontré' : 'Esto es lo más parecido';
  ui.rt.querySelector('small').textContent = final ? (txtHit.length ? 'Combiné la imagen con el texto que leí' : 'Comparé la imagen con todo el catálogo') : 'Leyendo el texto para afinar…';
  const meter = pct(best);
  const chipOf = (k, t, on, extra = '') => `<button class="ms-chip" type="button" ${k} aria-pressed="${on}">${t}${extra}</button>`;
  const fchips = [chipOf('data-filt="todos"', 'Todos', filt === 'todos' && tyFilter < 0),
    ...tychips.map((t) => chipOf(`data-ty="${t.i}"`, esc(t.es), tyFilter === t.i, ` <small>${t.n}</small>`)),
    ...filters.slice(1).map(([k, t]) => chipOf(`data-filt="${k}"`, t, filt === k))].join('');
  const curT = tyFilter >= 0 && types.find((t) => t.i === tyFilter);
  const identHTML = types.length ? `<section class="ms-ident${sureT ? ' sure' : ''}" aria-label="Tipo de producto"><span class="k">${ic('spark')}${sureT ? 'Identificado como' : 'Parece ser uno de estos tipos'}</span>
      ${sureT ? `<h3>${esc(top.es)}</h3><div class="conf"><div><i style="width:${Math.round(top.p * 100)}%"></i></div><em>${Math.round(top.p * 100)}% de seguridad</em></div>` : ''}
      <div class="alts">${sureT && types.length > 1 ? '<small>¿O es…?</small>' : ''}${(sureT ? types.slice(1, 4) : types.slice(0, 4)).filter((t) => t.p >= 0.03).map((t) => `<button class="ms-chip" type="button" data-ty="${t.i}">${esc(t.es)} <small>${Math.round(t.p * 100)}%</small></button>`).join('')}</div></section>` : '';
  ui.list.innerHTML = `
    ${identHTML}
    <div class="ms-sum"><div class="ico">${ic('spark')}</div><div><h3>${sure ? 'Creo que es este producto' : 'No estoy seguro, mira estos'}</h3>
      <p>${esc(lv[1])}${final ? '' : ' · afinando con el texto…'}</p></div></div>
    ${best.score < LEVELS[2][0] ? `<div class="ms-empty" style="margin:0 0 18px;text-align:left;padding:18px 20px"><h3 style="font-size:16.5px;margin:0 0 6px">Para acertar mejor</h3><ul style="margin:0;max-width:none"><li>Acércate para que el producto llene el recuadro.</li><li>Busca buena luz y un fondo liso.</li><li>Si tiene caja o etiqueta, enfoca el texto en el modo «Caja o etiqueta».</li></ul></div>` : ''}
    <article class="ms-best"><span class="ms-tag">${sure ? 'Mejor coincidencia' : 'El más parecido'}</span>
      <div class="pic">${best.item.f ? `<img src="${picSrc(best.item.f)}" alt="${esc(best.item.n)}" width="300" height="300">` : ''}</div>
      <div class="nfo"><span class="br">${esc(best.item.b || '')}</span><h4>${esc(best.item.n)}</h4><span class="ref">Ref. ${esc(best.item.id)} · ${esc(best.item.sc)}</span>
        <div class="ms-meter"><span>Parecido<em>${meter}%</em></span><div><i style="width:${meter}%"></i></div></div>
        ${why.length ? `<div class="ms-why">${why.join('')}</div>` : ''}
        <div class="ms-buy"><span class="ms-price">${money(best.item.p)}<small>por ${esc(unitOf(best.item.u))}</small></span><span class="grow"></span>
          <a class="ms-btn ghost sm" href="${prodUrl(best.item.id)}" style="color:#1f2b4d!important;background:#fff;box-shadow:inset 0 0 0 1.5px #d3d9e4">Ver producto</a>
          <button class="ms-btn" type="button" data-add="${esc(best.item.id)}">${ic('plus')}Agregar</button></div></div></article>
    ${vars.length ? `<section class="ms-sec"><h3>Otras medidas, colores y versiones <em>${vars.length}</em></h3><div class="ms-vars">${vars.map((v, i) => card(v, i, { nopct: true })).join('')}</div></section>` : ''}
    <section class="ms-sec res"><h3>${curT ? esc(curT.pl) : 'Productos parecidos'} <em>${rest.length}</em></h3>
      <div class="ms-filters" role="group" aria-label="Filtrar resultados">${fchips}</div>
      ${pool.length ? `<div class="ms-grid">${pool.map((r, i) => card(r, i)).join('')}</div>` : `<p style="color:#5d667d;font-size:14px">No hay más productos con ese filtro.</p>`}
      ${more ? `<div style="text-align:center;margin-top:18px"><button class="ms-btn" type="button" data-a="more">Ver más productos parecidos</button></div>` : ''}
    </section>`;
}

/* ---------- recuadro editable ---------- */
function setupSelection() {
  let drag = null;
  const rectOf = () => ui.stage.getBoundingClientRect();
  ui.selEl.addEventListener('pointerdown', (e) => {
    if (!sel || view !== 'res') return; e.preventDefault();
    const h = e.target.closest('i'), r = rectOf();
    drag = { kind: h ? h.className : 'move', x: e.clientX, y: e.clientY, s: { ...sel }, r }; ui.selEl.setPointerCapture(e.pointerId); ui.selEl.style.transition = 'none';
  });
  ui.selEl.addEventListener('pointermove', (e) => {
    if (!drag) return; const dx = (e.clientX - drag.x) / drag.r.width, dy = (e.clientY - drag.y) / drag.r.height, s = drag.s, min = 0.1; let { x, y, w, h } = s;
    if (drag.kind === 'move') { x = clamp(s.x + dx, 0, 1 - w); y = clamp(s.y + dy, 0, 1 - h); }
    else { let x0 = s.x, y0 = s.y, x1 = s.x + s.w, y1 = s.y + s.h;
      if (drag.kind.includes('w')) x0 = clamp(s.x + dx, 0, x1 - min); if (drag.kind.includes('e')) x1 = clamp(s.x + s.w + dx, x0 + min, 1);
      if (drag.kind.includes('n')) y0 = clamp(s.y + dy, 0, y1 - min); if (drag.kind.includes('s')) y1 = clamp(s.y + s.h + dy, y0 + min, 1);
      x = x0; y = y0; w = x1 - x0; h = y1 - y0; }
    sel = { x, y, w, h }; placeSel();
  });
  const end = (e) => { if (!drag) return; drag = null; try { ui.selEl.releasePointerCapture(e.pointerId); } catch (x) { /* nada */ } clearTimeout(timer); timer = setTimeout(() => { if (view === 'res') analyze(); }, 420); };
  ui.selEl.addEventListener('pointerup', end); ui.selEl.addEventListener('pointercancel', end);
}

/* ---------- eventos ---------- */
function onClick(e) {
  const t = e.target; let b;
  if ((b = t.closest('[data-add]'))) { const it = items.find((x) => x.id === b.dataset.add); if (it) toast('Agregado al carrito: ' + (it.n.length > 40 ? it.n.slice(0, 38) + '…' : it.n)); return; }
  if ((b = t.closest('[data-mode]'))) { setMode(b.dataset.mode); return; }
  if ((b = t.closest('[data-filt]'))) { filt = b.dataset.filt; if (filt === 'todos') tyFilter = -1; shown = 24; if (lastRes) render(lastRes, true); return; }
  if ((b = t.closest('[data-ty]'))) { const i = +b.dataset.ty; tyFilter = tyFilter === i && !b.closest('.ms-ident') ? -1 : i; shown = 24; if (lastRes) { render(lastRes, true); const sec = ui.list.querySelector('.ms-sec.res'); if (sec && b.closest('.ms-ident')) sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); } return; }
  if (!(b = t.closest('[data-a]'))) return;
  switch (b.dataset.a) {
    case 'close': close(); break;
    case 'shoot': shoot(); break;
    case 'gallery': ui.file.click(); break;
    case 'phonecam': ui.filecam.click(); break;
    case 'retrycam': startCamera(); break;
    case 'torch': toggleTorch(); break;
    case 'auto': autoOn = !autoOn; autoCount = 0; autoKey = null; try { localStorage.setItem('M&A-escaner-auto', autoOn ? '1' : '0'); } catch (x) { /* nada */ } b.setAttribute('aria-pressed', String(autoOn)); b.setAttribute('aria-label', 'Escaneo automático: ' + (autoOn ? 'activado' : 'desactivado')); ui.reticle.classList.remove('autoing'); toast(autoOn ? 'Escaneo automático activado: tomo la foto cuando reconozca el producto' : 'Escaneo automático desactivado'); break;
    case 'flip': facing = facing === 'environment' ? 'user' : 'environment'; startCamera(); break;
    case 'back': case 'again': runId++; clearTimeout(timer); setView('cam'); startCamera(); break;
    case 'full': sel = { x: 0.02, y: 0.02, w: 0.96, h: 0.96 }; placeSel(); clearTimeout(timer); timer = setTimeout(analyze, 120); break;
    case 'more': shown += 24; if (lastRes) render(lastRes, true); break;
  }
}
function onKey(e) {
  if (!opened) return;
  if (e.key === 'Escape') { e.preventDefault(); if (view === 'res' && !e.shiftKey) { runId++; setView('cam'); startCamera(); } else close(); return; }
  if ((e.key === ' ' || e.key === 'Enter') && view === 'cam' && !e.target.closest('button,a,input')) { e.preventDefault(); shoot(); return; }
  if (e.key === 'Tab') { const f = [...root.querySelectorAll('button:not([hidden]),a[href],input:not([type=file])')].filter((x) => x.offsetParent !== null && !x.closest('[hidden]') && !x.closest('.ms-view:not(:is([data-screen=cam] .ms-cam, [data-screen=res] .ms-res))')); if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
}
function onPaste(e) { if (!opened) return; const f = [...(e.clipboardData ? e.clipboardData.files : [])].find((x) => x.type.startsWith('image/')); if (f) { e.preventDefault(); loadFile(f); } }
function onVis() { if (!opened) return; if (document.hidden) { clearTimeout(liveTimer); } else if (view === 'cam' && stream) scheduleLive(400); }
function onPop() { if (opened) close(true); }

/* ---------- abrir y cerrar ---------- */
export async function open(opts = {}) {
  if (opened) return;
  items = window.CATALOGO || []; trigger = opts.trigger || document.activeElement; lastFocus = trigger;
  if (!document.getElementById('ms-css')) { const l = document.createElement('link'); l.id = 'ms-css'; l.rel = 'stylesheet'; l.href = BASE + 'scan.css' + (V ? '?v=' + V : ''); document.head.appendChild(l); await new Promise((ok) => { l.onload = ok; l.onerror = ok; setTimeout(ok, 1500); }); }
  if (!root) build();
  opened = true; document.documentElement.style.overflow = 'hidden'; root.classList.add('open');
  history.pushState({ ms: 1 }, ''); addEventListener('popstate', onPop); document.addEventListener('keydown', onKey, true); document.addEventListener('paste', onPaste); document.addEventListener('visibilitychange', onVis);
  setView('cam'); setMode(mode); requestAnimationFrame(() => { setMode(mode); layoutCam(); }); addEventListener('resize', layoutCam); addEventListener('orientationchange', layoutCam);
  loadEngine().catch(() => {});
  if (opts.file) loadFile(opts.file); else startCamera();
  setTimeout(() => { const s = root.querySelector('.ms-shutter'); if (s && s.offsetParent) s.focus({ preventScroll: true }); }, 60);
}
export function close(fromPop) {
  if (!opened) return; opened = false; runId++; clearTimeout(timer); stopCamera(); root.classList.remove('open');
  document.documentElement.style.overflow = ''; removeEventListener('popstate', onPop); removeEventListener('resize', layoutCam); removeEventListener('orientationchange', layoutCam); document.removeEventListener('keydown', onKey, true); document.removeEventListener('paste', onPaste); document.removeEventListener('visibilitychange', onVis);
  if (!fromPop && history.state && history.state.ms) history.back();
  if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* nada */ }
}
// Atajo para pruebas y para la página: pasar un archivo directamente.
export const scanFile = (file, opts = {}) => (opened ? loadFile(file) : open({ ...opts, file }));
export const setScanMode = (m) => setMode(m);
export const state = () => ({ opened, view, mode, eng: !!eng, sel, last: lastRes && lastRes.list.slice(0, 5).map((r) => ({ id: r.item.id, n: r.item.n, s: +r.score.toFixed(3), vis: r.vis && +r.vis.toFixed(3), nm: r.nm && +r.nm.toFixed(3), txt: +r.txt.toFixed(3), sp: +(r.sp || 0).toFixed(3) })), words: ocrWords.map((w) => w.text) });
export const debug = { get eng() { return eng; }, get src() { return src; }, analyzeFrom: (c, rect) => showResult(c, rect || { x: 0.06, y: 0.06, w: 0.88, h: 0.88 }, 'file') };
