// Node entry point: loads the bundled model. In a browser, use the class files directly (see README).
const fs = require('fs'), path = require('path');
const { BanglaOCR } = require('./bangla-ocr.js'), { BanglaPage } = require('./bangla-page.js');
const M = path.join(__dirname, '..', 'models');
const buf = f => { const b = fs.readFileSync(path.join(M, f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };

function load() { return new BanglaOCR(buf('bangla-ocr.bin'), fs.readFileSync(path.join(M, 'words.txt'), 'utf8').split(/\r?\n/), buf('pairs.bin')); }

// gray: Uint8Array, one byte per pixel, 0 = black, 255 = white
function readLines(ocr, gray, w, h) {
  const ink = BanglaPage.ink(gray, w, h), { lab, lines } = BanglaPage.words(ink, w, h);
  return lines.map(l => { const c = BanglaPage.lineCrop(ink, lab, w, l); return ocr.line(c.ink, c.w, c.h).map(r => ({ text: r.text, confidence: r.conf })); });
}
function readPage(ocr, gray, w, h) { return readLines(ocr, gray, w, h).map(l => l.map(r => r.text).join(' ')).join('\n'); }

module.exports = { BanglaOCR, BanglaPage, load, readLines, readPage };
