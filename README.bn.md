# হাতলেখা · HatLekha

হাতে লেখা বাংলার ছবি থেকে টাইপ করা লেখা। Android, Python, ব্রাউজার, Node ও যেকোনো JVM-এ চলে, ইন্টারনেট ছাড়াই। মডেল মাত্র ২.১ MB।

[Read in English](README.md)

- **ছোট:** মডেল ২.১ MB, শব্দতালিকাসহ প্রায় ৪.৪ MB।
- **গোপনীয়:** ছবি ডিভাইসের বাইরে যায় না।
- **হালকা:** JavaScript ও Kotlin সংস্করণে কোনো লাইব্রেরি লাগে না।
- **পুরো পাতা পড়ে:** লাইন খুঁজে ওপর থেকে নিচে সাজিয়ে লেখা দেয়।

> অবস্থা: beta (0.4.0)। গুরুত্বপূর্ণ কাজে ফল মিলিয়ে নিন।

## কতটা ঠিক পড়ে

যাঁদের লেখা ট্রেনিংয়ে ছিল না, তাঁদের লেখায় মাপা।

| পরীক্ষা | শব্দ ঠিক | অক্ষর ভুল |
|---|---|---|
| ৪০টা পুরো পাতা | **৮৯.৪%** | ৬.৫% |
| ১,০০০টা আলাদা শব্দ | **৯২.৮%** | দেওয়া হয়নি |
| ৪৫৭ জনের ফোনে তোলা ৪৭৭টা ছবি | **৮৫.৮%** | ৬.০% |

ওপরের ফল JavaScript সংস্করণের। একই ১,০০০ শব্দে তিন সংস্করণ প্রায় সমান:

| JavaScript | Python | Kotlin |
|---|---|---|
| ৯২.৮% | ৯২.৭% | ৯২.৯% |

পুরো পাতায় Python ও Kotlin-এর ফল কম হতে পারে। বাঁকা লাইন সোজা করা আর পাশের শব্দ মিলিয়ে দেখা এখন শুধু JavaScript-এ আছে।

শব্দতালিকার কিছু সেটিং এই পরীক্ষাগুলো দেখেই ঠিক করা, তাই আসল ব্যবহারে ফল একটু কম হতে পারে। কঠিন পাতায় ফল অনেক কমে: তিনটা নমুনা পাতার একটায় প্রায় ৪২% এসেছে। আগের এক সংস্করণ সম্পূর্ণ অন্য উৎসের পাতায় প্রায় ৭০% পেয়েছিল।

### গতি

প্রায় ১৬০ শব্দের একটা পাতা, একটা সার্ভার CPU-তে, মডেল খোলার সময়সহ:

| Python (ONNX) | Kotlin (JVM) | JavaScript |
|---|---|---|
| ১.৩ সেকেন্ড | ৯ সেকেন্ড | ১৩ সেকেন্ড |

ফোনে গতি এখনো মাপা হয়নি। background thread বা Web Worker-এ চালান।

## কোথায় ব্যবহার করবেন

