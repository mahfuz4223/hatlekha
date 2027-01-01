package hatlekha

import java.io.InputStream
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.*

/**
 * বাংলা হাতের লেখার OCR: পাতা, লাইন বা একটা শব্দের ছবি থেকে লেখা। কোনো লাইব্রেরি লাগে না।
 *
 *   val ocr = BanglaOcr(assets.open("bangla-ocr.bin"), assets.open("words.txt").bufferedReader().readLines())
 *   val text = ocr.page(gray, width, height)       // gray: 0 = কালো, 255 = সাদা (BanglaPage.kt লাগবে)
 *   val words = ocr.line(ink, width, height)       // ink: 0 = কাগজ, 255 = গাঢ় কালি; প্রতিটা শব্দ ও নিশ্চয়তা
 *
 * background thread-এ চালান।
 */
class BanglaOcr(model: InputStream, words: List<String>? = null) {
    class Result(val text: String, val confidence: Float)
    private class T(val w: FloatArray, val shape: IntArray)

    private val chars: String
    private val rows: Int
    private val t = HashMap<String, T>()
    private val lex: Map<String, Int>? = words?.withIndex()?.associate { (i, w) -> encode(w) to i }

    init {
        val b = ByteBuffer.wrap(model.use { it.readBytes() }).order(ByteOrder.LITTLE_ENDIAN)
        require(b.int == 0x31434f42) { "ভুল মডেল ফাইল" }
        val head = ByteArray(b.int).also { b.get(it) }.toString(Charsets.UTF_8)
        chars = Regex("\"chars\": \"((?:[^\"\\\\]|\\\\.)*)\"").find(head)!!.groupValues[1].replace("\\\"", "\"")
        rows = Regex("\"height\": (\\d+)").find(head)!!.groupValues[1].toInt()
        for (m in Regex("\"name\": \"([^\"]+)\", \"shape\": \\[([^\\]]+)\\]").findAll(head)) {
            val shape = m.groupValues[2].split(",").map { it.trim().toInt() }.toIntArray()
            val o = shape[0]; val per = shape.drop(1).fold(1, Int::times)
            val w = if (shape.size == 1) FloatArray(o) { b.float } else { val s = FloatArray(o) { b.float }; FloatArray(o * per) { b.get() * s[it / per] } }
            t[m.groupValues[1]] = T(w, shape)
        }
    }

    /** পুরো পাতা: ওপর থেকে নিচে, লাইন ধরে */
    fun page(gray: IntArray, w: Int, h: Int): String =
        BanglaPage.lines(BanglaPage.ink(gray, w, h), w, h).joinToString("\n") { l -> line(l.ink, l.w, l.h).joinToString(" ") { it.text } }

    fun line(ink: IntArray, w: Int, h: Int): List<Result> {
        val (x, tw) = fitLine(ink, w, h) ?: return emptyList()
        val out = ArrayList<Result>(); var q = ArrayList<FloatArray>(); val space = chars.indexOf(' ') + 1
        fun end() { if (q.isNotEmpty()) { val d = decode(q.toTypedArray()); if (d.text.isNotBlank()) out += Result(d.text.trim(), d.confidence) }; q = ArrayList() }
        for (z in logits(x, tw)) { var k = 0; for (i in z.indices) if (z[i] > z[k]) k = i; if (k == space) end() else q.add(z) }
        end(); return out
    }

    private fun conv(x: FloatArray, H: Int, W: Int, n: Int, ph: Int): FloatArray {
        val k = t["c$n.weight"]!!; val w = k.w; val bias = t["c$n.bias"]!!.w
        val (co, ci, kh) = k.shape; val oh = H - kh + 1 + 2 * ph
        val y = FloatArray(co * oh * W)
        for (o in 0 until co) for (r in 0 until oh) {
            val d = (o * oh + r) * W
            for (i in 0 until ci) for (a in 0 until kh) {
                val sr = r + a - ph
                if (sr < 0 || sr >= H) continue
                val s = (i * H + sr) * W; val q = ((o * ci + i) * kh + a) * 3
                val w0 = w[q]; val w1 = w[q + 1]; val w2 = w[q + 2]
                y[d] += w1 * x[s] + w2 * x[s + 1]
                for (c in 1 until W - 1) y[d + c] += w0 * x[s + c - 1] + w1 * x[s + c] + w2 * x[s + c + 1]
                y[d + W - 1] += w0 * x[s + W - 2] + w1 * x[s + W - 1]
            }
            for (c in d until d + W) { val z = y[c] + bias[o]; y[c] = if (z > 0f) z else 0f }
        }
        return y
    }

