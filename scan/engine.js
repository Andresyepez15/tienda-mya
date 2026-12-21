// Motor del escáner: huella visual (DINOv2 en un hilo aparte), lectura de texto (Tesseract) y coincidencia con el catálogo.
const BASE = new URL('./', import.meta.url).href;
const Q = new URL(import.meta.url).search;
const { TextIndex } = await import('./textmatch.js' + Q);
export const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const S = 256;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const loadScript = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('No se pudo cargar ' + src)); document.head.appendChild(s); });

/* ---------- utilidades de imagen ---------- */
export function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
// Recorte cuadrado (S×S) centrado en `rect` (px de la fuente). `pad` amplía el recuadro; lo que queda fuera de la imagen se rellena de blanco.
export function squareView(src, rect, pad = 1.06, size = S) {
  const side = Math.max(rect.w, rect.h) * pad, cx = rect.x + rect.w / 2, cy = rect.y + rect.h / 2;
  const c = mkCanvas(size, size), g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff'; g.fillRect(0, 0, size, size); g.imageSmoothingQuality = 'high';
  const sx = cx - side / 2, sy = cy - side / 2, k = size / side;
  g.drawImage(src, sx, sy, side, side, 0, 0, size, size);
  // si el recuadro se sale de la imagen, el área vacía queda blanca (drawImage la deja transparente)
  const d = g.getImageData(0, 0, size, size), p = d.data;
  for (let i = 0; i < p.length; i += 4) if (p[i + 3] < 255) { const a = p[i + 3] / 255; p[i] = p[i] * a + 255 * (1 - a); p[i + 1] = p[i + 1] * a + 255 * (1 - a); p[i + 2] = p[i + 2] * a + 255 * (1 - a); p[i + 3] = 255; }
  return d.data;
}
// Detecta el recuadro del objeto: píxeles distintos del fondo (mediana del borde).
export function autoBox(src) {
  const W = 72, H = Math.max(24, Math.round(72 * src.height / src.width)), c = mkCanvas(W, H), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(src, 0, 0, W, H); const p = g.getImageData(0, 0, W, H).data;
  const b = []; for (let x = 0; x < W; x++) { b.push(0 * 0 + (0 * W + x) * 4, ((H - 1) * W + x) * 4); } for (let y = 0; y < H; y++) { b.push((y * W) * 4, (y * W + W - 1) * 4); }
  const med = (k) => { const a = b.map((i) => p[i + k]).sort((m, n) => m - n); return a[a.length >> 1]; };
  const bg = [med(0), med(1), med(2)];
  const col = new Float32Array(W), row = new Float32Array(H); let tot = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; const d = Math.abs(p[i] - bg[0]) + Math.abs(p[i + 1] - bg[1]) + Math.abs(p[i + 2] - bg[2]); if (d > 70) { col[x]++; row[y]++; tot++; } }
  const cover = tot / (W * H);
  if (cover < 0.015 || cover > 0.8) return null;
  const pct = (arr, lo, hi) => { let s = 0, a = 0, z = arr.length - 1; const T = arr.reduce((m, n) => m + n, 0); for (let i = 0; i < arr.length; i++) { s += arr[i]; if (s >= T * lo) { a = i; break; } } s = 0; for (let i = 0; i < arr.length; i++) { s += arr[i]; if (s >= T * hi) { z = i; break; } } return [a, z]; };
  let [x0, x1] = pct(col, 0.015, 0.985), [y0, y1] = pct(row, 0.015, 0.985);
  const mx = (x1 - x0) * 0.07, my = (y1 - y0) * 0.07;
  x0 = Math.max(0, x0 - mx); x1 = Math.min(W - 1, x1 + mx + 1); y0 = Math.max(0, y0 - my); y1 = Math.min(H - 1, y1 + my + 1);
  const r = { x: x0 / W, y: y0 / H, w: (x1 - x0) / W, h: (y1 - y0) / H };
  if (r.w * r.h < 0.06) return null;
  return r;
}
function ocrPrep(src, rect, maxSide = 1600, invert = false) {
  const sw = rect ? rect.w : src.width, sh = rect ? rect.h : src.height, sx = rect ? rect.x : 0, sy = rect ? rect.y : 0;
  const k = Math.min(1, maxSide / Math.max(sw, sh)) * (Math.max(sw, sh) < 700 ? Math.min(2, 700 / Math.max(sw, sh)) : 1);
  const c = mkCanvas(sw * k, sh * k), g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high'; g.drawImage(src, sx, sy, sw, sh, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data, n = c.width * c.height, hist = new Uint32Array(256);
  for (let i = 0; i < n; i++) { const l = (p[i * 4] * 77 + p[i * 4 + 1] * 150 + p[i * 4 + 2] * 29) >> 8; p[i * 4] = l; hist[l]++; }
  let lo = 0, hi = 255, s = 0; for (let i = 0; i < 256; i++) { s += hist[i]; if (s > n * 0.01) { lo = i; break; } } s = 0; for (let i = 255; i >= 0; i--) { s += hist[i]; if (s > n * 0.01) { hi = i; break; } }
  const sc = 255 / Math.max(40, hi - lo);
  for (let i = 0; i < n; i++) { let v = (p[i * 4] - lo) * sc; v = v < 0 ? 0 : v > 255 ? 255 : v; if (invert) v = 255 - v; p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = v; p[i * 4 + 3] = 255; }
  g.putImageData(d, 0, 0); return { canvas: c, k };
}

