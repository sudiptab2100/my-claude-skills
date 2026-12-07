// type.js: everything written on screen, drawn on its own canvas and composited after the grade (post.js):
// word-by-word captions with keywords, the hook and question titles, the countdown numeral, the chapter tag,
// the channel tag and stamps. window.TEXTS reports every text for readcheck.
import { W, H, C } from './flat.js';
import { clamp, eo, back } from '/core/lib.js';

export const subs = document.createElement('canvas'); subs.width = W; subs.height = H;
const c = subs.getContext('2d');

export const CAP = { size: 74, y: 1385, maxW: 860, lh: 98, font: 'Merriweather', weight: 850, out: 7, rise: 10, fade: .12 };
const KCOL = { hero: C.heroK, or: C.orK };
let CHUNKS = [], TITLES = [], CARDS = [], TAGS = [], STAMPS = [], CHANNEL = null;
export function setType({ chunks = [], titles = [], cards = [], tags = [], stamps = [], channel = null } = {}) {
  CHUNKS = chunks; TITLES = titles; CARDS = cards; TAGS = tags; STAMPS = stamps; CHANNEL = channel;
  for (const k of CHUNKS) k.layout = null;
}
const capFont = () => `${CAP.weight} ${CAP.size}px ${CAP.font}`;
const anton = px => `400 ${px}px Anton`;

function reset() { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetX = c.shadowOffsetY = 0; c.letterSpacing = '0px'; }
// outlined text with a soft shadow: shadow on the outline pass only, then a clean fill
function stroked(text, x, y, fillCol, { out = 6, a = 1, shadow = .6, blur = 14, oy = 6 } = {}) {
  c.save(); c.globalAlpha = a; c.lineJoin = 'round'; c.miterLimit = 2;
  c.shadowColor = `rgba(0,0,0,${shadow})`; c.shadowBlur = blur; c.shadowOffsetY = oy;
  c.lineWidth = out * 2; c.strokeStyle = C.ink; c.strokeText(text, x, y);
  c.shadowColor = 'transparent'; c.fillStyle = fillCol; c.fillText(text, x, y); c.restore();
}

