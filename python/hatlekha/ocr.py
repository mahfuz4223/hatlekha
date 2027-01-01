"""বাংলা হাতের লেখার OCR (ONNX)।  pip install onnxruntime opencv-python numpy
   hatlekha page.jpg"""
import math, os, re, sys, cv2, numpy as np, onnxruntime as ort
HERE = next(d for d in (os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models'), os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'models')) if os.path.isdir(d))
CH = 'অআইঈউঊঋএঐওঔকখগঘঙচছজঝঞটঠডঢণতথদধনপফবভমযরলশষসহ\u09dc\u09dd\u09dfৎংঃঁািীুূৃেৈৗ্০১২৩৪৫৬৭৮৯।,?!./-()%:=+৳"\'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789&@ '
K = '((?:[\u0995-\u09b9\u09dc\u09dd\u09df]\u09cd)*[\u0995-\u09b9\u09dc\u09dd\u09df])'; V = '([\u09bf\u09c7\u09c8])'
def enc(t):
    for a, b in (('\u09a1\u09bc', '\u09dc'), ('\u09a2\u09bc', '\u09dd'), ('\u09af\u09bc', '\u09df'), ('\u09cb', '\u09c7\u09be'), ('\u09cc', '\u09c7\u09d7')): t = t.replace(a, b)
    return re.sub(K + V, r'\2\1', t)
def dec(t): return re.sub(V + K, r'\2\1', t).replace('\u09c7\u09be', '\u09cb').replace('\u09c7\u09d7', '\u09cc')
def add(a, b): return b if a == -math.inf else a if b == -math.inf else max(a, b) + math.log1p(math.exp(-abs(a - b)))
class BanglaOCR:
    def __init__(s, model=HERE + '/bangla-ocr.onnx', words=HERE + '/words.txt'):
        s.net = ort.InferenceSession(model, providers=ort.get_available_providers()); s.lex = {enc(w): i for i, w in enumerate(open(words, encoding='utf8').read().split('\n'))}
    @staticmethod
    def fit(im, H=48, W=1600):
        r = np.cumsum((im > 60).sum(1))
        if r[-1] < 20: return None
        a, b = int(np.argmax(r >= r[-1] * .004)), int(np.argmax(r >= r[-1] * .996)); p = max(1, int((b - a) * .06)); im = im[max(0, a - p):b + p + 1]; x = np.where((im > 60).any(0))[0]; im = im[:, x[0]:x[-1] + 1]
        h, w = im.shape; z = min((H - 4) / h, (W - 8) / w); nw, nh = max(2, int(w * z)), max(2, int(h * z)); im = cv2.resize(im, (nw, nh), interpolation=cv2.INTER_AREA if z < 1 else cv2.INTER_LINEAR)
        o = np.zeros((H, min(W, max(64, (nw + 15) // 4 * 4))), 'f4'); t = (H - nh) // 2; o[t:t + nh, 4:4 + nw] = im / 255; return o
    def line(s, im):
        """im: uint8, সাদা কালি কালো পটে, একটা লাইন -> [(শব্দ, নিশ্চয়তা), ...]"""
        x = s.fit(im)
        if x is None: return []
        z = s.net.run(None, {'image': x[None, None]})[0][0]; z = z - z.max(1, keepdims=True); z -= np.log(np.exp(z).sum(1, keepdims=True)); out, q = [], []
        for r in [*z, None]:
            if r is None or int(np.argmax(r)) == len(CH):
                if q: t, c = s.decode(q); t.strip() and out.append((t.strip(), c))
                q = []
            else: q.append(r)
        return out
    def decode(s, z, beam=12):
        B = {'': (0., -math.inf)}
        for r in z:
            top = [k for k in range(1, len(r)) if r[k] > -6]; N = {}
            def put(t, i, v): e = N.setdefault(t, [-math.inf, -math.inf]); e[i] = add(e[i], float(v))
            for t, (pb, pn) in B.items():
                a = add(pb, pn); put(t, 0, a + r[0]); last = t[-1:]
                for k in top:
                    c = CH[k - 1]
                    if c == last: put(t, 1, pn + r[k]); put(t + c, 1, pb + r[k])
                    else: put(t + c, 1, a + r[k])
                if last and r[CH.index(last) + 1] <= -6: put(t, 1, pn + r[CH.index(last) + 1])
            B = dict(sorted(N.items(), key=lambda e: -add(*e[1]))[:beam])
        best = None
        for t, e in B.items():
            p = add(*e); m = t.lstrip('("\'=+:৳').rstrip('।,?!./-()%:=+৳"\''); q = p + (3.6 if not m or m[0] in '০১২৩৪৫৬৭৮৯' or re.fullmatch('[A-Za-z0-9&@]+', m) else 6 - .3 * math.log10(1 + s.lex[m]) if m in s.lex else 0)
            if best is None or q > best[1]: best = (t, q, p)
        return dec(best[0]), math.exp(min(0, best[2]))
    def page(s, path):
        g = cv2.imdecode(np.fromfile(path, 'u1'), 0) if isinstance(path, (str, os.PathLike)) else path
        if g is None: raise ValueError(f'not a readable image: {path}')
        k = max(g.shape) / 1800
        if k > 1: g = cv2.resize(g, None, fx=1 / k, fy=1 / k, interpolation=cv2.INTER_AREA)
        return '\n'.join(' '.join(w for w, _ in s.line(l)) for l in lines(ink(g)))
def top(hist, limit):
    k = 255 - np.argmax(np.cumsum(hist[::-1]) >= limit); return max(0, int(k))
def ink(g):
    """ছায়া সরিয়ে শুধু কালি রাখে: 0 কাগজ, 255 কালি"""
    h, w = g.shape; T = max(16, int(min(w, h) / 24 + .5)); tw, th = -(-w // T), -(-h // T); bg = np.zeros((th, tw))
    for r in range(th):
        for c in range(tw): v = g[max(0, (r - 1) * T):(r + 2) * T:2, max(0, (c - 1) * T):(c + 2) * T:2]; bg[r, c] = top(np.bincount(v.ravel(), minlength=256), v.size * .3)
    y = np.clip(np.arange(h) / T - .5, 0, th - 1); x = np.clip(np.arange(w) / T - .5, 0, tw - 1); a, b = y.astype(int), x.astype(int); f, e = (y - a)[:, None], x - b; a1, b1 = np.minimum(th - 1, a + 1), np.minimum(tw - 1, b + 1)
    d = np.clip((bg[a][:, b] * (1 - e) + bg[a][:, b1] * e) * (1 - f) + (bg[a1][:, b] * (1 - e) + bg[a1][:, b1] * e) * f - g, 0, 255).astype(int); H = np.bincount(d.ravel(), minlength=256).astype(float)
    i = np.arange(256); wb, sb = np.cumsum(H), np.cumsum(H * i); N, S = wb[-1], sb[-1]
    with np.errstate(all='ignore'): v = np.nan_to_num(wb * (N - wb) * (sb / wb - (S - sb) / (N - wb)) ** 2)[:255]
    t = max(18, (int(np.argmax(v)) if v.max() > 0 else 40) * .85); m = d > t; k = max(60, top(np.bincount(d[m], minlength=256), m.sum() * .2)); return np.where(m, np.minimum(255, d * 255 // k), 0).astype('u1')
med = lambda a: sorted(a)[len(a) // 2] if len(a) else 20
def lines(im):
    """পাতা -> লাইনের ছবি, ওপর থেকে নিচে"""
    H, W = im.shape; n, lab, st, _ = cv2.connectedComponentsWithStats((im > 0).astype('u1'), connectivity=8)
    S = [(int(x), int(y), int(w), int(h), int(a), i) for i, (x, y, w, h, a) in enumerate(st) if i and a >= 8 and not (w > .6 * W and h < .02 * H) and not (h > .5 * H and H > 300)]
    if not S: return []
    hh = max(6, med([s[3] for s in S if s[4] > 40])); ok = np.zeros(n, bool); ok[[s[5] for s in S]] = True; K = max(3, int(hh * 1.1 + .5) | 1)
    k = .5 - .5 * np.cos(2 * np.pi * np.arange(1, K + 1) / (K + 1)); pr = np.pad(ok[lab].sum(1).astype(float), K // 2); sm = np.convolve(pr, k, 'valid'); M = []
    for i in range(H):
        if sm[i] > .12 * sm.max() and sm[i] >= (sm[i - 1] if i else 0) and sm[i] > (sm[i + 1] if i < H - 1 else 0):
            if M and i - M[-1] < hh:
                if sm[i] > sm[M[-1]]: M[-1] = i
            else: M.append(i)
    M = M or [int(np.argmax(sm))]; G = [[] for _ in M]; out = []
    for s in S: c = s[1] + min(s[3], 1.2 * hh) * .45; G[int(np.argmin([abs(c - m) for m in M]))].append(s)
    for g in G:
        g.sort(key=lambda s: s[0]); ref = med([s[3] for s in g if s[4] > 40]); Q = []
        for x, y, w, h, _, i in g:
            b = (x, y, x + w - 1, y + h - 1)
            if Q and x - Q[-1][2] < ref * .42: q = Q[-1]; q[0], q[1], q[2], q[3] = min(q[0], b[0]), min(q[1], b[1]), max(q[2], b[2]), max(q[3], b[3]); q[4].append(i)
            else: Q.append([*b, [i]])
        Q = [q for q in Q if (q[2] - q[0] + 1) * (q[3] - q[1] + 1) > .06 * hh * hh or q[3] - q[1] > .5 * hh]
        if Q:
            x0, y0, x1, y1 = min(q[0] for q in Q), min(q[1] for q in Q), max(q[2] for q in Q) + 1, max(q[3] for q in Q) + 1; ok = np.zeros(n, bool); ok[sum((q[4] for q in Q), [])] = True
            out.append(np.where(ok[lab[y0:y1, x0:x1]], im[y0:y1, x0:x1], 0).astype('u1'))
    return out
def main():
    if len(sys.argv) < 2: sys.exit('usage: hatlekha page.jpg [more.jpg ...]')
    ocr = BanglaOCR()
    for f in sys.argv[1:]: print(ocr.page(f))
if __name__ == '__main__': main()