    private fun pool(x: FloatArray, C: Int, H: Int, W: Int, sw: Int): FloatArray {
        val oh = H / 2; val ow = W / sw; val y = FloatArray(C * oh * ow)
        for (c in 0 until C) for (r in 0 until oh) for (q in 0 until ow) {
            val p = (c * H + 2 * r) * W + q * sw
            var m = max(x[p], x[p + W])
            if (sw == 2) m = max(m, max(x[p + 1], x[p + W + 1]))
            y[(c * oh + r) * ow + q] = m
        }
        return y
    }

    private fun gru(x: FloatArray, len: Int, D: Int, l: Int, rev: Boolean): FloatArray {
        val e = "_l$l" + if (rev) "_reverse" else ""
        val wi = t["rnn.weight_ih$e"]!!.w; val wh = t["rnn.weight_hh$e"]!!.w; val bi = t["rnn.bias_ih$e"]!!.w; val bh = t["rnn.bias_hh$e"]!!.w
        val N = bi.size / 3; val y = FloatArray(len * N); var h = FloatArray(N); val a = FloatArray(3 * N); val b = FloatArray(3 * N)
        fun sg(z: Float) = 1f / (1f + exp(-z))
        for (k in 0 until len) {
            val s = if (rev) len - 1 - k else k
            for (i in 0 until 3 * N) {
                var u = bi[i]; var v = bh[i]
                for (j in 0 until D) u += wi[i * D + j] * x[s * D + j]
                for (j in 0 until N) v += wh[i * N + j] * h[j]
                a[i] = u; b[i] = v
            }
            val o = h
            h = FloatArray(N) { val r = sg(a[it] + b[it]); val z = sg(a[N + it] + b[N + it]); (1 - z) * tanh(a[2 * N + it] + r * b[2 * N + it]) + z * o[it] }
            h.copyInto(y, s * N)
        }
        return y
    }

    internal fun logits(img: FloatArray, width: Int): Array<FloatArray> {
        fun c(i: Int) = t["c$i.weight"]!!.shape[0]
        var w = width
        var x = pool(conv(img, rows, w, 0, 1), c(0), rows, w, 2); w /= 2
        x = pool(conv(x, rows / 2, w, 1, 1), c(1), rows / 2, w, 2); w /= 2
        x = conv(x, rows / 4, w, 2, 1); x = pool(conv(x, rows / 4, w, 3, 1), c(3), rows / 4, w, 1)
        x = conv(x, rows / 8, w, 4, 1); x = conv(x, rows / 8, w, 5, 1); x = conv(x, rows / 8, w, 6, 0)
        var D = c(6)
        var s = FloatArray(w * D) { x[(it % D) * w + it / D] }
        for (l in 0..1) {
            val f = gru(s, w, D, l, false); val b = gru(s, w, D, l, true); val N = f.size / w
            s = FloatArray(w * 2 * N) { val p = it / (2 * N); val q = it % (2 * N); if (q < N) f[p * N + q] else b[p * N + q - N] }
            D = 2 * N
        }
        val fw = t["fc.weight"]!!.w; val fb = t["fc.bias"]!!.w
        return Array(w) { p ->
            val z = FloatArray(fb.size) { k -> var u = fb[k]; for (j in 0 until D) u += fw[k * D + j] * s[p * D + j]; u }
            val m = z.max(); var e = 0.0; for (v in z) e += exp((v - m).toDouble())
            val n = (ln(e) + m).toFloat(); for (k in z.indices) z[k] -= n
            z
        }
    }

    internal fun decode(L: Array<FloatArray>, beam: Int = 12, useWords: Boolean = true): Result {
        val no = Double.NEGATIVE_INFINITY
        fun add(a: Double, b: Double) = if (a == no) b else if (b == no) a else max(a, b) + ln(1 + exp(-abs(a - b)))
        var B = mapOf("" to doubleArrayOf(0.0, no))
        for (z in L) {
            val top = (1 until z.size).filter { z[it] > -6f }
            val N = LinkedHashMap<String, DoubleArray>()
            fun put(s: String, i: Int, v: Double) { val e = N.getOrPut(s) { doubleArrayOf(no, no) }; e[i] = add(e[i], v) }
            for ((s, e) in B) {
                val tot = add(e[0], e[1]); put(s, 0, tot + z[0])
                val last = s.lastOrNull()
                for (k in top) {
                    val c = chars[k - 1]
                    if (c == last) { put(s, 1, e[1] + z[k]); put(s + c, 1, e[0] + z[k]) } else put(s + c, 1, tot + z[k])
                }
                if (last != null) { val k = chars.indexOf(last) + 1; if (z[k] <= -6f) put(s, 1, e[1] + z[k]) }
            }
            B = N.entries.sortedByDescending { add(it.value[0], it.value[1]) }.take(beam).associate { it.key to it.value }
        }
        var best = ""; var score = no; var prob = no
        for ((s, e) in B) {
            val p = add(e[0], e[1]); var q = p
            if (useWords && lex != null) {
                val m = s.trimStart('(', '"', '\'', '=', '+', ':', '৳').trimEnd('।', ',', '?', '!', '.', '/', '-', '(', ')', '%', ':', '=', '+', '৳', '"', '\'')
                val r = lex[m]
                if (m.isEmpty() || m[0] in '০'..'৯' || LATIN.matches(m)) q += LEX * .6 else if (r != null) q += LEX - RANK * log10(1.0 + r)
            }
            if (q > score) { best = s; score = q; prob = p }
        }
        return Result(decodeOrder(best), exp(min(0.0, prob)).toFloat())
    }