// —— captions: the layout is fixed for the whole chunk, words appear in place on their spoken onset ——
function layoutChunk(k) {
  c.font = capFont();
  const sp = c.measureText(' ').width, ws = k.words.map(w => ({ ...w, wd: c.measureText(w.w).width }));
  const rows = [[]]; let x = 0;
  for (const w of ws) { const need = (rows.at(-1).length ? sp : 0) + w.wd; if (x + need > CAP.maxW && rows.at(-1).length) { rows.push([]); x = 0; } rows.at(-1).push(w); x += (rows.at(-1).length > 1 ? sp : 0) + w.wd; }
  const n = rows.length, out = [];
  rows.forEach((r, i) => {
    const tw = r.reduce((s, w, j) => s + w.wd + (j ? sp : 0), 0);
    let xx = W / 2 - tw / 2; const base = CAP.y + (i - (n - 1) / 2) * CAP.lh + CAP.size * .3;
    for (const w of r) { out.push({ ...w, x: xx, base }); xx += w.wd + sp; }
  });
  const xs = out.map(w => w.x), xe = out.map(w => w.x + w.wd);
  k.layout = { words: out, box: [Math.min(...xs) - CAP.out, CAP.y - n * CAP.lh / 2 - 10, Math.max(...xe) + CAP.out, CAP.y + n * CAP.lh / 2 + 14] };
  return k.layout;
}
const active = (list, t) => list.filter(k => t >= k.t0 && t < k.t1);
function drawCaptions(t) {
  for (const k of active(CHUNKS, t)) {
    const L = k.layout ?? layoutChunk(k);
    c.font = capFont(); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    for (const w of L.words) {
      const a = clamp((t - w.t) / CAP.fade); if (a <= 0) continue;
      stroked(w.w, w.x, w.base + CAP.rise * (1 - eo(a)), w.k ? KCOL[w.k] : C.off, { out: CAP.out, a });
    }
  }
}
// —— hook / question titles: Anton caps, off-white lines and an orange punch line ——
function titleLayout(T) { return T.lines.map((l, i) => ({ ...l, y: T.y + i * T.size * T.lh })); }
function drawTitles(t) {
  for (const T of active(TITLES, t)) {
    c.font = anton(T.size); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    titleLayout(T).forEach((l, i) => {
      let a = 1, dy = 0;
      if (T.enter) { const u = clamp((t - T.t0 - i * .07) / .22); a = u; dy = 34 * (1 - eo(u)); }
      if (T.leave) { const u = clamp((T.t1 - t) / .25); a *= u; dy -= 26 * (1 - u); }
      if (a > 0) stroked(l.text, W / 2, l.y + dy, l.col === 'or' ? C.or : C.off, { out: 6, a, shadow: .75, blur: 18, oy: 8 });
    });
  }
}
// —— countdown numeral and its label ——
function drawCards(t) {
  for (const K of active(CARDS, t)) {
    const u = clamp((t - K.t0) / .2), s = u < 1 ? 1.35 - .35 * back(u, 2.2) : 1, a = clamp((t - K.t0) / .06);
    c.save(); c.translate(W / 2, K.y); c.scale(s, s); c.font = anton(K.size); c.textAlign = 'center'; c.textBaseline = 'middle';
    stroked(K.num, 0, 0, C.or, { out: 7, a, shadow: .8, blur: 30, oy: 10 }); c.restore();
    const la = clamp((t - K.t0 - .12) / .18);
    if (la > 0) { c.font = anton(K.lsize); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; stroked(K.label, W / 2, K.ly + 14 * (1 - eo(la)), C.grey, { out: 4, a: la, shadow: .6, blur: 12, oy: 5 }); }
  }
}
// —— chapter tag: an orange rounded square with the number, then the label ——
function drawTags(t) {
  for (const G of active(TAGS, t)) {
    const a = clamp((t - G.t0) / .15) * clamp((G.t1 - t) / .12), x = 48, y = 150, s = 62;
    c.save(); c.globalAlpha = a; c.fillStyle = C.orT; c.beginPath(); c.roundRect(x, y, s, s, 9); c.fill();
    c.font = anton(46); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = C.off; c.fillText(G.num, x + s / 2, y + s / 2 + 2);
    c.textAlign = 'left'; c.restore();
    c.font = anton(46); c.textBaseline = 'middle'; stroked(G.label, x + s + 18, y + s / 2 + 2, C.off, { out: 4, a, shadow: .5, blur: 8, oy: 3 });
  }
}
// —— channel tag: a small mark and the channel name, every frame ——
function drawChannel() {
  if (!CHANNEL) return;
  const x = 48, y = 86;
  c.save(); c.globalAlpha = .72;
  c.strokeStyle = C.off; c.lineWidth = 4; c.beginPath(); c.roundRect(x, y - 20, 40, 40, 9); c.stroke();
  c.fillStyle = C.off; c.font = anton(24); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(CHANNEL.mark, x + 20, y + 1);
  c.font = `800 34px Nunito`; c.textAlign = 'left'; c.fillText(CHANNEL.name, x + 58, y + 1);
  c.restore();
}
// —— stamps: a rotated outlined box that slams in ——
function drawStamps(t) {
  for (const S of active(STAMPS, t)) {
    const u = clamp((t - S.t0) / .15), s = 1.4 - .4 * eo(u), a = clamp((t - S.t0) / .05);
    c.save(); c.translate(S.x, S.y); c.rotate(-6 * Math.PI / 180); c.scale(s, s); c.globalAlpha = a;
    c.font = anton(S.size); const w = c.measureText(S.text).width + 44, h = S.size * 1.18;
    c.fillStyle = 'rgba(11,12,14,.82)'; c.strokeStyle = S.col === 'or' ? C.or : C.hero; c.lineWidth = 6;
    c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 10); c.fill(); c.stroke();
    c.fillStyle = S.col === 'or' ? C.or : C.heroK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(S.text, 0, 4);
    c.restore();
  }
}
export function drawType(t, { captions = true } = {}) {
  reset(); c.clearRect(0, 0, W, H);
  drawChannel(); drawTags(t); drawCards(t); drawTitles(t); drawStamps(t);
  if (captions) drawCaptions(t);
}
export function texts(t) {
  const out = [];
  for (const k of active(CHUNKS, t)) { const L = k.layout ?? layoutChunk(k); const [x0, y0, x1, y1] = L.box; out.push({ id: 'cap', text: k.words.map(w => w.w).join(' '), x0, y0, x1, y1, pass: true }); }
  for (const [i, T] of TITLES.entries()) {
    if (t < T.t0 || t >= T.t1) continue;
    c.font = anton(T.size); const wmax = Math.max(...T.lines.map(l => c.measureText(l.text).width));
    out.push({ id: 'title' + i, text: T.lines.map(l => l.text).join(' '), x0: W / 2 - wmax / 2, y0: T.y - T.size * .85, x1: W / 2 + wmax / 2, y1: T.y + (T.lines.length - 1) * T.size * T.lh + 20 });
  }
  // a numeral card and the chapter tag that carries its label on are one piece of text for the reader
  for (const K of CARDS) if (t >= K.t0 && t < K.t1) out.push({ id: 'ch' + K.num, text: `${K.num} ${K.label}`, x0: 300, y0: K.y - K.size * .55, x1: 780, y1: K.ly + 10 });
  for (const G of TAGS) if (t >= G.t0 && t < G.t1) out.push({ id: 'ch' + G.num, text: `${G.num} ${G.label}`, x0: 48, y0: 150, x1: 360, y1: 212 });
  for (const [i, S] of STAMPS.entries()) if (t >= S.t0 && t < S.t1) out.push({ id: 'stamp' + i, text: S.text, x0: S.x - 300, y0: S.y - 60, x1: S.x + 300, y1: S.y + 60 });
  if (CHANNEL) out.push({ id: 'channel', text: CHANNEL.name, x0: 48, y0: 66, x1: 420, y1: 106, pass: true });
  return out;
}
