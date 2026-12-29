// পাতার ছবি -> লাইন -> শব্দ। gray: Uint8 (0 কালো, 255 সাদা)
class BanglaPage {
  static dark(g, w, h) {                             // গাঢ় জমিনে হালকা লেখা (সাদা চক, ডার্ক মোড)? প্রতি টুকরোয় মাঝামাঝি রঙের কোন পাশে লেখা বেশি দূরে
    const T = Math.max(24, Math.round(Math.min(w, h) / 6)), S = Math.max(1, T >> 5); let up = 0, dn = 0, lo = 0, N = 0;
    for (let y0 = 0; y0 < h; y0 += T) for (let x0 = 0; x0 < w; x0 += T) {
      const H = new Uint32Array(256); let n = 0; for (let y = y0; y < Math.min(h, y0 + T); y += S) for (let x = x0; x < Math.min(w, x0 + T); x += S) { const v = g[y * w + x]; H[v]++; n++; if (v < 150) lo++; }
      N += n; const q = p => { let s = 0, i = 0; while (i < 255 && (s += H[i]) <= p * n) i++; return i; }, m = q(.5); up += q(.97) - m; dn += m - q(.03);
    }
    return lo > N / 2 && up > 1.5 * dn;
  }
  static ink(g, w, h) {                              // ছায়া সরিয়ে শুধু কালি রাখে
    if (BanglaPage.dark(g, w, h)) g = g.map(v => 255 - v);
    const T = Math.max(16, Math.round(Math.min(w, h) / 24)), tw = Math.ceil(w / T), th = Math.ceil(h / T), bg = new Float32Array(tw * th), hist = new Uint32Array(256);
    for (let r = 0; r < th; r++) for (let c = 0; c < tw; c++) {
      hist.fill(0); let n = 0; for (let y = Math.max(0, (r - 1) * T); y < Math.min(h, (r + 2) * T); y += 2) for (let x = Math.max(0, (c - 1) * T); x < Math.min(w, (c + 2) * T); x += 2) { hist[g[y * w + x]]++; n++; }
      let k = 255, s = 0; while (k > 0 && (s += hist[k]) < n * .3) k--; bg[r * tw + c] = k;
    }
    const d = new Uint8Array(w * h), H = new Uint32Array(256);
    for (let y = 0; y < h; y++) { const v = Math.max(0, Math.min(th - 1, y / T - .5)), a = Math.floor(v), a1 = Math.min(th - 1, a + 1), f = v - a; for (let x = 0; x < w; x++) { const u = Math.max(0, Math.min(tw - 1, x / T - .5)), b = Math.floor(u), b1 = Math.min(tw - 1, b + 1), e = u - b, z = (bg[a * tw + b] * (1 - e) + bg[a * tw + b1] * e) * (1 - f) + (bg[a1 * tw + b] * (1 - e) + bg[a1 * tw + b1] * e) * f - g[y * w + x], q = z < 0 ? 0 : z > 255 ? 255 : z | 0; d[y * w + x] = q; H[q]++; } }
    let sum = 0, N = w * h; for (let i = 0; i < 256; i++) sum += i * H[i]; let wb = 0, sb = 0, best = 0, t = 40; for (let i = 0; i < 255; i++) { wb += H[i]; sb += i * H[i]; if (!wb || wb === N) continue; const m = sb / wb - (sum - sb) / (N - wb), v = wb * (N - wb) * m * m; if (v > best) { best = v; t = i; } }
    t = Math.max(18, t * .85); let n = 0; H.fill(0); for (let i = 0; i < N; i++) if (d[i] > t) { H[d[i]]++; n++; } let k = 255, s = 0; while (k > 0 && (s += H[k]) < n * .2) k--; k = Math.max(60, k);
    const o = new Uint8Array(N); for (let i = 0; i < N; i++) if (d[i] > t) o[i] = Math.min(255, d[i] * 255 / k); return o;
  }
  static tilt(ink, w, h) {                           // পুরো ছবি কত ডিগ্রি কাত (ঘড়ির কাঁটার দিকে ধনাত্মক); সোজা হলে 0
    const seen = new Uint8Array(w * h), st = new Int32Array(w * h), hs = [], P = [];
    for (let i = 0; i < ink.length; i++) if (ink[i] && !seen[i]) { let p = 0, n = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; const s = P.length; st[p++] = i; seen[i] = 1; while (p) { const q = st[--p], x = q % w, y = (q / w) | 0; if (n++ % 4 === 0) P.push(x, y); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; for (let r = Math.max(0, y - 1); r <= Math.min(h - 1, y + 1); r++) for (let c = Math.max(0, x - 1); c <= Math.min(w - 1, x + 1); c++) { const z = r * w + c; if (ink[z] && !seen[z]) { seen[z] = 1; st[p++] = z; } } } const d = Math.max(x1 - x0, y1 - y0); if (n < 40 || d > .3 * Math.max(w, h)) P.length = s; else hs.push(Math.min(x1 - x0, y1 - y0) + 1); }
    if (hs.length < 12) return 0; hs.sort((a, b) => a - b); const m = Math.max(3, Math.round(hs[hs.length >> 1] * .35)), R = Math.ceil(Math.hypot(w, h) / 2) + 2;
    const sc = deg => { const t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), q = new Float32Array(2 * R), C = new Float64Array(2 * R + 1); for (let i = 0; i < P.length; i += 2) q[Math.round((P[i + 1] - h / 2) * c - (P[i] - w / 2) * s) + R]++; for (let i = 0; i < 2 * R; i++) C[i + 1] = C[i] + q[i]; let v = 0; for (let i = 2 * m; i <= 2 * R; i++) { const d = C[i] - 2 * C[i - m] + C[i - 2 * m]; v += d * d; } return v; };
    let b = 0, bv = 0; for (let d = -45; d <= 45; d += 1.5) { const v = sc(d); if (v > bv) { bv = v; b = d; } } for (const d of [b - 1, b - .5, b + .5, b + 1]) { const v = sc(d); if (v > bv) { bv = v; b = d; } }
    let z = 0; for (let d = -5; d <= 5; d += 1) z = Math.max(z, sc(d)); BanglaPage.tiltInfo = [b, bv / z]; return Math.abs(b) > 6 && bv > 1.25 * z ? b : 0;
  }
  static words(ink, w, h) {
    const lab = new Int32Array(w * h), st = new Int32Array(w * h), B = [null];
    for (let i = 0; i < ink.length; i++) if (ink[i] && !lab[i]) {
      const id = B.length, b = { id, x0: w, y0: h, x1: 0, y1: 0, n: 0 }; let p = 0; st[p++] = i; lab[i] = id;
      while (p) { const q = st[--p], x = q % w, y = (q / w) | 0; b.n++; if (x < b.x0) b.x0 = x; if (x > b.x1) b.x1 = x; if (y < b.y0) b.y0 = y; if (y > b.y1) b.y1 = y; for (let r = Math.max(0, y - 1); r <= Math.min(h - 1, y + 1); r++) for (let c = Math.max(0, x - 1); c <= Math.min(w - 1, x + 1); c++) { const z = r * w + c; if (ink[z] && !lab[z]) { lab[z] = id; st[p++] = z; } } }
      B.push(b);
    }
    B.slice(1).forEach(b => { b.w = b.x1 - b.x0 + 1; b.h = b.y1 - b.y0 + 1; });
    // ছবি জুড়ে একটাই লাইন বা একটা বড় শব্দ? তাহলে লাইন ভাগ করা হয় না
    let one = 0; { const A = B.slice(1).filter(b => b.h > .3 * h && b.w < .98 * w && b.n < .5 * b.w * b.h + 40), n = A.reduce((a, b) => a + b.n, 0), t = B.slice(1).reduce((a, b) => a + b.n, 0), c = A.map(b => (b.y0 + b.y1) / 2).sort((a, b) => a - b), m = c[c.length >> 1]; if (A.length && n > .6 * t && c.every(v => Math.abs(v - m) < .22 * h)) { const q = A.map(b => b.h).sort((a, b) => a - b); one = q[q.length >> 1]; } const g = A.reduce((a, b) => b.n > (a ? a.n : 0) ? b : a, null); if (!one && g && g.n > .55 * t) one = g.h; }   // এক টুকরোতেই বেশির ভাগ কালি: বাকিগুলো তার কার, ফোঁটা
    if (!one && w < 3.5 * h) {   // একটা শব্দের মাপের ছবি: এমন কোনো সারি আছে, যেটা ছুঁয়ে থাকা টুকরোগুলোতেই প্রায় সব কালি, আর টুকরোগুলো ছবির তুলনায় উঁচু?
      const A = B.slice(1).filter(b => b.n >= 8 && b.w < .98 * w && b.n < .5 * b.w * b.h + 40), t = B.slice(1).reduce((a, b) => a + b.n, 0); let top = 0, Q = [];
      for (let y = .2 * h; y < .8 * h; y += h / 40) { const q = A.filter(b => b.y0 <= y && b.y1 >= y), n = q.reduce((a, b) => a + b.n, 0); if (n > top) { top = n; Q = q; } }
      if (top > 0.55 * t) { Q.sort((a, b) => a.h - b.h); let n = 0; for (const b of Q) if ((n += b.n) >= top / 2) { if (b.h > .3 * h) one = b.h; break; } }
    }
    const S = B.slice(1).filter(b => { return b.n >= 8 && (one || !(b.w > .6 * w && b.h < .02 * h) && !(b.h > .5 * h && h > 300) && !(h > 300 && (b.y0 < 3 || b.y1 > h - 4) && b.h < .02 * h) && !(h > 300 && (b.x0 < 3 || b.x1 > w - 4) && b.w < .012 * w && b.h > 3 * b.w)); }); if (!S.length) return { lab, lines: [] };
    const med = a => a.length ? a.sort((x, y) => x - y)[a.length >> 1] : 20, hh = one || Math.max(6, med(S.filter(s => s.n > 40).map(s => s.h)));
    if (h > 300 && !one) { const E = S.filter(b => !((b.x0 < 3 || b.y0 < 3 || b.x1 > w - 4 || b.y1 > h - 4) && b.h > 2 * hh)); if (E.length) S.splice(0, S.length, ...E); }   // কাগজের বাইরের কাপড়, টেবিল
    const ok = new Uint8Array(B.length); S.forEach(s => ok[s.id] = 1);
    // লেখা কতটা বাঁকা: যে ঢালে সারিগুলো সবচেয়ে স্পষ্ট
    const P = []; for (let y = 0; y < h; y += 1) for (let x = (y * 7) % 3; x < w; x += 3) if (ok[lab[y * w + x]]) P.push(x, y); const off = Math.ceil(.2 * w) + 1, prof = k => { const q = new Float32Array(h + 2 * off); for (let i = 0; i < P.length; i += 2) q[Math.round(P[i + 1] - k * (P[i] - w / 2)) + off]++; return q; };
    let sl = 0, bs = -1; for (let k = -.16; k <= .161; k += .01) { const q = prof(k), m = Math.max(2, Math.round(hh * .3)), c = new Float64Array(q.length + 1); let v = 0; for (let i = 0; i < q.length; i++) c[i + 1] = c[i] + q[i]; for (let i = 2 * m; i <= q.length; i++) { const d = c[i] - 2 * c[i - m] + c[i - 2 * m]; v += d * d; } if (v > bs) { bs = v; sl = k; } }
    const pr = prof(sl), N = pr.length, K = Math.max(3, Math.round(hh * 1.1) | 1), sm = new Float32Array(N); for (let y = 0; y < N; y++) for (let k = 0; k < K; k++) { const z = y + k - (K >> 1); if (z >= 0 && z < N) sm[y] += pr[z] * (.5 - .5 * Math.cos(2 * Math.PI * (k + 1) / (K + 1))); }
    const mx = Math.max(...sm), M = []; for (let i = 0; i < N; i++) if (sm[i] > .12 * mx && sm[i] >= (sm[i - 1] || 0) && sm[i] > (sm[i + 1] || 0)) { if (M.length && i - M[M.length - 1] < hh) { if (sm[i] > sm[M[M.length - 1]]) M[M.length - 1] = i; } else M.push(i); } if (!M.length || one) M.splice(0, M.length, sm.indexOf(mx));
    // প্রতিটা লাইনের নিজের ঢাল, কয়েকবার মিলিয়ে ঠিক করা
    const F = M.map(m => [m - off, sl]), cy = s => s.y0 + Math.min(s.h, 1.2 * hh) * .45, cx = s => (s.x0 + s.x1) / 2 - w / 2; let G;
    for (let it = 0; it < BanglaPage.fitTimes; it++) {
      G = M.map(() => []); for (const s of S) { let b = 0, bd = 1e9; F.forEach(([a, k], i) => { const d = Math.abs(cy(s) - a - k * cx(s)); if (d < bd) { bd = d; b = i; } }); if (bd < 1.6 * hh + s.h * .3) G[b].push(s); }
      if (it < BanglaPage.fitTimes - 1) G.forEach((g, i) => { const [a, k] = F[i], q = g.filter(s => s.n > 40 && s.h > .5 * hh && s.h < 2.2 * hh && Math.abs(cy(s) - a - k * cx(s)) < .8 * hh); if (q.length < 4) return; let W = 0, X = 0, Y = 0, XX = 0, XY = 0; for (const s of q) { const t = s.w, x = cx(s), y = cy(s) - a - sl * x; W += t; X += t * x; Y += t * y; XX += t * x * x; XY += t * x * y; } const v = XX - X * X / W, r = Math.max(-.08, Math.min(.08, (XY - X * Y / W) / (v + W * (.15 * w) ** 2))), c = (Y - r * X) / W; F[i] = [a + c, sl + r]; });
    }
    const lines = []; for (const g of G) {
      if (!g.length) continue; g.sort((a, b) => a.x0 - b.x0); const ref = one || med(g.filter(s => s.n > 40).map(s => s.h)), W = [];
      for (const s of g) { const q = W[W.length - 1]; if (q && s.x0 - q.x1 < ref * BanglaPage.gap) { q.x0 = Math.min(q.x0, s.x0); q.y0 = Math.min(q.y0, s.y0); q.x1 = Math.max(q.x1, s.x1); q.y1 = Math.max(q.y1, s.y1); q.ids.add(s.id); } else W.push({ x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1, ids: new Set([s.id]) }); }
      const keep = W.filter(q => (q.x1 - q.x0 + 1) * (q.y1 - q.y0 + 1) > .06 * hh * hh || q.y1 - q.y0 > .5 * hh); if (keep.length) { keep.slope = F[G.indexOf(g)][1]; lines.push(keep); }
    }
    return { lab, lines };
  }
  static lineBox(L) { const b = { x0: 1e9, y0: 1e9, x1: 0, y1: 0, ids: new Set() }; for (const q of L) { b.x0 = Math.min(b.x0, q.x0); b.y0 = Math.min(b.y0, q.y0); b.x1 = Math.max(b.x1, q.x1); b.y1 = Math.max(b.y1, q.y1); q.ids.forEach(i => b.ids.add(i)); } return b; }
  static lineCrop(ink, lab, w, L) { const b = BanglaPage.lineBox(L), k = L.slope || 0, cw = b.x1 - b.x0 + 1, sh = x => Math.round(k * (x - cw / 2)), e = Math.abs(sh(0)) + 1, ch = b.y1 - b.y0 + 1 + 2 * e, o = new Uint8Array(cw * ch); for (let y = b.y0; y <= b.y1; y++) for (let x = 0; x < cw; x++) { const i = y * w + b.x0 + x; if (b.ids.has(lab[i])) { const r = y - b.y0 + e - sh(x); if (r >= 0 && r < ch) o[r * cw + x] = ink[i]; } } return { ink: o, w: cw, h: ch }; }
  static crop(ink, lab, w, b) { const cw = b.x1 - b.x0 + 1, ch = b.y1 - b.y0 + 1, o = new Uint8Array(cw * ch); for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const i = (b.y0 + y) * w + b.x0 + x; if (b.ids.has(lab[i])) o[y * cw + x] = ink[i]; } return { ink: o, w: cw, h: ch }; }
}
BanglaPage.gap = .42; BanglaPage.fitTimes = 3; // শব্দের মাঝের ফাঁকের সীমা
if (typeof module !== 'undefined') module.exports = { BanglaPage };
