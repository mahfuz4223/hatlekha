// পোস্টার/লোগো পড়া: TextFind দিয়ে লেখার ঘর, তারপর প্রতিটা ঘর BanglaOCR দিয়ে
class ScenePage {
  static poster(d, w, h) {                         // রঙিন ছবি না কাগজ? রঙিন জায়গা কতটা, আর উজ্জ্বলতা কতটা এলোমেলো
    let c = 0, n = 0; for (let i = 0; i < w * h; i += 7) { const r = d[4 * i], g = d[4 * i + 1], b = d[4 * i + 2]; n++; if (Math.max(r, g, b) - Math.min(r, g, b) > 45) c++; } return c / n;
  }
  static cut(d, w, h, b) {                         // হেলানো ঘর সোজা করে কাটা, উচ্চতা বেশি হলে ছোট করা; RGB ফেরত
    const p = .12 * b.h, bw = b.w + 2 * p, bh = b.h + 2 * p, s = Math.min(1, 120 / bh), W = Math.max(8, Math.round(bw * s)), H = Math.max(8, Math.round(bh * s)), o = new Float32Array(3 * W * H), C = Math.cos(b.a), S = Math.sin(b.a), m = Math.max(1, Math.round(1 / s));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let R = 0, G = 0, B = 0; for (let j = 0; j < m; j++) for (let k = 0; k < m; k++) { const u = ((x + (k + .5) / m) / W - .5) * bw, v = ((y + (j + .5) / m) / H - .5) * bh, X = Math.max(0, Math.min(w - 1.001, b.cx + u * C - v * S - .5)), Y = Math.max(0, Math.min(h - 1.001, b.cy + u * S + v * C - .5)), a = X | 0, e = Y | 0, f = X - a, g = Y - e, i = 4 * (e * w + a), r = a + 1 < w ? 4 : 0, q = e + 1 < h ? 4 * w : 0, z = (1 - f) * (1 - g), t = f * (1 - g), l = (1 - f) * g, n = f * g; R += d[i] * z + d[i + r] * t + d[i + q] * l + d[i + q + r] * n; G += d[i + 1] * z + d[i + r + 1] * t + d[i + q + 1] * l + d[i + q + r + 1] * n; B += d[i + 2] * z + d[i + r + 2] * t + d[i + q + 2] * l + d[i + q + r + 2] * n; } const i = 3 * (y * W + x), M = m * m; o[i] = R / M; o[i + 1] = G / M; o[i + 2] = B / M; }
    return { o, W, H };
  }
  static views({ o, W, H }) {                      // একই ঘরের কয়েক রকম সাদা-কালো: উজ্জ্বলতা, আর যে রঙে তফাত সবচেয়ে বেশি
    const N = W * H, g = new Uint8Array(N), m = [0, 0, 0]; for (let i = 0; i < N; i++) { g[i] = o[3 * i] * .3 + o[3 * i + 1] * .59 + o[3 * i + 2] * .11; for (let c = 0; c < 3; c++) m[c] += o[3 * i + c] / N; }
    const K = [0, 0, 0, 0, 0, 0, 0, 0, 0]; for (let i = 0; i < N; i++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) K[3 * a + b] += (o[3 * i + a] - m[a]) * (o[3 * i + b] - m[b]); let v = [.5, .6, .4]; for (let t = 0; t < 30; t++) { v = [0, 1, 2].map(a => K[3 * a] * v[0] + K[3 * a + 1] * v[1] + K[3 * a + 2] * v[2]); const l = Math.hypot(...v) || 1; v = v.map(x => x / l); }
    let lo = 1e9, hi = -1e9; const q = new Float32Array(N); for (let i = 0; i < N; i++) { q[i] = o[3 * i] * v[0] + o[3 * i + 1] * v[1] + o[3 * i + 2] * v[2]; if (q[i] < lo) lo = q[i]; if (q[i] > hi) hi = q[i]; } const p = new Uint8Array(N); for (let i = 0; i < N; i++) p[i] = (q[i] - lo) * 255 / (hi - lo + 1e-6);
    const neg = a => a.map(x => 255 - x); return [g, p, neg(g), neg(p)];
  }
  static read(ocr, crop) {                         // সবচেয়ে নিশ্চিত পড়াটা রাখা হয়
    let best = null; const V = ScenePage.views(crop), sc = r => { let a = 0, n = 0; for (const t of r) { const k = t.text.replace(/[।,.?!\-\/]/g, '').length; a += t.conf * k; n += k; } return n ? a / n : 0; };
    for (let i = 0; i < 4 && !(best && best.s > .8); i++) { const dark = BanglaPage.dark(V[i], crop.W, crop.H); const k = BanglaPage.ink(V[i], crop.W, crop.H), r = ocr.line(k, crop.W, crop.H), s = sc(r); if (!best || s > best.s) best = { s, words: r }; }
    return best;
  }
  static order(B) {                                // ওপর থেকে নিচে, একই সারিতে বাঁ থেকে ডানে
    const R = []; for (const b of [...B].sort((a, b) => a.cy - b.cy)) { const r = R[R.length - 1]; if (r && Math.abs(b.cy - r.cy) < .4 * Math.min(b.h, r.h)) r.b.push(b); else R.push({ cy: b.cy, h: b.h, b: [b] }); } return R.flatMap(r => r.b.sort((a, b) => a.cx - b.cx));
  }
}
if (typeof module !== 'undefined') module.exports = { ScenePage };
