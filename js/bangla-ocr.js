// বাংলা হাতের লেখার OCR। কোনো লাইব্রেরি লাগে না, ব্রাউজার ও Node দুই জায়গাতেই চলে।
class BanglaOCR {
  constructor(buffer, words, pairs) {                       // words: ঐচ্ছিক শব্দতালিকা, বেশি ব্যবহৃত শব্দ আগে
    const v = new DataView(buffer), n = v.getUint32(4, true); let p = 8 + n;
    const h = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 8, n))); this.ch = h.chars; this.t = {}; this.H = h.height || 40; this.W = h.width || 192; this.minW = h.minWidth || 48;   // মডেলের ছবির মাপ
    for (const { name, shape } of h.tensors) {
      const o = shape[0], per = shape.slice(1).reduce((a, b) => a * b, 1), w = new Float32Array(o * per);
      if (shape.length === 1) for (let i = 0; i < o; i++, p += 4) w[i] = v.getFloat32(p, true);
      else { const s = []; for (let i = 0; i < o; i++, p += 4) s.push(v.getFloat32(p, true)); for (let i = 0; i < w.length; i++) w[i] = v.getInt8(p++) * s[(i / per) | 0]; }
      this.t[name] = { w, shape };
    }
this.base = words ? words.length : 0; this.pairs = null;
    if (pairs) { const d = new DataView(pairs), u = new Uint8Array(pairs), N = d.getUint32(8, true); this.base = d.getUint32(4, true); this.pairs = new Map(); let q = 12, a = 0, b = 0; const vi = () => { let n = 0, k = 0, c; do { c = u[q++]; n |= (c & 127) << k; k += 7; } while (c & 128); return n; }; for (let i = 0; i < N; i++) { const da = vi(); if (da) b = 0; a += da; b += vi(); this.pairs.set(a * 262144 + b, u[q++] / 40); } }
    this.lex = null; if (words) { this.lex = new Map(); words.forEach((w, i) => { const e = BanglaOCR.enc(w); if (!this.lex.has(e)) this.lex.set(e, i); }); }
  }
  static enc(t) { return t.replace(/\u09a1\u09bc/g, '\u09dc').replace(/\u09a2\u09bc/g, '\u09dd').replace(/\u09af\u09bc/g, '\u09df').replace(/\u09cb/g, '\u09c7\u09be').replace(/\u09cc/g, '\u09c7\u09d7').replace(/((?:[\u0995-\u09b9\u09dc\u09dd\u09df]\u09cd)*[\u0995-\u09b9\u09dc\u09dd\u09df])([\u09bf\u09c7\u09c8])/g, '$2$1'); }
  static dec(t) { return t.replace(/([\u09bf\u09c7\u09c8])((?:[\u0995-\u09b9\u09dc\u09dd\u09df]\u09cd)*[\u0995-\u09b9\u09dc\u09dd\u09df])/g, '$2$1').replace(/\u09c7\u09be/g, '\u09cb').replace(/\u09c7\u09d7/g, '\u09cc'); }
  static conv(x, ci, H, W, k, ph) {                  // same padding in width, ph in height; kernel kh x 3, তিন সারি একসাথে
    const [co, , kh] = k.w.shape, w = k.w.w, oh = H - kh + 1 + 2 * ph, y = new Float32Array(co * oh * W), P = W + 2, Z = (H + 2 * ph + 2) * P, p = new Float32Array(ci * Z);
    for (let i = 0; i < ci; i++) for (let r = 0; r < H; r++) p.set(x.subarray((i * H + r) * W, (i * H + r + 1) * W), i * Z + (r + ph) * P + 1);
    for (let o = 0; o < co; o++) for (let r = 0; r < oh; r++) {
      const d = y.subarray((o * oh + r) * W, (o * oh + r + 1) * W);
      for (let i = 0; i < ci; i++) for (let a = 0; a < kh; a += 3) {
        const q = ((o * ci + i) * kh + a) * 3, R1 = a + 1 < kh, R2 = a + 2 < kh, a0 = w[q], a1 = w[q + 1], a2 = w[q + 2], b0 = R1 ? w[q + 3] : 0, b1 = R1 ? w[q + 4] : 0, b2 = R1 ? w[q + 5] : 0, e0 = R2 ? w[q + 6] : 0, e1 = R2 ? w[q + 7] : 0, e2 = R2 ? w[q + 8] : 0;
        let s = i * Z + (r + a) * P, t = s + P, u = t + P;
        let m = a0 * p[s] + b0 * p[t] + e0 * p[u], n = a0 * p[s + 1] + b0 * p[t + 1] + e0 * p[u + 1]; s++; t++; u++; m += a1 * p[s] + b1 * p[t] + e1 * p[u];
        for (let c = 0; c < W; c++) {
          s++; t++; u++; const g = p[s], h = p[t], v = p[u];
          d[c] += m + a2 * g + b2 * h + e2 * v; m = n + a1 * g + b1 * h + e1 * v; n = a0 * g + b0 * h + e0 * v;
        }
      }
      const b = k.b.w[o]; for (let c = 0; c < W; c++) { const z = d[c] + b; d[c] = z > 0 ? z : 0; }
    }
    return y;
  }
  static pool(x, C, H, W, sw) {
    const oh = H >> 1, ow = sw === 2 ? W >> 1 : W, y = new Float32Array(C * oh * ow);
    for (let c = 0; c < C; c++) for (let r = 0; r < oh; r++) for (let q = 0; q < ow; q++) {
      const p = (c * H + 2 * r) * W + q * sw; let m = Math.max(x[p], x[p + W]); if (sw === 2) m = Math.max(m, x[p + 1], x[p + W + 1]); y[(c * oh + r) * ow + q] = m;
    }
    return y;
  }
  static mv(w, b, x, o, D, M, y) {                   // y = w x + b, চারটা সারি একসাথে (M চারের গুণিতক)
    for (let i = 0; i < M; i += 4) { let p = i * D, q = p + D, r = q + D, s = r + D, a = b[i], c = b[i + 1], d = b[i + 2], e = b[i + 3]; for (let j = 0; j < D; j++) { const v = x[o + j]; a += w[p + j] * v; c += w[q + j] * v; d += w[r + j] * v; e += w[s + j] * v; } y[i] = a; y[i + 1] = c; y[i + 2] = d; y[i + 3] = e; }
  }
  gru(x, T, D, l, rev) {
    const s = rev ? '_reverse' : '', wi = this.t[`rnn.weight_ih_l${l}${s}`].w, wh = this.t[`rnn.weight_hh_l${l}${s}`].w, bi = this.t[`rnn.bias_ih_l${l}${s}`].w, bh = this.t[`rnn.bias_hh_l${l}${s}`].w, N = bi.length / 3;
    const y = new Float32Array(T * N), a = new Float32Array(3 * N), b = new Float32Array(3 * N); let h = new Float32Array(N); const sg = z => 1 / (1 + Math.exp(-z));
    for (let k = 0; k < T; k++) {
      const t = rev ? T - 1 - k : k, o = t * D;
      BanglaOCR.mv(wi, bi, x, o, D, 3 * N, a); BanglaOCR.mv(wh, bh, h, 0, N, 3 * N, b);
      const g = new Float32Array(N); for (let i = 0; i < N; i++) { const r = sg(a[i] + b[i]), z = sg(a[N + i] + b[N + i]), n = Math.tanh(a[2 * N + i] + r * b[2 * N + i]); g[i] = (1 - z) * n + z * h[i]; }
      h = g; y.set(h, t * N);
    }
    return y;
  }
  logits(img, W) {                                   // img: H x W, 0..1, সাদা কালি
    const c = i => ({ w: this.t[`c${i}.weight`], b: this.t[`c${i}.bias`] }), O = i => this.t[`c${i}.weight`].shape[0];
    const H = this.H; let x = BanglaOCR.pool(BanglaOCR.conv(img, 1, H, W, c(0), 1), O(0), H, W, 2), w = W >> 1;
    x = BanglaOCR.pool(BanglaOCR.conv(x, O(0), H / 2, w, c(1), 1), O(1), H / 2, w, 2); w >>= 1;
    x = BanglaOCR.conv(x, O(1), H / 4, w, c(2), 1); x = BanglaOCR.pool(BanglaOCR.conv(x, O(2), H / 4, w, c(3), 1), O(3), H / 4, w, 1);
    x = BanglaOCR.conv(x, O(3), H / 8, w, c(4), 1); x = BanglaOCR.conv(x, O(4), H / 8, w, c(5), 1); x = BanglaOCR.conv(x, O(5), H / 8, w, c(6), 0);
    let D = O(6), s = new Float32Array(w * D); for (let t = 0; t < w; t++) for (let i = 0; i < D; i++) s[t * D + i] = x[i * w + t];
    for (const l of [0, 1]) { const f = this.gru(s, w, D, l, false), b = this.gru(s, w, D, l, true), N = f.length / w; s = new Float32Array(w * 2 * N); for (let t = 0; t < w; t++) { s.set(f.subarray(t * N, t * N + N), t * 2 * N); s.set(b.subarray(t * N, t * N + N), t * 2 * N + N); } D = 2 * N; }
    const fw = this.t['fc.weight'].w, fb = this.t['fc.bias'].w, K = fb.length, L = [];
    for (let t = 0; t < w; t++) { const z = new Float32Array(K); let m = -1e9; for (let k = 0; k < K; k++) { let u = fb[k]; for (let j = 0; j < D; j++) u += fw[k * D + j] * s[t * D + j]; z[k] = u; if (u > m) m = u; } let e = 0; for (let k = 0; k < K; k++) e += Math.exp(z[k] - m); e = Math.log(e) + m; for (let k = 0; k < K; k++) z[k] -= e; L.push(z); }
    return L;
  }
  decode(L, beam = 12) {                             // CTC prefix beam search, তারপর শব্দতালিকা দিয়ে বাছাই
    const add = (a, b) => a === -Infinity ? b : b === -Infinity ? a : Math.max(a, b) + Math.log1p(Math.exp(-Math.abs(a - b)));
    let B = new Map([['', [0, -Infinity]]]);
    for (const z of L) {
      const top = []; for (let k = 1; k < z.length; k++) if (z[k] > -6) top.push(k); const N = new Map();
      const put = (s, i, v) => { let e = N.get(s); if (!e) N.set(s, e = [-Infinity, -Infinity]); e[i] = add(e[i], v); };
      for (const [s, [pb, pn]] of B) {
        const tot = add(pb, pn); put(s, 0, tot + z[0]); const last = s[s.length - 1];
        for (const k of top) { const c = this.ch[k - 1]; if (c === last) { put(s, 1, pn + z[k]); put(s + c, 1, pb + z[k]); } else put(s + c, 1, tot + z[k]); }
        if (last && !top.includes(this.ch.indexOf(last) + 1)) put(s, 1, pn + z[this.ch.indexOf(last) + 1]);
      }
      B = new Map([...N].sort((a, b) => add(...b[1]) - add(...a[1])).slice(0, beam));
    }
    const C = [...B].map(([s, e]) => [s, add(...e)]).filter(c => c[1] > -Infinity), raw = C[0];
    const A = C.map(([s, p]) => { const m = s.replace(/^[("'=+:৳]+|[।,?!.\/ \-()%:=+৳"']+$/g, ''); let q = p, id = -1; if (this.lex) { const r = this.lex.get(m); if (/^[A-Za-z0-9&@]+$/.test(m) || /^[০-৯]/.test(m) || !m) q += this.lexBonus * .6; else if (r !== undefined) { q += r < this.base ? this.lexBonus - this.rankCost * Math.log10(1 + r) : this.lexBonus - 2 - this.rankCost * Math.log10(1 + r - this.base); if (m === s) id = r; } } return { s, p, q, id }; }).sort((a, b) => b.q - a.q);
    return this.show(A[0], A.slice(0, 6), raw[0]);
  }
  show(a, alt, raw) { return { text: BanglaOCR.dec(a.s), conf: Math.exp(Math.min(0, a.p)), raw: BanglaOCR.dec(raw), alt, rs: raw }; }
  context(W) {                                        // পাশের শব্দ মিলিয়ে পুরো লাইনের সেরা পথ
    if (!this.pairs || W.length < 2) return W; let prev = [[-1, 0, []]];
    for (const w of W) { const N = new Map(); for (const a of w.alt) { let b = null; for (const p of prev) { const v = p[1] + (p[0] >= 0 && a.id >= 0 ? .5 * (this.pairs.get(p[0] * 262144 + a.id) || 0) : 0); if (!b || v > b[0]) b = [v, p]; } const o = N.get(a.id); if (!o || o[1] < b[0] + a.q) N.set(a.id, [a.id, b[0] + a.q, [...b[1][2], a]]); } prev = [...N.values()]; }
    const P = prev.reduce((a, b) => b[1] > a[1] ? b : a)[2]; return W.map((w, i) => ({ ...w, ...this.show(P[i], w.alt, w.rs) }));
  }
  lexBonus = 6; rankCost = .3;
  fit(ink, w, h) {                                   // কাটা শব্দ (0..255) -> H x W
    const MH = this.H, MW = this.W, IH = MH - 4;
    let x0 = w, x1 = -1, y0 = h, y1 = -1; for (let i = 0; i < ink.length; i++) if (ink[i] > 60) { const a = i % w, b = (i / w) | 0; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; }
    if (x1 < 0) return null; const cw = x1 - x0 + 1, ch = y1 - y0 + 1; let s = Math.min(IH / ch, (MW - 4) / cw); if (ch < 8) s = Math.min(s, 1.6 * IH / Math.max(ch, cw * .25));
    const nw = Math.max(2, Math.floor(cw * s)), nh = Math.max(2, Math.floor(ch * s)), W = Math.max(this.minW, Math.min(MW, Math.ceil((nw + 12) / 4) * 4)), o = new Float32Array(MH * W), oy = (MH - nh) >> 1, fx = cw / nw, fy = ch / nh;
    for (let r = 0; r < nh; r++) for (let c = 0; c < nw; c++) {
      let t = 0, n = 0;
      if (s < 1) { const ya = r * fy, yb = ya + fy, xa = c * fx, xb = xa + fx; for (let y = Math.floor(ya); y < yb - 1e-6 && y < ch; y++) { const wy = Math.min(y + 1, yb) - Math.max(y, ya); for (let x = Math.floor(xa); x < xb - 1e-6 && x < cw; x++) { const q = wy * (Math.min(x + 1, xb) - Math.max(x, xa)); t += q * ink[(y0 + y) * w + x0 + x]; n += q; } } t /= n; }
      else { const sy = Math.max(0, Math.min(ch - 1, (r + .5) * fy - .5)), sx = Math.max(0, Math.min(cw - 1, (c + .5) * fx - .5)), a = Math.floor(sy), b = Math.floor(sx), dy = sy - a, dx = sx - b, g = (y, x) => ink[(y0 + Math.min(ch - 1, y)) * w + x0 + Math.min(cw - 1, x)]; t = (g(a, b) * (1 - dx) + g(a, b + 1) * dx) * (1 - dy) + (g(a + 1, b) * (1 - dx) + g(a + 1, b + 1) * dx) * dy; }
      o[(oy + r) * W + 2 + c] = t / 255;
    }
    return { x: o, W };
  }
  static scale(ink, w, x0, y0, cw, ch, nw, nh, H, W, ox) {
    const o = new Float32Array(H * W), oy = (H - nh) >> 1, fx = cw / nw, fy = ch / nh;
    for (let r = 0; r < nh; r++) for (let c = 0; c < nw; c++) {
      let t = 0, n = 0;
      if (nh < ch) { const ya = r * fy, yb = ya + fy, xa = c * fx, xb = xa + fx; for (let y = Math.floor(ya); y < yb - 1e-6 && y < ch; y++) { const wy = Math.min(y + 1, yb) - Math.max(y, ya); for (let x = Math.floor(xa); x < xb - 1e-6 && x < cw; x++) { const q = wy * (Math.min(x + 1, xb) - Math.max(x, xa)); t += q * ink[(y0 + y) * w + x0 + x]; n += q; } } t /= n; }
      else { const sy = Math.max(0, Math.min(ch - 1, (r + .5) * fy - .5)), sx = Math.max(0, Math.min(cw - 1, (c + .5) * fx - .5)), a = Math.floor(sy), b = Math.floor(sx), dy = sy - a, dx = sx - b, g = (y, x) => ink[(y0 + Math.min(ch - 1, y)) * w + x0 + Math.min(cw - 1, x)]; t = (g(a, b) * (1 - dx) + g(a, b + 1) * dx) * (1 - dy) + (g(a + 1, b) * (1 - dx) + g(a + 1, b + 1) * dx) * dy; }
      o[(oy + r) * W + ox + c] = t / 255;
    }
    return o;
  }
  static fitLine(ink, w, h, H = 48, MW = 1600) {      // পুরো লাইন -> H x W; ওপরে-নিচে ছিটেফোঁটা কালি বাদ
    const r = new Float64Array(h); let t = 0; for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) if (ink[y * w + x] > 60) t++; r[y] = t; } if (t < 20) return null;
    let y0 = 0, y1 = 0; while (r[y0] < t * .004) y0++; while (r[y1] < t * .996) y1++; const p = Math.max(1, Math.floor((y1 - y0) * .06)); y0 = Math.max(0, y0 - p); y1 = Math.min(h, y1 + p + 1);
    let x0 = w, x1 = -1; for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) if (ink[y * w + x] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; } if (x1 < 0) return null;
    const cw = x1 - x0 + 1, ch = y1 - y0, s = Math.min((H - 4) / ch, (MW - 8) / cw), nw = Math.max(2, Math.floor(cw * s)), nh = Math.max(2, Math.floor(ch * s)), W = Math.max(64, Math.min(MW, Math.floor((nw + 15) / 4) * 4));
    return { x: BanglaOCR.scale(ink, w, x0, y0, cw, ch, nw, nh, H, W, 4), W, s: nw / cw, x0 };
  }
  line(ink, w, h) {                                   // লাইন পড়ে, ফাঁকা ঘরে ভেঙে প্রতিটা শব্দ তালিকায় মেলায়
    const f = BanglaOCR.fitLine(ink, w, h, this.H); if (!f) return []; const L = this.logits(f.x, f.W), sp = this.ch.indexOf(' ') + 1, out = []; let q = [], a = 0, e = 0;
    const px = t => Math.max(0, Math.min(w - 1, Math.round((t * f.W / L.length - 4) / f.s + f.x0)));      // কলাম -> ছবির x
    const end = () => { if (q.length) out.push({ ...this.decode(q), x0: px(a - 1), x1: px(e + 3) }); q = []; };
    L.forEach((z, t) => { let k = 0; for (let i = 1; i < z.length; i++) if (z[i] > z[k]) k = i; if (k === sp) end(); else { if (k) { if (!q.some(v => v.on)) a = t; e = t; z.on = 1; } q.push(z); } }); end();
    return this.context(out).map(({ alt, rs, ...d }) => ({ ...d, text: d.text.trim().replace(/^ঃ$/, ':'), raw: d.raw.trim() })).filter(d => /[A-Za-z0-9&@\u0985-\u09b9\u09ce\u09dc-\u09df০-৯।,?!.:\/\-()%=+৳"']/.test(d.text));
  }
  word(ink, w, h) { const f = this.fit(ink, w, h); return f ? this.decode(this.logits(f.x, f.W)) : null; }
}
if (typeof module !== 'undefined') module.exports = { BanglaOCR };
