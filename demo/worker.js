importScripts('../js/bangla-ocr.js', '../js/bangla-page.js', 'ocr-models.js', '../js/text-find.js', 'text-find-model.js', '../js/scene.js');
const ocr = new BanglaOCR(Uint8Array.from(atob(OCR_MODEL), c => c.charCodeAt(0)).buffer, OCR_WORDS.split('\n'), Uint8Array.from(atob(OCR_PAIRS), c => c.charCodeAt(0)).buffer);
let finder = null; let job = 0; const tick = () => new Promise(r => setTimeout(r));
onmessage = async e => {
  if (e.data.rgba) return scene(e.data);
  const me = ++job, { gray, w, h, single } = e.data; const ink = BanglaPage.ink(gray, w, h);
  let { lab, lines } = BanglaPage.words(ink, w, h);
  if (single && lines.length) { const all = lines.flat(), b = all.reduce((a, c) => ({ x0: Math.min(a.x0, c.x0), y0: Math.min(a.y0, c.y0), x1: Math.max(a.x1, c.x1), y1: Math.max(a.y1, c.y1), ids: new Set([...a.ids, ...c.ids]) })); lines = [[b]]; }
  const L = lines.map(l => BanglaPage.lineBox(l)); postMessage({ id: e.data.id, boxes: L.map(b => [b.x0, b.y0, b.x1, b.y1]) });
  for (let i = 0; i < L.length; i++) { const c = single ? BanglaPage.crop(ink, lab, w, L[i]) : BanglaPage.lineCrop(ink, lab, w, lines[i]); postMessage({ id: e.data.id, i, words: ocr.line(c.ink, c.w, c.h).map(r => ({ text: r.text, conf: r.conf })) }); await tick(); if (me !== job) return; }
  postMessage({ id: e.data.id, done: true });
};
async function scene({ id, rgba, w, h }) {   // পোস্টার, লোগো, সাইনবোর্ড
  const me = ++job; finder ??= new TextFind(Uint8Array.from(atob(FIND_MODEL), c => c.charCodeAt(0)).buffer);
  const B = ScenePage.order(finder.find(rgba, w, h).filter(b => b.h < 2.5 * b.w)); postMessage({ id, polys: B.map(b => [b.cx, b.cy, b.w, b.h, b.a]) });
  for (let i = 0; i < B.length; i++) { const r = ScenePage.read(ocr, ScenePage.cut(rgba, w, h, B[i])); postMessage({ id, i, words: r.s < .22 || !/[\u0985-\u09b9\u09ce\u09dc-\u09df০-৯]/.test(r.words.map(x => x.text).join('')) ? [] : r.words.map(x => ({ text: x.text, conf: x.conf })) }); await tick(); if (me !== job) return; }
  postMessage({ id, done: true });
}
