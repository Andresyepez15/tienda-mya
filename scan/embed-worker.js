// Hilo de inferencia: calcula la huella visual de una imagen con DINOv2-pequeño (Meta, licencia Apache-2.0):
// 384 números del resumen global + 384 del promedio de las partes (768 en total, cada bloque normalizado)
// usando onnxruntime-web. El modelo vive en este mismo sitio: la foto nunca sale del dispositivo.
import { env, InferenceSession, Tensor } from './vendor/ort.wasm.bundle.min.mjs';
const BASE = new URL('./', import.meta.url).href;
env.wasm.wasmPaths = { mjs: BASE + 'vendor/ort-wasm-simd-threaded.mjs', wasm: BASE + 'vendor/ort-wasm-simd-threaded.wasm' };
env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, self.navigator.hardwareConcurrency || 2) : 1;
let session = null;
const S = 224, MEAN = [0.485, 0.456, 0.406], STD = [0.229, 0.224, 0.225];
async function fetchWithProgress(url, onProgress) {
  const r = await fetch(url); if (!r.ok) throw new Error('No se pudo descargar el modelo (' + r.status + ')');
  // content-length es el tamaño comprimido si el servidor usa gzip, y los datos llegan ya descomprimidos: se junta por trozos
  const total = +r.headers.get('content-length') || 0, gz = !!r.headers.get('content-encoding');
  if (!r.body || !total) return new Uint8Array(await r.arrayBuffer());
  const rd = r.body.getReader(), parts = []; let got = 0; const est = gz ? total * 1.28 : total;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onProgress(Math.min(0.99, got / est)); }
  const buf = new Uint8Array(got); let o = 0; for (const p of parts) { buf.set(p, o); o += p.length; }
  onProgress(1); return buf;
}
async function load(m) {
  const bytes = await fetchWithProgress(BASE + 'models/dinov2_small/onnx/model_int8.onnx' + (m.q || ''), (p) => self.postMessage({ type: 'progress', p }));
  session = await InferenceSession.create(bytes, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
}
let cIn = null, cOut = null, gIn = null, gOut = null;
function to224(rgba) { // la imagen llega de 256x256; el modelo la pide de 224x224
  const side = Math.round(Math.sqrt(rgba.length / 4));
  if (!cIn || cIn.width !== side) { cIn = new OffscreenCanvas(side, side); gIn = cIn.getContext('2d'); cOut = new OffscreenCanvas(S, S); gOut = cOut.getContext('2d', { willReadFrequently: true }); gOut.imageSmoothingQuality = 'high'; }
  if (side === S) return rgba;
  gIn.putImageData(new ImageData(new Uint8ClampedArray(rgba.buffer, rgba.byteOffset, rgba.length), side, side), 0, 0); gOut.drawImage(cIn, 0, 0, side, side, 0, 0, S, S);
  return gOut.getImageData(0, 0, S, S).data;
}
function unit(a) { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * a[i]; s = Math.sqrt(s) || 1; for (let i = 0; i < a.length; i++) a[i] /= s; return a; }
function embed(rgba0) {
  const rgba = to224(rgba0), n = S * S, f = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) f[c * n + i] = (rgba[i * 4 + c] / 255 - MEAN[c]) / STD[c];
  return session.run({ pixel_values: new Tensor('float32', f, [1, 3, S, S]) }).then((out) => {
    const h = out.last_hidden_state.data, T = out.last_hidden_state.dims[1], D = out.last_hidden_state.dims[2];
    const cls = unit(Float32Array.from(h.subarray(0, D))), mean = new Float32Array(D); // token de clase = resumen de toda la imagen; promedio = detalle de las partes
    for (let t = 1; t < T; t++) for (let d = 0; d < D; d++) mean[d] += h[t * D + d] / (T - 1);
    unit(mean); const v = new Float32Array(2 * D); v.set(cls, 0); v.set(mean, D); return v;
  });
}
self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.type === 'init') { const t = performance.now(); await load(m); self.postMessage({ type: 'ready', ms: Math.round(performance.now() - t) }); }
    else if (m.type === 'embed') {
      const t = performance.now(); const out = [];
      for (const px of m.views) out.push(await embed(px));
      self.postMessage({ type: 'emb', id: m.id, views: out, ms: Math.round(performance.now() - t) }, out.map((v) => v.buffer));
    }
  } catch (err) { self.postMessage({ type: 'error', id: m.id, error: String(err && err.message || err) }); }
};
