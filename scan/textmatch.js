// Coincidencia de texto leído (OCR) contra el catálogo: tokens con peso IDF, tolerancia a errores de lectura y especificaciones (16 AWG, 3X12, 18W…).
export const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const STOP = new Set('de del la el los las para con sin por en y o a al un una und unidad unid mts mt metro metros x tipo marca nuevo original ref referencia color serie modelo'.split(' '));
const UNITS = new Set('w v a k kv kva va mm cm m mts amp awg mfd uf psi hp hz lm ah pcs'.split(' '));
export function tokenize(text) {
  const raw = norm(text).replace(/[°º]/g, ' ').replace(/(\d)\s*[x×]\s*(\d)/g, '$1x$2').replace(/(\d)[,](\d)/g, '$1.$2').split(/[^a-z0-9.]+/).map((t) => t.replace(/^\.+|\.+$/g, '')).filter(Boolean);
  const out = [];
  for (let i = 0; i < raw.length; i++) {
    const t = raw[i];
    if (/^\d+$/.test(t) && UNITS.has(raw[i + 1] || '')) { out.push(t + raw[i + 1]); out.push(t); i++; continue; }
    const m = t.match(/^(\d+(?:\.\d+)?)([a-z]+)$/);
    if (m && UNITS.has(m[2])) { out.push(t); out.push(m[1]); continue; }
    if (/^\d+x\d+(x\d+)?$/.test(t)) { out.push(t); continue; }
    out.push(t);
  }
  return out.filter((t) => t.length > 1 || /\d/.test(t)).filter((t) => !STOP.has(t));
}
const lev = (a, b, max) => {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let min = i;
    for (let j = 1; j <= b.length; j++) { const v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); cur.push(v); if (v < min) min = v; }
    if (min > max) return max + 1; prev = cur;
  }
  return prev[b.length];
};
const COLORS = new Set('negro blanco rojo azul amarillo verde naranja gris marron cafe dorado plateado transparente cromo morado rosado beige crema'.split(' '));
const UNIT_RE = /^(d+(?:.d+)?)(w|v|a|amp|k|kv|kva|mm|awg|hp)$/;
const unitMap = (toks) => { const m = new Map(); for (const t of toks) { const x = UNIT_RE.exec(t); if (x) { const u = x[2] === 'amp' ? 'a' : x[2]; (m.get(u) || m.set(u, new Set()).get(u)).add(+x[1]); } } return m; };
export class TextIndex {
  constructor(items, extra = {}) {
    this.items = items; this.inv = new Map(); this.df = new Map(); this.tok = []; this.core = []; this.brands = new Map();
    items.forEach((it, k) => {
      const parts = [it.n, it.b, it.id, String(+it.id), it.sc, extra[it.id] || ''].join(' ');
      const toks = new Set(tokenize(parts));
      this.tok.push(toks); const core = new Set(tokenize(it.n + ' ' + (it.b || ''))); this.core.push(core); (this.col || (this.col = [])).push([...core].filter((x) => COLORS.has(x))); (this.unit || (this.unit = [])).push(unitMap(core));
      toks.forEach((t) => { this.df.set(t, (this.df.get(t) || 0) + 1); if (!this.inv.has(t)) this.inv.set(t, []); this.inv.get(t).push(k); });
      if (it.b) { const bn = norm(it.b); (this.brands.get(bn) || this.brands.set(bn, []).get(bn)).push(k); }
    });
    this.N = items.length; this.vocab = [...this.inv.keys()];
    this.brandNames = [...this.brands.keys()].filter((b) => b.length >= 3);
  }
  idf(t) { return Math.log(1 + this.N / (1 + (this.df.get(t) || 0))); }
  // words: [{text, conf 0..1}]. Devuelve {scores: Float32Array por artículo (0..1), matched: [{token, term, w, exact}], brands: [{name, conf}]}
  match(words) {
    const q = new Map(); // término del catálogo -> peso
    const matched = []; let total = 0;
    for (const w of words) {
      const conf = Math.max(0.35, Math.min(1, w.conf ?? 1));
      for (const t of tokenize(w.text)) {
        let term = null, pen = 1;
        if (this.inv.has(t)) term = t;
        else if (t.length >= 5 || /\d/.test(t) && t.length >= 4) {
          const max = t.length >= 8 ? 2 : 1; let best = 9;
          for (const v of this.vocab) { if (v.length < 4 || Math.abs(v.length - t.length) > max) continue; const d = lev(t, v, max); if (d < best && d <= max) { best = d; term = v; } }
          if (term) pen = best === 1 ? 0.72 : 0.5;
          if (!term && /^[0-9ol]+$/.test(t)) { const f = t.replace(/o/g, '0').replace(/l/g, '1'); if (this.inv.has(f)) { term = f; pen = 0.8; } }
        }
        if (!term) continue;
        const wt = this.idf(term) * conf * pen; if (wt < 0.05) continue;
        q.set(term, Math.max(q.get(term) || 0, wt)); matched.push({ token: t, term, w: wt, exact: term === t });
      }
    }
    q.forEach((v) => { total += v; });
    const scores = new Float32Array(this.N);
    if (total > 0) {
      const hit = new Map();
      q.forEach((wt, term) => { for (const k of this.inv.get(term)) hit.set(k, (hit.get(k) || 0) + wt); });
      hit.forEach((sc, k) => {
        let itemW = 0; this.core[k].forEach((t) => { itemW += this.idf(t); });
        const rec = Math.min(1, sc / total), pre = Math.min(1, sc / (itemW || 1));
        scores[k] = pre * (0.3 + 0.3 * rec + 0.4 * Math.min(1, sc / 14));
      });
      // atributos que contradicen lo leído: otro color u otra medida (9W frente a 12W)
      const qTerms = [...q.keys()], qCol = qTerms.filter((x) => COLORS.has(x)), qUnit = unitMap(qTerms);
      for (let k = 0; k < this.N; k++) {
        if (!scores[k]) continue;
        if (qCol.length && this.col[k].length) scores[k] *= this.col[k].some((c) => qCol.includes(c)) ? 1.08 : 0.72;
        if (qUnit.size) { let bad = 0; qUnit.forEach((vals, u) => { const iv = this.unit[k].get(u); if (iv && ![...vals].some((v) => iv.has(v))) bad++; }); scores[k] *= Math.pow(0.8, Math.min(2, bad)); }
        if (scores[k] > 1) scores[k] = 1;
      }
    }
    // marcas: coincidencia exacta o difusa de las palabras leídas con las marcas del catálogo
    const brands = [];
    const allToks = words.flatMap((w) => tokenize(w.text).map((t) => ({ t, conf: w.conf ?? 1 })));
    for (const b of this.brandNames) {
      const bt = b.split(/[^a-z0-9]+/).filter(Boolean);
      let ok = 0;
      for (const p of bt) { if (allToks.some((x) => x.t === p || (p.length >= 6 && x.t.length >= 6 && lev(x.t, p, 1) <= 1))) ok++; }
      if (ok && ok === bt.length) brands.push({ name: b, conf: 1 });
    }
    return { scores, matched, brands, total };
  }
}