    private fun fitLine(ink: IntArray, w: Int, h: Int, maxW: Int = 1600): Pair<FloatArray, Int>? {
        val sum = IntArray(h); var t = 0
        for (y in 0 until h) { for (x in 0 until w) if (ink[y * w + x] > 60) t++; sum[y] = t }
        if (t < 20) return null
        var y0 = sum.indexOfFirst { it >= t * .004 }; var y1 = sum.indexOfFirst { it >= t * .996 }
        val p = max(1, ((y1 - y0) * .06).toInt()); y0 = max(0, y0 - p); y1 = min(h, y1 + p + 1)
        var x0 = w; var x1 = -1
        for (y in y0 until y1) for (x in 0 until w) if (ink[y * w + x] > 60) { x0 = min(x0, x); x1 = max(x1, x) }
        if (x1 < 0) return null
        val cw = x1 - x0 + 1; val ch = y1 - y0; val s = min((rows - 4.0) / ch, (maxW - 8.0) / cw)
        val nw = max(2, (cw * s).toInt()); val nh = max(2, (ch * s).toInt()); val W = ((nw + 15) / 4 * 4).coerceIn(64, maxW)
        val o = FloatArray(rows * W); val oy = (rows - nh) / 2; val fx = cw.toDouble() / nw; val fy = ch.toDouble() / nh
        fun g(y: Int, x: Int) = ink[(y0 + min(ch - 1, y)) * w + x0 + min(cw - 1, x)]
        for (r in 0 until nh) for (c in 0 until nw) {
            var v = 0.0
            if (nh < ch) {
                val ya = r * fy; val yb = ya + fy; val xa = c * fx; val xb = xa + fx; var n = 0.0
                var y = floor(ya).toInt()
                while (y < yb - 1e-6 && y < ch) {
                    val wy = min(y + 1.0, yb) - max(y.toDouble(), ya); var x = floor(xa).toInt()
                    while (x < xb - 1e-6 && x < cw) { val q = wy * (min(x + 1.0, xb) - max(x.toDouble(), xa)); v += q * g(y, x); n += q; x++ }
                    y++
                }
                v /= n
            } else {
                val sy = ((r + .5) * fy - .5).coerceIn(0.0, ch - 1.0); val sx = ((c + .5) * fx - .5).coerceIn(0.0, cw - 1.0)
                val a = sy.toInt(); val b = sx.toInt(); val dy = sy - a; val dx = sx - b
                v = (g(a, b) * (1 - dx) + g(a, b + 1) * dx) * (1 - dy) + (g(a + 1, b) * (1 - dx) + g(a + 1, b + 1) * dx) * dy
            }
            o[(oy + r) * W + 4 + c] = (v / 255).toFloat()
        }
        return o to W
    }

    companion object {
        private const val LEX = 6.0
        private const val RANK = 0.3
        private val LATIN = Regex("[A-Za-z0-9&@]+")
        private const val CONS = "(?:[\u0995-\u09b9\u09dc\u09dd\u09df]\u09cd)*[\u0995-\u09b9\u09dc\u09dd\u09df]"
        private val ENC = Regex("($CONS)([\u09bf\u09c7\u09c8])")
        private val DEC = Regex("([\u09bf\u09c7\u09c8])($CONS)")
        internal fun encode(t: String) = ENC.replace(
            t.replace("\u09a1\u09bc", "\u09dc").replace("\u09a2\u09bc", "\u09dd").replace("\u09af\u09bc", "\u09df").replace("\u09cb", "\u09c7\u09be").replace("\u09cc", "\u09c7\u09d7"), "\$2\$1")
        internal fun decodeOrder(t: String) = DEC.replace(t, "\$2\$1").replace("\u09c7\u09be", "\u09cb").replace("\u09c7\u09d7", "\u09cc")
    }
}
