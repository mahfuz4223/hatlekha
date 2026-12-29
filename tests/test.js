// Quick check: the model loads, a blank page gives no text, and a drawn line runs through the network.
const assert = require('assert'), { load, readPage, BanglaOCR } = require('..');
const ocr = load(), w = 600, h = 400, page = new Uint8Array(w * h).fill(255);
assert.strictEqual(readPage(ocr, page, w, h), '');
const L = ocr.logits(new Float32Array(48 * 64), 64);
assert.strictEqual(L[0].length, ocr.ch.length + 1);
assert.strictEqual(BanglaOCR.dec(BanglaOCR.enc('বাংলা হাতের লেখা কৌশল')), 'বাংলা হাতের লেখা কৌশল');
console.log('ok');
