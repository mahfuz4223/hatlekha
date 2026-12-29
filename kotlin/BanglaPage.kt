package hatlekha

import kotlin.math.*

/** পাতার ছবি থেকে কালি আলাদা করে লাইন কাটে। js/bangla-page.js-এর হুবহু রূপ। */
object BanglaPage {
    class Line(val ink: IntArray, val w: Int, val h: Int, val left: Int, val top: Int)
    private class Box(val id: Int, var x0: Int, var y0: Int, var x1: Int, var y1: Int, var n: Int) { val w get() = x1 - x0 + 1; val h get() = y1 - y0 + 1 }

    fun ink(g: IntArray, w: Int, h: Int): IntArray {
        val T = max(16, (min(w, h) / 24.0).roundToInt()); val tw = (w + T - 1) / T; val th = (h + T - 1) / T; val bg = DoubleArray(tw * th)
        for (r in 0 until th) for (c in 0 until tw) {
            val hist = IntArray(256); var n = 0
            for (y in max(0, (r - 1) * T) until min(h, (r + 2) * T) step 2) for (x in max(0, (c - 1) * T) until min(w, (c + 2) * T) step 2) { hist[g[y * w + x]]++; n++ }
            bg[r * tw + c] = fromTop(hist, n * .3).toDouble()
        }
        val d = IntArray(w * h); val H = IntArray(256)
        for (y in 0 until h) {
            val v = (y.toDouble() / T - .5).coerceIn(0.0, th - 1.0); val a = v.toInt(); val a1 = min(th - 1, a + 1); val f = v - a
            for (x in 0 until w) {
                val u = (x.toDouble() / T - .5).coerceIn(0.0, tw - 1.0); val b = u.toInt(); val b1 = min(tw - 1, b + 1); val e = u - b
                val z = (bg[a * tw + b] * (1 - e) + bg[a * tw + b1] * e) * (1 - f) + (bg[a1 * tw + b] * (1 - e) + bg[a1 * tw + b1] * e) * f - g[y * w + x]
                val q = z.toInt().coerceIn(0, 255); d[y * w + x] = q; H[q]++
            }
        }
        val N = (w * h).toDouble(); var sum = 0.0; for (i in 0..255) sum += i.toDouble() * H[i]
        var wb = 0.0; var sb = 0.0; var best = 0.0; var t = 40.0
        for (i in 0 until 255) { wb += H[i]; sb += i.toDouble() * H[i]; if (wb == 0.0 || wb == N) continue; val m = sb / wb - (sum - sb) / (N - wb); val v = wb * (N - wb) * m * m; if (v > best) { best = v; t = i.toDouble() } }
        t = max(18.0, t * .85); H.fill(0); var n = 0
        for (v in d) if (v > t) { H[v]++; n++ }
        val k = max(60, fromTop(H, n * .2))
        return IntArray(w * h) { if (d[it] > t) min(255, d[it] * 255 / k) else 0 }
    }
    private fun fromTop(hist: IntArray, limit: Double): Int { var k = 255; var s = 0; while (k > 0) { s += hist[k]; if (s >= limit) break; k-- }; return k }
    private fun med(a: List<Int>) = if (a.isEmpty()) 20 else a.sorted()[a.size / 2]

    fun lines(ink: IntArray, w: Int, h: Int): List<Line> {
        val lab = IntArray(w * h); val st = IntArray(w * h); val all = ArrayList<Box>()
        for (i in ink.indices) if (ink[i] != 0 && lab[i] == 0) {
            val b = Box(all.size + 1, w, h, 0, 0, 0); var p = 0; st[p++] = i; lab[i] = b.id
            while (p > 0) {
                val q = st[--p]; val x = q % w; val y = q / w; b.n++; b.x0 = min(b.x0, x); b.x1 = max(b.x1, x); b.y0 = min(b.y0, y); b.y1 = max(b.y1, y)
                for (r in max(0, y - 1)..min(h - 1, y + 1)) for (c in max(0, x - 1)..min(w - 1, x + 1)) { val z = r * w + c; if (ink[z] != 0 && lab[z] == 0) { lab[z] = b.id; st[p++] = z } }
            }
            all += b
        }
        val S = all.filter { it.n >= 8 && !(it.w > .6 * w && it.h < .02 * h) && !(it.h > .5 * h && h > 300) }
        if (S.isEmpty()) return emptyList()
        val hh = max(6, med(S.filter { it.n > 40 }.map { it.h })); val ok = BooleanArray(all.size + 1); S.forEach { ok[it.id] = true }
        val pr = DoubleArray(h); for (i in ink.indices) if (ok[lab[i]]) pr[i / w] += 1.0
        val K = max(3, (hh * 1.1).roundToInt() or 1); val sm = DoubleArray(h)
        for (y in 0 until h) for (k in 0 until K) { val z = y + k - K / 2; if (z in 0 until h) sm[y] += pr[z] * (.5 - .5 * cos(2 * PI * (k + 1) / (K + 1))) }
        val mx = sm.max(); val M = ArrayList<Int>()
        for (i in 0 until h) if (sm[i] > .12 * mx && sm[i] >= (if (i > 0) sm[i - 1] else 0.0) && sm[i] > (if (i < h - 1) sm[i + 1] else 0.0)) { if (M.isNotEmpty() && i - M.last() < hh) { if (sm[i] > sm[M.last()]) M[M.size - 1] = i } else M += i }
        if (M.isEmpty()) M += sm.indexOfFirst { it == mx }
        val G = M.map { ArrayList<Box>() }
        for (s in S) { val cy = s.y0 + min(s.h.toDouble(), 1.2 * hh) * .45; G[M.indices.minByOrNull { abs(cy - M[it]) }!!] += s }
        val out = ArrayList<Line>()
        for (g in G) {
            if (g.isEmpty()) continue
            g.sortBy { it.x0 }; val ref = med(g.filter { it.n > 40 }.map { it.h }); val W = ArrayList<Pair<Box, HashSet<Int>>>()
            for (s in g) {
                val l = W.lastOrNull()
                if (l != null && s.x0 - l.first.x1 < ref * .42) { val q = l.first; q.x0 = min(q.x0, s.x0); q.y0 = min(q.y0, s.y0); q.x1 = max(q.x1, s.x1); q.y1 = max(q.y1, s.y1); l.second += s.id }
                else W += Box(0, s.x0, s.y0, s.x1, s.y1, 0) to hashSetOf(s.id)
            }
            val keep = W.filter { (q, _) -> q.w * q.h > .06 * hh * hh || q.y1 - q.y0 > .5 * hh }; if (keep.isEmpty()) continue
            val x0 = keep.minOf { it.first.x0 }; val y0 = keep.minOf { it.first.y0 }; val cw = keep.maxOf { it.first.x1 } - x0 + 1; val ch = keep.maxOf { it.first.y1 } - y0 + 1
            val ids = BooleanArray(all.size + 1); keep.forEach { k -> k.second.forEach { ids[it] = true } }
            out += Line(IntArray(cw * ch) { val i = (y0 + it / cw) * w + x0 + it % cw; if (ids[lab[i]]) ink[i] else 0 }, cw, ch, x0, y0)
        }
        return out
    }
}
