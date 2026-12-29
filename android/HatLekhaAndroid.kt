package hatlekha

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import kotlin.math.max

/** Android wrapper. Create once, keep it, and call read() off the main thread. */
class HatLekhaAndroid(context: Context) {
    private val ocr = BanglaOcr(
        context.assets.open("bangla-ocr.bin"),
        context.assets.open("words.txt").bufferedReader().use { it.readLines() }
    )

    /** Reads a whole page. The bitmap must already be upright. */
    fun read(photo: Bitmap): String {
        val k = minOf(1f, 1800f / max(photo.width, photo.height))
        val w = max(1, (photo.width * k).toInt()); val h = max(1, (photo.height * k).toInt())
        val soft = if (photo.config == Bitmap.Config.ARGB_8888) photo else photo.copy(Bitmap.Config.ARGB_8888, false)
        val small = Bitmap.createScaledBitmap(soft, w, h, true)
        val page = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        Canvas(page).apply { drawColor(Color.WHITE); drawBitmap(small, 0f, 0f, null) }
        val px = IntArray(w * h).also { page.getPixels(it, 0, w, 0, 0, w, h) }
        for (i in px.indices) { val p = px[i]; px[i] = ((p shr 16 and 255) * 77 + (p shr 8 and 255) * 150 + (p and 255) * 29) shr 8 }
        return ocr.page(px, w, h)
    }
}
