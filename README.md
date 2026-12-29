# HatLekha · হাতলেখা

Turn photos of handwritten Bangla into typed text. HatLekha runs fully offline on Android, in Python, in the browser, in Node and on any JVM. The model is 2.1 MB.

[বাংলায় পড়ুন](README.bn.md)

- **Small:** 2.1 MB model, about 4.4 MB with the word lists.
- **Private:** the photo never leaves the device.
- **Light:** the JavaScript and Kotlin versions have no dependencies.
- **Whole pages:** it finds the lines, reads them and returns the text in order.

> Status: beta (0.4.0). Check the output before you rely on it.

## Accuracy

Measured on handwriting from people whose writing was not used in training.

| Test | Words correct | Character error |
|---|---|---|
| 40 full pages | **89.4%** | 6.5% |
| 1,000 single words | **92.8%** | not listed |
| 477 phone photos from 457 people | **85.8%** | 6.0% |

The table is for the JavaScript version. On the same 1,000 words, all three versions are nearly equal:

| JavaScript | Python | Kotlin |
|---|---|---|
| 92.8% | 92.7% | 92.9% |

On full pages, Python and Kotlin can score lower than JavaScript, because only JavaScript straightens slanted lines and uses neighbouring words.

Some word-list settings were tuned on these tests, so expect slightly lower results in real use. Hard pages can score far lower: in a check of three sample pages, one came out at about 42%. An earlier version scored about 70% on pages from a completely different source.

### Speed

One full page of about 160 words, on one server CPU, including start-up:

| Python (ONNX) | Kotlin (JVM) | JavaScript |
|---|---|---|
| 1.3 s | 9 s | 13 s |

Phone speed has not been measured yet. Run it on a background thread or Web Worker.

## Where you can use it

