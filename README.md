<div align="center">

# হাতলেখা · HatLekha

**A small, free Bangla handwriting OCR built to run directly on Android.**

2.1 MB · no internet · no API key · also for web, Python and Kotlin

![License](https://img.shields.io/badge/license-Apache--2.0-1f4fa3)
![Model size](https://img.shields.io/badge/model-2.1_MB-1f4fa3)
![Status](https://img.shields.io/badge/status-beta-d8344a)
[![Hugging Face](https://img.shields.io/badge/Hugging_Face-model-ffd21e)](https://huggingface.co/mahfuz4223/hatlekha)

[Why](#why-we-built-it) · [Samples](#samples) · [Install](#install) · [Accuracy](#accuracy) · [Platforms](#use-it-in-your-project) · [Limits](#limits) · [বাংলায় পড়ুন](README.bn.md)

</div>

![A photo of handwritten Bangla on the left and the text HatLekha read from it on the right](docs/sample-1.png)

## Why we built it

**To put Bangla handwriting reading directly on an ordinary Android phone, free.**

We looked for a model we could simply drop into an Android app, and kept hitting the same walls:

| Option | The problem on a phone |
|---|---|
| Large AI models | Most Bangla ones we found are hundreds of MB to several GB, too heavy to ship inside an app |
| Cloud OCR services | Need internet, send the photo to a server, and charge after a free limit |
| Google ML Kit, on-device | [Text recognition v2](https://developers.google.com/ml-kit/vision/text-recognition/v2) covers Latin, Chinese, Devanagari, Japanese and Korean, but not the Bangla script |
| **HatLekha** | **2.1 MB, works offline, free and open source** |

So we built a small one. The model is trained for one job, reading handwritten Bangla, and everything else was kept out to keep it light. You can bundle it in your app, and your users never need an account, an API key or a connection.

Large models can do things HatLekha cannot, such as reading mixed layouts or long English text. We have not compared accuracy with them. Choose HatLekha when size, cost or privacy matters most.

<sub>Checked in December 2026.</sub>

## Who it is for

HatLekha is a building block for developers, not a finished app.

| You are | What you can build |
|---|---|
| Android developer | Handwriting input for notes, forms or study apps, fully on the phone |
| Web developer | Reading handwriting in the browser, with no upload to a server |
| Python developer | Batch reading of scanned pages, data pipelines, back-end services |
| Researcher | Experiments on top of a small, open baseline |

## What you get

- **Small.** 2.1 MB model, about 4.5 MB with the word lists.
- **Private.** The photo never leaves the device.
- **No dependencies** in the JavaScript and Kotlin versions.
- **Whole pages.** It finds the lines and returns the text in order.

## Samples

Real output from the JavaScript version, not edited. Mistakes are underlined in red.

![Second sample: handwriting on the left, output on the right, with five mistakes underlined](docs/sample-2.png)

The first sample at the top, which has an English name in the last line, came out with no mistakes. These pages are fairly neat. Slanted, crowded pages come out worse, as [Accuracy](#accuracy) explains.

## Install

| Platform | How |
|---|---|
| Python | `pip install git+https://github.com/mahfuz4223/hatlekha` |
| Node | `npm install github:mahfuz4223/hatlekha` |
| Android | Unzip [`hatlekha-android.zip`](packages/hatlekha-android.zip) into your `app/` folder, see [Android](#android) |
| Browser | Unzip [`hatlekha-web.zip`](packages/hatlekha-web.zip) into your site and open `example.html` through a web server, see [Browser](#javascript-in-the-browser) |
| Other | Use `models/bangla-ocr.onnx`, see [ONNX](#other-languages-onnx) |

The model files are also on [Hugging Face](https://huggingface.co/mahfuz4223/hatlekha). To get everything, run `git clone https://github.com/mahfuz4223/hatlekha`.

Then read your first page:

```bash
hatlekha page.jpg              # Python command line
```

The full code for each platform is [below](#use-it-in-your-project).

## Accuracy

Measured on handwriting from people whose writing was not used in training.

| Test | Words correct | Character error |
|---|---|---|
| 40 full pages | **90.0%** | 5.0% |
| 1,000 single words | **93.3%** | 2.2% |
| 477 phone photos from 457 people | **85.9%** | 6.1% |
| English words inside Bangla pages | **84.6%** (77 of 91) | not listed |

The first three rows count Bangla words. Compared with v0.4.1, pages and single words went up (from 89.3% and 92.8%) and phone photos stayed about the same (from 86.0%).

The table is for the JavaScript version. On the same 1,000 words, all three versions are nearly equal:

| JavaScript | Python | Kotlin |
|---|---|---|
| 93.3% | 93.5% | 93.4% |

On full pages, Python and Kotlin can score lower than JavaScript, because only JavaScript straightens slanted lines and uses neighbouring words.

Some word-list settings were tuned on these tests, so expect slightly lower results in real use. Hard pages can score far lower: in a check of three sample pages, one came out at about 45%. An earlier version scored about 70% on pages from a completely different source.

### Speed

One full page of about 160 words, on one server CPU, including start-up:

| Python (ONNX) | Kotlin (JVM) | JavaScript |
|---|---|---|
| 1.3 s | 9 s | 13 s |

On a real phone it is slower. With v0.4.1, which has a network of the same size, a Xiaomi 24115RA8EC (Android 16) took 15 to 25 seconds for a full page and about 1 second to load. Run it on a background thread or Web Worker.

## Use it in your project

| You are building | Use |
|---|---|
| Android app | [Android](#android) |
| Script, server or data pipeline | [Python](#python) |
| Website or web app | [Browser](#javascript-in-the-browser) |
| Node server or Electron app | [Node](#javascript-in-node) |
| Kotlin desktop or server app | [Kotlin](#kotlin-on-the-jvm) |
| iOS, Flutter, C++, C#, Rust | [ONNX model](#other-languages-onnx) |

### Android

1. Unzip [`hatlekha-android.zip`](packages/hatlekha-android.zip) into your project's `app/` folder. It adds three Kotlin files under `src/main/java/hatlekha/`, and the model and word list under `src/main/assets/`.
2. Read a photo:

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

### Python

Needs Python 3.9 or newer.

```bash
pip install git+https://github.com/mahfuz4223/hatlekha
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

### JavaScript in Node

HatLekha takes greyscale pixels, so use any image library to open the file. This example uses `sharp`:

```bash
npm install github:mahfuz4223/hatlekha sharp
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

### JavaScript in the browser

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
]).then(([model, words, pairs]) => new BanglaOCR(model, words.split(/\r?\n/), pairs));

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

For a real site, run it in a Web Worker so the page stays responsive. [`demo/worker.js`](demo/worker.js) shows how.

### Kotlin on the JVM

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

### Other languages (ONNX)

Use `models/bangla-ocr.onnx` with ONNX Runtime.

- **Input** `image`: float32, `n x 1 x 48 x width`, values 0 to 1, white ink on black, one text line per image.
- **Output:** CTC logits. Class 0 is blank and the rest follow the character list `CH` in `python/hatlekha/ocr.py`.

That file also has the line finding and decoding steps to port. The model writes the vowel signs ি, ে and ৈ before their consonant, so apply its `dec` function to the result.

## Tips for better results

- Take the photo in daylight, straight from above.
- Crop to the writing and leave out the table and page edges.
- Dark ink on plain paper works best.

## Limits

- English works best as a few words inside Bangla text. Writing that is only in English comes out much worse: about 58% of words correct on our test lines.
- Weak on ruled paper, crossed-out words and very cursive writing.
- An unfamiliar name can be replaced by a similar known word. Have a person check medical, legal or financial papers.

## Files

| Folder | What is inside |
|---|---|
| `models/` | OCR model (`.bin`, `.onnx`), word list, word pairs, text finder |
| `python/` `js/` `kotlin/` `android/` | One implementation per platform |
| `packages/` | Ready-made zips for Android and the browser |
| `demo/` | Web demo that runs in the browser |
| `tests/` | Quick checks |
| `docs/` | Sample images |

## Contributing

Found a page it reads badly? Open an issue with the photo and the correct text, as long as the photo is yours to share and has no private details.

## Credits

Created by [MD. Mahfuz Ahmed](https://github.com/mahfuz4223). Built with help from Claude on the code and the repository.

## License

Code and OCR model: [Apache 2.0](LICENSE). The word-list files are CC BY-SA 4.0. If you ship the models in your app, include [NOTICE](NOTICE). Sample image credits are there too.
