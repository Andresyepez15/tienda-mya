// Hilo de inferencia: calcula la huella visual (512 números) de una imagen con MobileCLIP-S0 usando onnxruntime-web.
// El modelo vive en este mismo sitio: la foto nunca se envía a ningún servidor.
import { env, InferenceSession, Tensor } from './vendor/ort.wasm.bundle.min.mjs';
const BASE = new URL('./', import.meta.url).href;
env.wasm.wasmPaths = { mjs: BASE + 'vendor/ort-wasm-simd-threaded.mjs', wasm: BASE + 'vendor/ort-wasm-simd-threaded.wasm' };
env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, self.navigator.hardwareConcurrency || 2) : 1;
let session = null;
const S = 256;
async function fetchWithProgress(url, onProgress) {
  const r = await fetch(url); if (!r.ok) throw new Error('No se pudo descargar el modelo (' + r.status + ')');
  const total = +r.headers.get('content-length') || 0;
  if (!r.body || !total) return new Uint8Array(await r.arrayBuffer());
  const rd = r.body.getReader(), buf = new Uint8Array(total); let got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; buf.set(value, got); got += value.length; onProgress(got / total); }
  return buf;
}
async function load() {
  const bytes = await fetchWithProgress(BASE + 'models/mobileclip_s0/onnx/vision_model_fp16.onnx', (p) => self.postMessage({ type: 'progress', p }));
  session = await InferenceSession.create(bytes, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
}
function embed(rgba) {
  // rgba: 256x256x4 -> tensor [1,3,256,256] con valores 0..1 (el modelo no normaliza más)
  const n = S * S, f = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) { f[i] = rgba[i * 4] / 255; f[n + i] = rgba[i * 4 + 1] / 255; f[2 * n + i] = rgba[i * 4 + 2] / 255; }
  return session.run({ pixel_values: new Tensor('float32', f, [1, 3, S, S]) }).then((out) => {
    const v = Float32Array.from(out.image_embeds.data); let s = 0; for (const x of v) s += x * x; s = Math.sqrt(s) || 1;
    for (let i = 0; i < v.length; i++) v[i] /= s; return v;
  });
}
self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.type === 'init') { const t = performance.now(); await load(); self.postMessage({ type: 'ready', ms: Math.round(performance.now() - t) }); }
    else if (m.type === 'embed') {
      const t = performance.now(); const out = [];
      for (const px of m.views) out.push(await embed(px));
      self.postMessage({ type: 'emb', id: m.id, views: out, ms: Math.round(performance.now() - t) }, out.map((v) => v.buffer));
    }
  } catch (err) { self.postMessage({ type: 'error', id: m.id, error: String(err && err.message || err) }); }
};