/* ---------- motor ---------- */
export async function createEngine({ catalog, onStatus = () => {} }) {
  const items = catalog;
  onStatus('Cargando el catálogo visual…');
  const meta = await fetch(BASE + 'data/emb.json' + Q).then((r) => r.json());
  const bin = new Int8Array(await fetch(BASE + 'data/emb.bin' + Q).then((r) => r.arrayBuffer()));
  // tipos de producto: clasificador entrenado con las fotos del catálogo (sin depender de la marca)
  let TJ = null, PRB = null;
  try {
    TJ = await fetch(BASE + 'data/types.json' + Q).then((r) => r.json());
    const pb = new Float32Array(await fetch(BASE + 'data/probe.bin' + Q).then((r) => r.arrayBuffer())), K = TJ.types.length, D = TJ.D;
    PRB = { K, D, W: pb.subarray(0, K * D), b: pb.subarray(K * D, K * D + K), proto: pb.subarray(K * D + K, K * D + K + K * 512) };
  } catch (e) { TJ = null; PRB = null; }
  const dim = meta.dim, nKeys = meta.keys.length, SUBK = meta.subScale || 60, VLO = meta.vLo ?? 0.52, VRG = meta.vRange ?? 0.40;
  const nIds = meta.ids.length, nSubs = meta.subs.length;
  const PH = bin.subarray(0, nKeys * dim), NM = bin.subarray(nKeys * dim, (nKeys + nIds) * dim), SC = bin.subarray((nKeys + nIds) * dim, (nKeys + nIds + nSubs) * dim);
  const keyRow = new Map(meta.keys.map((k, i) => [k, i])), idRow = new Map(meta.ids.map((k, i) => [k, i])), subRow = new Map(meta.subs.map((k, i) => [k, i]));
  const photoOf = items.map((it) => (it.f && keyRow.has(it.f) ? keyRow.get(it.f) : -1));
  const nameOf = items.map((it) => (idRow.has(it.id) ? idRow.get(it.id) : -1));
  const tOf = new Int16Array(items.length).fill(-1);
  if (TJ) { const ix = new Map(items.map((it, i) => [it.id, i])); for (const [id, t] of Object.entries(TJ.map)) if (ix.has(id)) tOf[ix.get(id)] = t; }
  const tCount = TJ ? new Int32Array(TJ.types.length) : null; if (TJ) for (let i = 0; i < tOf.length; i++) if (tOf[i] >= 0) tCount[tOf[i]]++;
  const subOf = items.map((it) => (subRow.has(it.c + ' > ' + it.sc) ? subRow.get(it.c + ' > ' + it.sc) : -1));
  // estadísticas del espacio texto-imagen (para normalizar)
  const worker = new Worker(BASE + 'embed-worker.js' + Q, { type: 'module' });
  const pending = new Map(); let wid = 0;
  const ready = new Promise((ok, no) => {
    worker.onmessage = (e) => {
      const m = e.data;
      if (m.type === 'progress') onStatus('Descargando el reconocimiento… ' + Math.round(m.p * 100) + '%');
      else if (m.type === 'ready') ok(m);
      else if (m.type === 'emb') { const p = pending.get(m.id); if (p) { pending.delete(m.id); p.ok(m); } }
      else if (m.type === 'error') { if (m.id != null && pending.has(m.id)) { pending.get(m.id).no(new Error(m.error)); pending.delete(m.id); } else no(new Error(m.error)); }
    };
    worker.onerror = (e) => no(new Error(e.message || 'No se pudo iniciar el modelo'));
  });
  worker.postMessage({ type: 'init' });
  onStatus('Preparando el reconocimiento…');
  let fichaText = {};
  try {
    if (!window.FICHAS) await loadScript('fichas.js?v=' + (window.__V || Date.now()));
    for (const [id, f] of Object.entries(window.FICHAS || {})) {
      const parts = []; for (const g of f.g || []) for (const [k, v] of g[1] || []) if (/modelo|referencia|c[oó]digo|serie|tipo/i.test(k)) parts.push(v);
      if (parts.length) fichaText[id] = parts.join(' ');
    }
  } catch (e) { /* las fichas son opcionales */ }
  const tindex = new TextIndex(items, fichaText);
  await ready;

  const embedViews = (canvases) => new Promise((ok, no) => {
    const id = ++wid; pending.set(id, { ok: (m) => ok(m.views), no });
    const views = canvases.map((c) => (c instanceof Uint8ClampedArray ? c : c.getContext('2d').getImageData(0, 0, S, S).data));
    worker.postMessage({ type: 'embed', id, views }, views.map((v) => v.buffer).filter((b, i, a) => a.indexOf(b) === i));
  });

  const dotRows = (M, rows, q) => { // M Int8 (rows x dim) · q Float32 -> Float32Array rows
    const out = new Float32Array(rows);
    for (let r = 0; r < rows; r++) { let s = 0; const o = r * dim; for (let d = 0; d < dim; d++) s += M[o + d] * q[d]; out[r] = s / 127; }
    return out;
  };
  const visualAll = (qViews) => {
    const ph = qViews.map((q) => dotRows(PH, nKeys, q)), nm = qViews.map((q) => dotRows(NM, nIds, q)), sb = qViews.map((q) => dotRows(SC, nSubs, q));
    const vis = new Float32Array(items.length), nmS = new Float32Array(items.length), subP = new Float32Array(nSubs);
    // clasificación por texto (cero ejemplos): probabilidad de cada subcategoría (softmax con la escala de CLIP)
    { let mx = -9; const z = new Float32Array(nSubs); for (let s = 0; s < nSubs; s++) { let v = -9; for (const a of sb) if (a[s] > v) v = a[s]; z[s] = v; if (v > mx) mx = v; }
      let sum = 0; for (let s = 0; s < nSubs; s++) { subP[s] = Math.exp((z[s] - mx) * SUBK); sum += subP[s]; } for (let s = 0; s < nSubs; s++) subP[s] /= sum; }
    for (let k = 0; k < items.length; k++) {
      if (photoOf[k] >= 0) { let mx = -1, sum = 0; for (const a of ph) { const v = a[photoOf[k]]; if (v > mx) mx = v; sum += v; } vis[k] = 0.65 * mx + 0.35 * sum / ph.length; } else vis[k] = NaN;
      if (nameOf[k] >= 0) { let mx = -1, sum = 0; for (const a of nm) { const v = a[nameOf[k]]; if (v > mx) mx = v; sum += v; } nmS[k] = 0.6 * mx + 0.4 * sum / nm.length; } else nmS[k] = NaN;
    }
    return { vis, nm: nmS, subP };
  };

  // probabilidad de cada tipo para una o varias vistas (media de los logits)
  function typeLogits(views) {
    const { K, D, W, b, proto } = PRB, lg = new Float32Array(K), sc = TJ.scale, zs = TJ.zs;
    for (const v of views) {
      const x = new Float32Array(D); x.set(v.length > D ? v.subarray(0, D) : v);
      for (let k = 0; k < K; k++) {
        let a = b[k], z = 0; const w = k * D, pz = k * 512;
        for (let j = 0; j < D; j++) a += W[w + j] * x[j];
        if (zs) for (let j = 0; j < 512; j++) z += proto[pz + j] * x[j];
        lg[k] += (a * sc + z * zs) / views.length;
      }
    }
    return lg;
  }
  const softmax = (lg) => { let m = -1e9; for (const x of lg) if (x > m) m = x; const p = new Float32Array(lg.length); let z = 0; for (let i = 0; i < lg.length; i++) { p[i] = Math.exp(lg[i] - m); z += p[i]; } for (let i = 0; i < p.length; i++) p[i] /= z; return p; };

  /* --- OCR --- */
  let ocrP = null;
  const getOCR = (onProg) => ocrP || (ocrP = (async () => {
    await loadScript(BASE + 'vendor/tesseract/tesseract.min.js');
    const w = await window.Tesseract.createWorker('eng', 1, {
      workerPath: BASE + 'vendor/tesseract/worker.min.js', corePath: BASE + 'vendor/tesseract/', langPath: BASE + 'vendor/tesseract/lang/', gzip: true, workerBlobURL: false,
      logger: (m) => { if (m.status === 'recognizing text' && onProg.cur) onProg.cur(m.progress); },
    });
    await w.setParameters({ tessedit_pageseg_mode: '11', preserve_interword_spaces: '1', user_defined_dpi: '200' });
    return w;
  })());
  const ocrProg = { cur: null };
  async function readText(src, rect, onProgress) {
    ocrProg.cur = onProgress || null;
    const w = await getOCR(ocrProg);
    const runPass = async (invert) => {
      const { canvas, k } = ocrPrep(src, rect, 1600, invert);
      const { data } = await w.recognize(canvas, {}, { blocks: true });
      const lines = [], words = [];
      for (const b of data.blocks || []) for (const p of b.paragraphs || []) for (const l of p.lines || []) {
        const ws = (l.words || []).filter((x) => x.text && x.text.trim());
        const good = ws.filter((x) => x.confidence >= 45);
        for (const x of ws) {
          const t = x.text.trim(); if (!/[A-Za-z0-9]/.test(t)) continue;
          words.push({ text: t, conf: x.confidence / 100, box: { x: (rect ? rect.x : 0) + x.bbox.x0 / k, y: (rect ? rect.y : 0) + x.bbox.y0 / k, w: (x.bbox.x1 - x.bbox.x0) / k, h: (x.bbox.y1 - x.bbox.y0) / k } });
        }
        if (good.length) lines.push({ text: good.map((x) => x.text).join(' '), conf: good.reduce((s, x) => s + x.confidence, 0) / good.length / 100 });
      }
      return { lines, words };
    };
    let r = await runPass(false);
    if (r.words.filter((x) => x.conf > 0.6).length < 4) { const r2 = await runPass(true); if (r2.words.filter((x) => x.conf > 0.6).length > r.words.filter((x) => x.conf > 0.6).length) r = r2; }
    ocrProg.cur = null; return r;
  }

  /* --- combinación de señales --- */
  // vis: coseno imagen-imagen (≈0.45 sin relación … 0.95 mismo producto); nm: coseno imagen-nombre (≈0.10 … 0.30)
  function rank({ views, lines, mode = 'producto', brandHint }) {
    const hasV = views && views.length, hasT = lines && lines.length;
    const V = hasV ? visualAll(views) : null;
    const T = hasT ? tindex.match(lines) : null;
        const out = [];
    const brandSet = new Set((T ? T.brands : []).map((b) => b.name));
    // tipo de producto: la imagen propone, el texto leído refuerza
    let tp = null, types = [], pmax = 1;
    if (PRB) {
      const lg = hasV ? typeLogits(views) : new Float32Array(PRB.K);
      if (T) { const tt = new Float32Array(PRB.K); for (let k = 0; k < items.length; k++) { const t = tOf[k]; if (t >= 0 && T.scores[k] > tt[t]) tt[t] = T.scores[k]; } for (let t = 0; t < PRB.K; t++) lg[t] += (TJ.txtBeta || 14) * Math.max(0, tt[t] - 0.25) / 0.75; }
      tp = softmax(lg);
      types = Array.from(tp, (p, i) => ({ i, k: TJ.types[i].k, es: TJ.types[i].es, pl: TJ.types[i].pl, p, n: tCount[i] })).filter((t) => t.n > 0).sort((a, b) => b.p - a.p).slice(0, 8);
      pmax = types.length ? types[0].p : 1;
    }
    for (let k = 0; k < items.length; k++) {
      const it = items[k];
      const vis = V && !Number.isNaN(V.vis[k]) ? V.vis[k] : null, nm = V && !Number.isNaN(V.nm[k]) ? V.nm[k] : null;
      const visN = vis == null ? 0 : clamp01((vis - VLO) / VRG), nmN = nm == null ? 0 : clamp01((nm - 0.12) / 0.15);
      const txt = T ? T.scores[k] : 0;
      const sp = V && subOf[k] >= 0 ? V.subP[subOf[k]] : 0;
      const visSig = hasV ? clamp01((nIds ? 0.84 * visN + 0.16 * nmN : visN) * (mode === 'texto' ? 0.7 : 1) + 0.05 * sp) : 0;
      const txtSig = hasT ? clamp01(txt * (mode === 'texto' ? 1.5 : 1.3)) : 0;
      let s = 1 - (1 - visSig) * (1 - txtSig);
      const bm = it.b && brandSet.has(norm(it.b));
      if (bm) s += 0.07 * (1 - s);
      if (tp) { const t = tOf[k], rel = t >= 0 ? tp[t] / pmax : 0.3; s *= 0.62 + 0.38 * rel; if (t >= 0) s += 0.16 * tp[t] * (1 - s); }
      out.push({ k, item: it, score: s, vis, visN, nm, nmN, txt, sp, brand: bm });
    }
    out.sort((a, b) => b.score - a.score);
    let topSub = -1, pm = 0; if (V) for (let s = 0; s < nSubs; s++) if (V.subP[s] > pm) { pm = V.subP[s]; topSub = s; }
    return { list: out, text: T, topSub: topSub >= 0 ? { key: meta.subs[topSub], p: pm } : null, types, tOf, tp };
  }
  return { items, embedViews, rank, readText, tindex, ready, dim, worker, tOf, tCount, typeInfo: TJ ? TJ.types : null };
}