| যা বানাচ্ছেন | যা নেবেন |
|---|---|
| Android অ্যাপ | [Android](#android) |
| স্ক্রিপ্ট, সার্ভার বা ডেটার কাজ | [Python](#python) |
| ওয়েবসাইট | [ব্রাউজার](#ব্রাউজারে-javascript) |
| Node সার্ভার বা Electron অ্যাপ | [Node](#node-এ-javascript) |
| Kotlin ডেস্কটপ বা সার্ভার অ্যাপ | [Kotlin](#kotlin-jvm) |
| iOS, Flutter, C++, C#, Rust | [ONNX মডেল](#অন্য-ভাষা-onnx) |

যেমন: খাতা, চিঠি বা ফর্ম টাইপ করা, নোটের অ্যাপ, পুরোনো হাতের লেখার সংগ্রহে খোঁজার ব্যবস্থা।

## ফাইল নামানো

```bash
git clone https://github.com/mahfuz4223/hatlekha
cd hatlekha
```

## Android

1. এই তিনটা ফাইল অ্যাপের কোডের ফোল্ডারে কপি করুন, যেমন `app/src/main/java/hatlekha/`:
   - `kotlin/BanglaOcr.kt`
   - `kotlin/BanglaPage.kt`
   - `android/HatLekhaAndroid.kt`
2. `models/bangla-ocr.bin` ও `models/words.txt` রাখুন `app/src/main/assets/`-এ।
3. ছবি পড়ান:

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

OCR-এর জন্য আলাদা Gradle dependency, ইন্টারনেট permission বা NDK লাগে না। উদাহরণে AndroidX ViewModel ও coroutines ব্যবহার করা হয়েছে।

ক্যামেরার ছবি অনেক সময় ঘোরানো থাকে (EXIF)। `read`-এ দেওয়ার আগে সোজা করে নিন।

## Python

Python 3.9 বা নতুন লাগবে।

```bash
pip install .
hatlekha page.jpg
```

```python
from hatlekha import BanglaOCR

ocr = BanglaOCR()              # load once
print(ocr.page("page.jpg"))    # path, or a greyscale numpy array
```

প্রতিটা শব্দ ও নিশ্চয়তা আলাদা করে পেতে:

```python
import cv2
from hatlekha import BanglaOCR, ink, lines

ocr = BanglaOCR()
gray = cv2.imread("page.jpg", cv2.IMREAD_GRAYSCALE)
for line in lines(ink(gray)):
    for word, confidence in ocr.line(line):
        print(word, round(confidence, 2))
```

## Node-এ JavaScript

HatLekha সাদা-কালো পিক্সেল নেয়, তাই ছবি খুলতে যেকোনো লাইব্রেরি নিন। এখানে `sharp`:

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

## ব্রাউজারে JavaScript

সাইটের সাথে `js/` ও `models/` ফোল্ডার রাখুন।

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

আসল সাইটে Web Worker-এ চালান, তাহলে পেজ আটকাবে না। `demo/`-তে এর উদাহরণ আছে, আঙুলে লিখেও দেখা যায়:

```bash
python -m http.server 8000     # then open http://localhost:8000/demo/
```

Demo পোস্টার ও সাইনবোর্ডও পড়তে পারে (পরীক্ষামূলক, মাত্র ৭টা ছবিতে দেখা)।

## Kotlin (JVM)

`kotlin/BanglaOcr.kt` ও `kotlin/BanglaPage.kt` প্রজেক্টে যোগ করুন। আর কিছু লাগে না।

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

বড় ছবি আগে লম্বা দিকে প্রায় ১,৮০০ পিক্সেলে ছোট করে নিন।

## অন্য ভাষা (ONNX)

ONNX Runtime দিয়ে `models/bangla-ocr.onnx` চালান।

- **ইনপুট** `image`: float32, `n x 1 x 48 x width`, মান 0 থেকে 1, কালো পটে সাদা কালি, প্রতি ছবিতে এক লাইন।
- **আউটপুট:** CTC logits। ক্লাস 0 ফাঁকা, বাকিগুলো `python/hatlekha/ocr.py`-এর `CH` তালিকার ক্রমে।

লাইন খোঁজা ও ফল পড়ার ধাপও ওই ফাইলে আছে। মডেল ি, ে, ৈ ব্যঞ্জনের আগে লেখে, তাই শেষে ওই ফাইলের `dec` চালাতে হয়।

## ভালো ফলের জন্য

- দিনের আলোয় ঠিক ওপর থেকে ছবি তুলুন।
- শুধু লেখার অংশ রাখুন, টেবিল বা পাতার কিনারা বাদ দিন।
- সাদা কাগজে গাঢ় কালি সবচেয়ে ভালো।

## সীমাবদ্ধতা

- শুধু বাংলা পড়ে, ইংরেজি পড়ে না।
- দাগটানা কাগজ, কাটাকাটি আর খুব প্যাঁচানো লেখায় দুর্বল।
- অচেনা নাম কাছাকাছি চেনা শব্দে বদলে যেতে পারে। চিকিৎসা, আইন বা টাকার কাগজ মানুষ দিয়ে মিলিয়ে নিন।

## লাইসেন্স

কোড ও OCR মডেল: [Apache 2.0](LICENSE)। শব্দতালিকার ফাইলগুলো CC BY-SA 4.0। অ্যাপে মডেল দিলে সাথে [NOTICE](NOTICE) রাখুন।