| You are building | Use |
|---|---|
| Android app | [Android](#android) |
| Script, server or data pipeline | [Python](#python) |
| Website or web app | [Browser](#javascript-in-the-browser) |
| Node server or Electron app | [Node](#javascript-in-node) |
| Kotlin desktop or server app | [Kotlin](#kotlin-on-the-jvm) |
| iOS, Flutter, C++, C#, Rust | [ONNX model](#other-languages-onnx) |

Good fits: typing up notebooks, letters and forms, note-taking apps, and making handwritten archives searchable.

## Get the files

```bash
git clone https://github.com/mahfuz4223/hatlekha
cd hatlekha
```

## Android

1. Copy these files into your app's source folder, for example `app/src/main/java/hatlekha/`:
   - `kotlin/BanglaOcr.kt`
   - `kotlin/BanglaPage.kt`
   - `android/HatLekhaAndroid.kt`
2. Copy `models/bangla-ocr.bin` and `models/words.txt` into `app/src/main/assets/`.
3. Read a photo:

```kotlin
import hatlekha.HatLekhaAndroid

class NotesViewModel(app: Application) : AndroidViewModel(app) {
    private val ocr by lazy { HatLekhaAndroid(getApplication()) }   // load once
    val text = MutableLiveData<String>()

    fun read(photo: Bitmap) = viewModelScope.launch(Dispatchers.Default) {
        text.postValue(ocr.read(photo))
    }
}
```

No Gradle dependency, internet permission or NDK is needed for the OCR itself. The example uses the usual AndroidX ViewModel and coroutines libraries.

Camera photos often store their rotation in EXIF. Turn the bitmap upright before calling `read`.

## Python

Needs Python 3.9 or newer.

```bash
pip install .
hatlekha page.jpg
```

```python
from hatlekha import BanglaOCR

ocr = BanglaOCR()              # load once
print(ocr.page("page.jpg"))    # path, or a greyscale numpy array
```

To get each word with its confidence:

```python
import cv2
from hatlekha import BanglaOCR, ink, lines

ocr = BanglaOCR()
gray = cv2.imread("page.jpg", cv2.IMREAD_GRAYSCALE)
for line in lines(ink(gray)):
    for word, confidence in ocr.line(line):
        print(word, round(confidence, 2))
```

## JavaScript in Node

HatLekha takes greyscale pixels, so use any image library to open the file. This example uses `sharp`:

```bash
npm install /path/to/hatlekha sharp
```

```js
const sharp = require('sharp');
const { load, readPage } = require('hatlekha');

async function main() {
  const { data, info } = await sharp('page.jpg').rotate()
    .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
    .flatten({ background: '#fff' }).toColourspace('b-w').raw()
    .toBuffer({ resolveWithObject: true });

  const ocr = load();          // load once
  console.log(readPage(ocr, data, info.width, info.height));

  // or each word with its confidence:
  // readLines(ocr, data, info.width, info.height) -> [[{ text, confidence }, ...], ...]
}
main();
```

## JavaScript in the browser

Serve the `js/` and `models/` folders with your site.

```html
<input type="file" id="photo" accept="image/*">
<pre id="out"></pre>
<script src="js/bangla-ocr.js"></script>
<script src="js/bangla-page.js"></script>
<script>
const get = f => fetch('models/' + f);
const ready = Promise.all([
  get('bangla-ocr.bin').then(r => r.arrayBuffer()),
  get('words.txt').then(r => r.text()),
  get('pairs.bin').then(r => r.arrayBuffer()),
]).then(([model, words, pairs]) => new BanglaOCR(model, words.split('\n'), pairs));

document.getElementById('photo').onchange = async e => {
  const ocr = await ready, img = await createImageBitmap(e.target.files[0]);
  const s = Math.min(1, 1600 / Math.max(img.width, img.height));
  const w = Math.round(img.width * s), h = Math.round(img.height * s);
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d');
  c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.drawImage(img, 0, 0, w, h);
  const d = c.getImageData(0, 0, w, h).data, gray = new Uint8Array(w * h);
  for (let i = 0; i < gray.length; i++) gray[i] = (d[4 * i] * 77 + d[4 * i + 1] * 150 + d[4 * i + 2] * 29) >> 8;

  const ink = BanglaPage.ink(gray, w, h), { lab, lines } = BanglaPage.words(ink, w, h);
  document.getElementById('out').textContent = lines.map(l => {
    const crop = BanglaPage.lineCrop(ink, lab, w, l);
    return ocr.line(crop.ink, crop.w, crop.h).map(r => r.text).join(' ');
  }).join('\n');
};
</script>
```

For a real site, run it in a Web Worker so the page stays responsive. `demo/` shows how, and also lets you write with a finger:

```bash
python -m http.server 8000     # then open http://localhost:8000/demo/
```

The demo can also read posters and signs (experimental, tried on only 7 images).

## Kotlin on the JVM

Add `kotlin/BanglaOcr.kt` and `kotlin/BanglaPage.kt` to your project. No other library is needed.

```kotlin
import hatlekha.BanglaOcr
import java.io.File
import javax.imageio.ImageIO

fun main() {
    val ocr = BanglaOcr(File("models/bangla-ocr.bin").inputStream(), File("models/words.txt").readLines())

    val img = ImageIO.read(File("page.jpg"))
    val gray = IntArray(img.width * img.height) {
        val p = img.getRGB(it % img.width, it / img.width)
        ((p shr 16 and 255) * 77 + (p shr 8 and 255) * 150 + (p and 255) * 29) shr 8
    }
    println(ocr.page(gray, img.width, img.height))
}
```

Scale large photos down to about 1,800 pixels on the long side first.

## Other languages (ONNX)

Use `models/bangla-ocr.onnx` with ONNX Runtime.

- **Input** `image`: float32, `n x 1 x 48 x width`, values 0 to 1, white ink on black, one text line per image.
- **Output:** CTC logits. Class 0 is blank and the rest follow the character list `CH` in `python/hatlekha/ocr.py`.

That file also has the line finding and decoding steps to port. The model writes the vowel signs ি, ে and ৈ before their consonant, so apply its `dec` function to the result.

## Tips for better results

- Take the photo in daylight, straight from above.
- Crop to the writing and leave out the table and page edges.
- Dark ink on plain paper works best.

## Limits

- Bangla only. It does not read English.
- Weak on ruled paper, crossed-out words and very cursive writing.
- An unfamiliar name can be replaced by a similar known word. Have a person check medical, legal or financial papers.

## Files

| Folder | What is inside |
|---|---|
| `models/` | OCR model (`.bin`, `.onnx`), word list, word pairs, text finder |
| `python/` `js/` `kotlin/` `android/` | One implementation per platform |
| `demo/` | Web demo that runs in the browser |
| `tests/` | Quick checks |

## License

Code and OCR model: [Apache 2.0](LICENSE). The word-list files are CC BY-SA 4.0. If you ship the models in your app, include [NOTICE](NOTICE).
