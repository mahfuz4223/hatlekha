// রঙিন ছবি, পোস্টার, সাইনবোর্ডে লেখা কোথায় আছে খোঁজে। মডেল: PP-OCRv3 mobile det (PaddleOCR, Apache-2.0), 8-bit
class TextFind {
  constructor(buf) {
    const n = new DataView(buf).getUint32(4, true); this.G = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n))); const o = 8 + n;
    for (const e of this.G) if (e.w !== undefined) { const s = new Float32Array(buf.slice(o + e.w, o + e.w + 4 * e.c)), q = new Int8Array(buf, o + e.w + 4 * e.c, e.wn), W = new Float32Array(e.wn); if (e.op === 'Conv') { const m = e.wn / e.c; for (let c = 0; c < e.c; c++) for (let i = 0; i < m; i++) W[c * m + i] = q[c * m + i] * s[c]; } else { const k = e.k * e.k, I = e.wn / e.c / k; for (let i = 0; i < I; i++) for (let c = 0; c < e.c; c++) for (let j = 0; j < k; j++) W[(i * e.c + c) * k + j] = q[(i * e.c + c) * k + j] * s[c]; } e.W = W; e.B = new Float32Array(buf.slice(o + e.b, o + e.b + 4 * e.c)); }
  }
  static conv(e, { d, c: I, h, w }) {
    const { k, s, p, c: O, W, B } = e, H = Math.floor((h + 2 * p - k) / s) + 1, V = Math.floor((w + 2 * p - k) / s) + 1, y = new Float32Array(O * H * V), N = H * V;
    if (k === 1) { for (let o = 0; o < O; o++) { const Y = y.subarray(o * N, o * N + N); Y.fill(B[o]); let i = 0; for (; i + 3 < I; i += 4) { const a = W[o * I + i], b = W[o * I + i + 1], f = W[o * I + i + 2], g = W[o * I + i + 3], A = d.subarray(i * N, i * N + N), C = d.subarray(i * N + N, i * N + 2 * N), D = d.subarray(i * N + 2 * N, i * N + 3 * N), E = d.subarray(i * N + 3 * N, i * N + 4 * N); for (let t = 0; t < N; t++) Y[t] += a * A[t] + b * C[t] + f * D[t] + g * E[t]; } for (; i < I; i++) { const a = W[o * I + i], A = d.subarray(i * N, i * N + N); for (let t = 0; t < N; t++) Y[t] += a * A[t]; } } return { d: y, c: O, h: H, w: V }; }
    const dw = e.g > 1, pw = w + 2 * p, ph = h + 2 * p, P = new Float32Array(pw * ph * (dw ? 1 : I)), pad = (i, o) => { for (let r = 0; r < h; r++) P.set(d.subarray((i * h + r) * w, (i * h + r) * w + w), o + (r + p) * pw + p); };
    if (!dw) for (let i = 0; i < I; i++) pad(i, i * pw * ph);
    for (let o = 0; o < O; o++) { if (dw) pad(o, 0); const Y = y.subarray(o * N, o * N + N); Y.fill(B[o]);
      for (let i = 0; i < (dw ? 1 : I); i++) { const u = (dw ? o : o * I + i) * k * k, z = i * pw * ph; for (let r = 0; r < k; r++) { const a = W[u + r * k], b = W[u + r * k + 1], f = W[u + r * k + 2]; if (k === 3) for (let v = 0, t = 0; v < H; v++) for (let x = 0, q = z + (v * s + r) * pw; x < V; x++, q += s) Y[t++] += a * P[q] + b * P[q + 1] + f * P[q + 2]; else { const g = W[u + r * k + 3], j = W[u + r * k + 4]; for (let v = 0, t = 0; v < H; v++) for (let x = 0, q = z + (v * s + r) * pw; x < V; x++, q += s) Y[t++] += a * P[q] + b * P[q + 1] + f * P[q + 2] + g * P[q + 3] + j * P[q + 4]; } } } }
    return { d: y, c: O, h: H, w: V };
  }
  static up(e, { d, c: I, h, w }) { const { c: O, W, B } = e, H = 2 * h, V = 2 * w, y = new Float32Array(O * H * V); for (let o = 0; o < O; o++) { const Y = y.subarray(o * H * V, (o + 1) * H * V); Y.fill(B[o]); for (let i = 0; i < I; i++) { const q = (i * O + o) * 4, a = W[q], b = W[q + 1], f = W[q + 2], g = W[q + 3]; for (let r = 0, t = i * h * w; r < h; r++) for (let x = 0, m = 2 * r * V; x < w; x++, t++, m += 2) { const v = d[t]; Y[m] += a * v; Y[m + 1] += b * v; Y[m + V] += f * v; Y[m + V + 1] += g * v; } } } return { d: y, c: O, h: H, w: V }; }
  run(x) { const T = [x]; let y;
    for (const e of this.G) { const a = T[e.x[0]], b = T[e.x[1]], n = f => { const o = new Float32Array(a.d.length); for (let i = 0; i < o.length; i++) o[i] = f(a.d[i]); return { ...a, d: o }; };
      switch (e.op) {
        case 'Conv': y = TextFind.conv(e, a); break; case 'ConvTranspose': y = TextFind.up(e, a); break;
        case 'HSwish': y = n(v => v <= -3 ? 0 : v >= 3 ? v : v * (v + 3) / 6); break; case 'Relu': y = n(v => v > 0 ? v : 0); break;
        case 'HardSigmoid': y = n(v => Math.max(0, Math.min(1, .2 * v + .5))); break; case 'Sigmoid': y = n(v => 1 / (1 + Math.exp(-v))); break;
        case 'GlobalAveragePool': { const N = a.h * a.w, o = new Float32Array(a.c); for (let c = 0; c < a.c; c++) { let s = 0; for (let i = 0; i < N; i++) s += a.d[c * N + i]; o[c] = s / N; } y = { d: o, c: a.c, h: 1, w: 1 }; break; }
        case 'Add': case 'Mul': { const [p, q] = a.d.length >= b.d.length ? [a, b] : [b, a], o = new Float32Array(p.d.length), N = p.h * p.w, one = q.d.length < p.d.length, add = e.op === 'Add'; for (let c = 0, i = 0; c < p.c; c++) { if (one) { const v = q.d[c]; for (let k = 0; k < N; k++, i++) o[i] = add ? p.d[i] + v : p.d[i] * v; } else for (let k = 0; k < N; k++, i++) o[i] = add ? p.d[i] + q.d[i] : p.d[i] * q.d[i]; } y = { ...p, d: o }; break; }
        case 'Resize': { const f = e.f, H = a.h * f, V = a.w * f, o = new Float32Array(a.c * H * V); for (let c = 0, i = 0; c < a.c; c++) for (let r = 0; r < H; r++) { const s = (c * a.h + (r / f | 0)) * a.w; for (let k = 0; k < V; k++) o[i++] = a.d[s + (k / f | 0)]; } y = { d: o, c: a.c, h: H, w: V }; break; }
        case 'Concat': { let c = 0; const L = e.x.map(i => T[i]), o = new Float32Array(L.reduce((s, t) => s + t.d.length, 0)); for (const t of L) { o.set(t.d, c); c += t.d.length; } y = { d: o, c: L.reduce((s, t) => s + t.c, 0), h: a.h, w: a.w }; break; }
      }
      T[e.y] = y; for (const f of e.free) T[f] = null; }
    return y;
  }
  // rgba: Uint8ClampedArray। ফেরত: লেখার ঘর [{cx, cy, w, h, a (রেডিয়ান), s (কতটা নিশ্চিত)}], মূল ছবির মাপে
  find(rgba, w, h, side = 960) {
    const s = Math.min(1.5, side / Math.max(w, h)), W = Math.max(32, Math.round(w * s / 32) * 32), H = Math.max(32, Math.round(h * s / 32) * 32), fx = w / W, fy = h / H, X = new Float32Array(3 * W * H), M = [.485, .456, .406], D = [.229, .224, .225];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {   // এলাকার গড় নিয়ে ছোট করা; মডেল BGR ক্রমে শেখা
      const x0 = Math.min(w - 1, x * fx | 0), x1 = Math.max(x0 + 1, Math.min(w, Math.round((x + 1) * fx))), y0 = Math.min(h - 1, y * fy | 0), y1 = Math.max(y0 + 1, Math.min(h, Math.round((y + 1) * fy))), a = [0, 0, 0]; let n = 0;
      for (let r = y0; r < y1; r++) for (let c = x0; c < x1; c++) { const i = 4 * (r * w + c); a[0] += rgba[i + 2]; a[1] += rgba[i + 1]; a[2] += rgba[i]; n++; }
      for (let c = 0; c < 3; c++) X[(c * H + y) * W + x] = (a[c] / n / 255 - M[c]) / D[c]; }
    const P = this.run({ d: X, c: 3, h: H, w: W }).d, seen = new Uint8Array(W * H), st = new Int32Array(W * H), out = [];
    for (let i = 0; i < P.length; i++) if (P[i] > .3 && !seen[i]) {
      let p = 0, n = 0, sum = 0; const E = []; st[p++] = i; seen[i] = 1;
      while (p) { const q = st[--p], x = q % W, y = q / W | 0; n++; sum += P[q]; let edge = 0; for (let r = y - 1; r <= y + 1; r++) for (let c = x - 1; c <= x + 1; c++) { if (r < 0 || c < 0 || r >= H || c >= W) { edge = 1; continue; } const z = r * W + c; if (P[z] <= .3) edge = 1; else if (!seen[z]) { seen[z] = 1; st[p++] = z; } } if (edge) E.push([x, y]); }
      if (n < 20 || sum / n < .5) continue; const b = TextFind.rect(E.map(([x, y]) => [x * fx, y * fy])); if (!b) continue; b.w += fx; b.h += fy;
      const g = 1.6 * b.w * b.h / (2 * (b.w + b.h)); b.w += 2 * g; b.h += 2 * g; b.s = sum / n; if (Math.min(b.w, b.h) >= 10) out.push(b); }
    return out;
  }
  static rect(P) {   // সবচেয়ে ছোট হেলানো আয়ত; কোণ -45 থেকে 45 ডিগ্রি
    P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), hull = Q => { const h = []; for (const p of Q) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }, C = [...hull(P), ...hull([...P].reverse())]; if (C.length < 3) return null; let best = null;
    for (let i = 0; i < C.length; i++) { const a = C[i], b = C[(i + 1) % C.length]; let t = Math.atan2(b[1] - a[1], b[0] - a[0]); t -= Math.round(t / (Math.PI / 2)) * Math.PI / 2; const c = Math.cos(t), s = Math.sin(t); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of C) { const u = x * c + y * s, v = y * c - x * s; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; } const A = (x1 - x0) * (y1 - y0); if (!best || A < best.A) { const u = (x0 + x1) / 2, v = (y0 + y1) / 2; best = { A, cx: u * c - v * s, cy: u * s + v * c, w: x1 - x0, h: y1 - y0, a: t }; } }
    return best;
  }
}
if (typeof module !== 'undefined') module.exports = { TextFind };
