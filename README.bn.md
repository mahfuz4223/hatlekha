<div align="center">

# হাতলেখা · HatLekha

**ছোট, ফ্রি বাংলা হাতের লেখার OCR, সরাসরি Android-এ চালানোর জন্য বানানো।**

২.১ MB · ইন্টারনেট লাগে না · API key লাগে না · ওয়েব, Python ও Kotlin-এও চলে

![License](https://img.shields.io/badge/license-Apache--2.0-1f4fa3)
![Model size](https://img.shields.io/badge/model-2.1_MB-1f4fa3)
![Status](https://img.shields.io/badge/status-beta-d8344a)
[![Hugging Face](https://img.shields.io/badge/Hugging_Face-model-ffd21e)](https://huggingface.co/mahfuz4223/hatlekha)

[কেন](#কেন-বানালাম) · [নমুনা](#নমুনা) · [ইনস্টল](#ইনস্টল) · [কতটা ঠিক পড়ে](#কতটা-ঠিক-পড়ে) · [সীমাবদ্ধতা](#সীমাবদ্ধতা) · [Read in English](README.md)

</div>

![বাঁয়ে হাতের লেখার ছবি, ডানে হাতলেখার পড়া লেখা](docs/sample-1.png)

## কেন বানালাম

**সাধারণ Android ফোনেই যেন সরাসরি, বিনা খরচে বাংলা হাতের লেখা পড়া যায়।**

Android অ্যাপে সহজে বসানো যায়, এমন মডেল খুঁজতে গিয়ে বারবার একই বাধা পেয়েছি:

| উপায় | ফোনে যে সমস্যা |
|---|---|
| বড় AI মডেল | বাংলার যেগুলো পেয়েছি তার বেশির ভাগ কয়েকশ MB থেকে কয়েক GB, অ্যাপের ভেতরে দেওয়ার জন্য খুব ভারী |
| ক্লাউড OCR | ইন্টারনেট লাগে, ছবি সার্ভারে যায়, ফ্রি সীমার পর টাকা লাগে |
| Google ML Kit (ফোনে চলে) | [Text recognition v2](https://developers.google.com/ml-kit/vision/text-recognition/v2) ল্যাটিন, চীনা, দেবনাগরী, জাপানি ও কোরিয়ান পড়ে, বাংলা লিপি নেই |
| **হাতলেখা** | **২.১ MB, ইন্টারনেট ছাড়া চলে, ফ্রি ও ওপেন সোর্স** |

তাই আমরা একটা ছোট মডেল বানিয়েছি। এর কাজ একটাই, হাতে লেখা বাংলা পড়া। হালকা রাখতে বাকি সব বাদ দিয়েছি। মডেলটা অ্যাপের ভেতরেই দিয়ে দেওয়া যায়, ব্যবহারকারীর অ্যাকাউন্ট, API key বা ইন্টারনেট কিছুই লাগে না।

বড় মডেল এমন কিছু পারে যা হাতলেখা পারে না, যেমন জটিল সাজের পাতা বা লম্বা ইংরেজি লেখা পড়া। তাদের সাথে কতটা ঠিক পড়ে, সেই তুলনা আমরা করিনি। আকার, খরচ বা গোপনীয়তা যেখানে সবচেয়ে জরুরি, সেখানে হাতলেখা নিন।

<sub>ডিসেম্বর ২০২৬-এ যাচাই করা।</sub>

## কাদের জন্য

হাতলেখা ডেভেলপারদের জন্য, তৈরি কোনো অ্যাপ নয়।

| আপনি | যা বানাতে পারবেন |
|---|---|
| Android ডেভেলপার | নোট, ফর্ম বা পড়ার অ্যাপে হাতের লেখা পড়া, পুরোটা ফোনেই |
| ওয়েব ডেভেলপার | ব্রাউজারেই হাতের লেখা পড়া, সার্ভারে ছবি না পাঠিয়ে |
| Python ডেভেলপার | একসাথে অনেক স্ক্যান করা পাতা পড়া, ডেটার কাজ, সার্ভার |
| গবেষক | একটা ছোট, খোলা মডেল থেকে নতুন পরীক্ষা |

## কী পাবেন

- **ছোট:** মডেল ২.১ MB, শব্দতালিকাসহ প্রায় ৪.৫ MB।
- **গোপনীয়:** ছবি ডিভাইসের বাইরে যায় না।
- **লাইব্রেরি লাগে না** JavaScript ও Kotlin সংস্করণে।
- **পুরো পাতা পড়ে:** লাইন খুঁজে সাজিয়ে লেখা দেয়।

## নমুনা

JavaScript সংস্করণের আসল ফল, হাতে বদলানো হয়নি। ভুল শব্দে লাল দাগ দেওয়া।

![দ্বিতীয় নমুনা: বাঁয়ে হাতের লেখা, ডানে ফল, পাঁচটা ভুলে লাল দাগ](docs/sample-2.png)

ওপরের প্রথম নমুনার শেষ লাইনে একটা ইংরেজি নাম আছে, সেখানে কোনো ভুল হয়নি। এই পাতাগুলো বেশ পরিষ্কার। বাঁকা ও ঘিঞ্জি লেখায় ফল খারাপ হয়, বিস্তারিত [এখানে](#কতটা-ঠিক-পড়ে)।

## ইনস্টল

| প্ল্যাটফর্ম | যা করবেন |
|---|---|
| Python | `pip install git+https://github.com/mahfuz4223/hatlekha` |
| Node | `npm install github:mahfuz4223/hatlekha` |
| Android | প্রজেক্টের `app/` ফোল্ডারে [`hatlekha-android.zip`](packages/hatlekha-android.zip) unzip করুন, দেখুন [Android](#android) |
| ব্রাউজার | সাইটে [`hatlekha-web.zip`](packages/hatlekha-web.zip) unzip করে ওয়েব সার্ভার দিয়ে `example.html` খুলুন, দেখুন [ব্রাউজার](#ব্রাউজারে-javascript) |
| অন্য ভাষা | `models/bangla-ocr.onnx` ব্যবহার করুন, দেখুন [ONNX](#অন্য-ভাষা-onnx) |

মডেল ফাইলগুলো [Hugging Face](https://huggingface.co/mahfuz4223/hatlekha)-এও আছে। সব একসাথে পেতে `git clone https://github.com/mahfuz4223/hatlekha` চালান।

তারপর প্রথম পাতা পড়ান:

```bash
hatlekha page.jpg              # Python command line
```

প্রতিটা প্ল্যাটফর্মের পুরো কোড [নিচে](#নিজের-প্রজেক্টে-ব্যবহার)।

## কতটা ঠিক পড়ে

যাঁদের লেখা ট্রেনিংয়ে ছিল না, তাঁদের লেখায় মাপা।

| পরীক্ষা | শব্দ ঠিক | অক্ষর ভুল |
|---|---|---|
| ৪০টা পুরো পাতা | **৯০.০%** | ৫.০% |
| ১,০০০টা আলাদা শব্দ | **৯৩.৩%** | ২.২% |
| ৪৫৭ জনের ফোনে তোলা ৪৭৭টা ছবি | **৮৫.৯%** | ৬.১% |
| বাংলা পাতার ভেতরের ইংরেজি শব্দ | **৮৪.৬%** (৯১টার ৭৭টা) | দেওয়া হয়নি |

প্রথম তিন সারিতে বাংলা শব্দ গোনা হয়েছে। v0.4.1-এর তুলনায় পাতা ও আলাদা শব্দে ফল বেড়েছে (আগে ৮৯.৩% ও ৯২.৮%), ফোনের ছবিতে প্রায় একই আছে (আগে ৮৬.০%)।

ওপরের ফল JavaScript সংস্করণের। একই ১,০০০ শব্দে তিন সংস্করণ প্রায় সমান:

| JavaScript | Python | Kotlin |
|---|---|---|
| ৯৩.৩% | ৯৩.৫% | ৯৩.৪% |

পুরো পাতায় Python ও Kotlin-এর ফল কম হতে পারে। বাঁকা লাইন সোজা করা আর পাশের শব্দ মিলিয়ে দেখা এখন শুধু JavaScript-এ আছে।

শব্দতালিকার কিছু সেটিং এই পরীক্ষাগুলো দেখেই ঠিক করা, তাই আসল ব্যবহারে ফল একটু কম হতে পারে। কঠিন পাতায় ফল অনেক কমে: তিনটা নমুনা পাতার একটায় প্রায় ৪৫% এসেছে। আগের এক সংস্করণ সম্পূর্ণ অন্য উৎসের পাতায় প্রায় ৭০% পেয়েছিল।

### গতি

প্রায় ১৬০ শব্দের একটা পাতা, একটা সার্ভার CPU-তে, মডেল খোলার সময়সহ:

| Python (ONNX) | Kotlin (JVM) | JavaScript |
|---|---|---|
| ১.৩ সেকেন্ড | ৯ সেকেন্ড | ১৩ সেকেন্ড |

আসল ফোনে সময় বেশি লাগে। v0.4.1 দিয়ে (নেটওয়ার্কের আকার একই) Xiaomi 24115RA8EC (Android 16) ফোনে একটা পুরো পাতায় ১৫ থেকে ২৫ সেকেন্ড লেগেছে, মডেল খুলতে প্রায় ১ সেকেন্ড। background thread বা Web Worker-এ চালান।

## নিজের প্রজেক্টে ব্যবহার

| যা বানাচ্ছেন | যা নেবেন |
|---|---|
| Android অ্যাপ | [Android](#android) |
| স্ক্রিপ্ট, সার্ভার বা ডেটার কাজ | [Python](#python) |
| ওয়েবসাইট | [ব্রাউজার](#ব্রাউজারে-javascript) |
| Node সার্ভার বা Electron অ্যাপ | [Node](#node-এ-javascript) |
| Kotlin ডেস্কটপ বা সার্ভার অ্যাপ | [Kotlin](#kotlin-jvm) |
| iOS, Flutter, C++, C#, Rust | [ONNX মডেল](#অন্য-ভাষা-onnx) |

### Android

1. [`hatlekha-android.zip`](packages/hatlekha-android.zip) প্রজেক্টের `app/` ফোল্ডারে unzip করুন। তিনটা Kotlin ফাইল `src/main/java/hatlekha/`-এ, আর মডেল ও শব্দতালিকা `src/main/assets/`-এ বসে যাবে।
2. ছবি পড়ান:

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

### Python

Python 3.9 বা নতুন লাগবে।

```bash
pip install git+https://github.com/mahfuz4223/hatlekha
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

### Node-এ JavaScript

HatLekha সাদা-কালো পিক্সেল নেয়, তাই ছবি খুলতে যেকোনো লাইব্রেরি নিন। এখানে `sharp`:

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

### ব্রাউজারে JavaScript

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

আসল সাইটে Web Worker-এ চালান, তাহলে পেজ আটকাবে না। উদাহরণ: [`demo/worker.js`](demo/worker.js)।

### Kotlin (JVM)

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

### অন্য ভাষা (ONNX)

ONNX Runtime দিয়ে `models/bangla-ocr.onnx` চালান।

- **ইনপুট** `image`: float32, `n x 1 x 48 x width`, মান 0 থেকে 1, কালো পটে সাদা কালি, প্রতি ছবিতে এক লাইন।
- **আউটপুট:** CTC logits। ক্লাস 0 ফাঁকা, বাকিগুলো `python/hatlekha/ocr.py`-এর `CH` তালিকার ক্রমে।

লাইন খোঁজা ও ফল পড়ার ধাপও ওই ফাইলে আছে। মডেল ি, ে, ৈ ব্যঞ্জনের আগে লেখে, তাই শেষে ওই ফাইলের `dec` চালাতে হয়।

## ভালো ফলের জন্য

- দিনের আলোয় ঠিক ওপর থেকে ছবি তুলুন।
- শুধু লেখার অংশ রাখুন, টেবিল বা পাতার কিনারা বাদ দিন।
- সাদা কাগজে গাঢ় কালি সবচেয়ে ভালো।

## সীমাবদ্ধতা

- বাংলা লেখার ভেতরে দু-একটা ইংরেজি শব্দ থাকলে ভালো পড়ে। শুধু ইংরেজি লেখায় ফল অনেক খারাপ: পরীক্ষার লাইনে প্রায় ৫৮% শব্দ ঠিক।
- দাগটানা কাগজ, কাটাকাটি আর খুব প্যাঁচানো লেখায় দুর্বল।
- অচেনা নাম কাছাকাছি চেনা শব্দে বদলে যেতে পারে। চিকিৎসা, আইন বা টাকার কাগজ মানুষ দিয়ে মিলিয়ে নিন।

## সাহায্য করতে চাইলে

কোনো পাতা খারাপ পড়লে ছবি আর ঠিক লেখাটা দিয়ে issue খুলুন। ছবিটা আপনার নিজের হতে হবে, ব্যক্তিগত তথ্য থাকা যাবে না।

## কৃতজ্ঞতা

বানিয়েছেন [MD. Mahfuz Ahmed](https://github.com/mahfuz4223)। কোড ও রিপো গোছানোয় সাহায্য করেছে Claude।

## লাইসেন্স

কোড ও OCR মডেল: [Apache 2.0](LICENSE)। শব্দতালিকার ফাইলগুলো CC BY-SA 4.0। অ্যাপে মডেল দিলে সাথে [NOTICE](NOTICE) রাখুন। নমুনা ছবির কৃতজ্ঞতাও ওখানে।
