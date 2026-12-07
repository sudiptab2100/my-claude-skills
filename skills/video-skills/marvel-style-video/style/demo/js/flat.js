// flat.js: the drawing engine of the Marvel Style.
// Flat geometric shapes, no outlines: soft gradient fills, hard two-tone folds, highlight strips and fold lines.
// Light lives on an emissive canvas that post.js blooms; every opaque shape stamps black into it, so a glow never
// shows through a body. Grain is anchored to each layer. One multiplane camera: each layer sits at a depth z and is
// drawn in design units (screen px at the reference camera, origin at the frame centre), so pushes and pans give
// parallax (the camera follows the Zelva Studio Style's cam.js).
import { clamp, lerp, mulberry, TAU } from '/core/lib.js';

export const W = 1080, H = 1920;
export const C = {
  ground: '#0f1112', night: '#131416', floor: '#090a0c', char1: '#1c1f24', char2: '#2a2e35', char3: '#33373f',
  steel: '#86929d', steelL: '#b5bec6', steelD: '#4a535c', moon: '#c8d1d8', moonL: '#e4e9ed', moonRim: '#dde4ea',
  off: '#eceadb', grey: '#5b5b59', ink: '#0b0c0e',
  hero: '#20be6b', heroS: '#12653c', heroD: '#0c4a2b', heroK: '#67f0a4',
  or: '#f35f1f', orK: '#ed6124', orT: '#de581f', orG: '#faac4c', orY: '#fbc155', eye: '#ffe29a',
  bronze: '#8c6a45', bronzeL: '#b48a5a', bronzeD: '#4a3524',
  skin: '#a87458', skinS: '#6f4a37', hair: '#21180f',
};

const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
export const scene = mk(), glow = mk();
const tmp = mk(), tmp2 = mk(), tmp3 = mk();
const sg = scene.getContext('2d'), gg = glow.getContext('2d'), tg = tmp.getContext('2d'), t2 = tmp2.getContext('2d'), rc = tmp3.getContext('2d');
export let g = sg, e = gg;          // colour and emissive contexts of the layer being drawn
let GLA = 1;                        // emissive strength of the current layer

// —— colour helpers ——
const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const rgba = (h, a) => { const [r, gr, b] = hex(h); return `rgba(${r},${gr},${b},${a})`; };
export const mix = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };

// —— grain: a seeded noise tile overlaid on each layer through the layer's own matrix, so it moves with the shapes ——
const GT = document.createElement('canvas'); GT.width = GT.height = 256;
{
  const x = GT.getContext('2d'), im = x.createImageData(256, 256), r = mulberry(17);
  for (let i = 0; i < 256 * 256; i++) { const v = 128 + (r() + r() + r() - 1.5) * 75; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
  x.putImageData(im, 0, 0);
}
const grainPat = t2.createPattern(GT, 'repeat');
export const GRAIN = { k: .22 };

// —— camera ——
export const CAM = { x: 0, y: 0, z: -1000, f: 1000, roll: 0, sx: 0, sy: 0 };
const REFZ = -1000;
export function setCam(c) { Object.assign(CAM, { x: 0, y: 0, z: -1000, f: 1000, roll: 0, sx: 0, sy: 0 }, c); }
export function matAt(z) {
  const s = CAM.f / Math.max(1, z - CAM.z), k = s * (z - REFZ) / CAM.f, c = Math.cos(CAM.roll), sn = Math.sin(CAM.roll);
  const ox = -s * CAM.x, oy = -s * CAM.y;
  return new DOMMatrix([c * k, sn * k, -sn * k, c * k, W / 2 + CAM.sx + c * ox - sn * oy, H / 2 + CAM.sy + sn * ox + c * oy]);
}
// design point on layer z → screen px (for anything that follows a subject)
export function toScreen(x, y, z) { const m = matAt(z); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; }
export const zoomAt = z => { const m = matAt(z); return Math.hypot(m.a, m.b); };

export function begin(bg = C.ground) {
  for (const x of [sg, gg]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.filter = 'none'; x.globalCompositeOperation = 'source-over'; }
  sg.fillStyle = bg; sg.fillRect(0, 0, W, H);
  gg.fillStyle = '#000'; gg.fillRect(0, 0, W, H);
}
// one layer at depth z; fn draws in its design units. blur in screen px (depth of field, haze), grain 0–1.
// rims: [{ dir, col, w, a, glow }] silhouette rim lights from the layer's own alpha: the band of pixels whose
// neighbour w px toward the light is empty, i.e. only the outer contour that faces the light, never part seams.
// atop(ctx): screen-space shading of the layer's own pixels (a fire's warm wash from below, a cold top light).
export function layer(z, fn, { blur = 0, grain = 1, alpha = 1, comp = 'source-over', glowA = 1, rims = null, atop = null } = {}) {
  const m = matAt(z);
  tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalAlpha = 1; tg.filter = 'none'; tg.globalCompositeOperation = 'source-over';
  tg.clearRect(0, 0, W, H); tg.setTransform(m);
  gg.save(); gg.setTransform(m); gg.globalAlpha = 1;
  g = tg; e = gg; GLA = glowA;
  fn(m);
  gg.restore(); g = sg; e = gg; GLA = 1;
  tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalAlpha = 1; tg.filter = 'none';
  if (atop) { tg.save(); tg.globalCompositeOperation = 'source-atop'; atop(tg); tg.restore(); }
  if (rims) for (const r of rims) rimLayer(r);
  if (grain > 0 && GRAIN.k > 0) {
    t2.setTransform(1, 0, 0, 1, 0, 0); t2.globalCompositeOperation = 'source-over'; t2.globalAlpha = 1; t2.clearRect(0, 0, W, H);
    grainPat.setTransform(m); t2.fillStyle = grainPat; t2.fillRect(0, 0, W, H);
    t2.globalCompositeOperation = 'destination-in'; t2.drawImage(tmp, 0, 0);
    tg.globalCompositeOperation = 'overlay'; tg.globalAlpha = GRAIN.k * grain; tg.drawImage(tmp2, 0, 0);
    tg.globalCompositeOperation = 'source-over'; tg.globalAlpha = 1;
  }
  sg.save(); sg.setTransform(1, 0, 0, 1, 0, 0);
  if (blur > .5) sg.filter = `blur(${Math.min(80, blur).toFixed(1)}px)`;
  sg.globalAlpha = alpha; sg.globalCompositeOperation = comp;
  sg.drawImage(tmp, 0, 0); sg.restore();
}
// screen-space pass straight onto the scene (fog, flash tint, light leaks)
export function overlay(fn) { sg.save(); sg.setTransform(1, 0, 0, 1, 0, 0); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); g = sg; e = gg; fn(sg); gg.restore(); sg.restore(); }
function rimLayer({ dir, col, w = 4, a = 1, glow = 1, soft = .6 }) {
  const L = Math.hypot(dir[0], dir[1]) || 1, dx = dir[0] / L * w, dy = dir[1] / L * w;
  rc.setTransform(1, 0, 0, 1, 0, 0); rc.globalAlpha = 1; rc.filter = 'none'; rc.globalCompositeOperation = 'source-over'; rc.clearRect(0, 0, W, H);
  rc.drawImage(tmp, 0, 0);
  rc.globalCompositeOperation = 'destination-out'; rc.drawImage(tmp, -dx, -dy);
  // what lies beyond the frame counts as inside: stretch the border pixels over the strip the shift exposes
  const ex = Math.ceil(Math.abs(dx)) + 1, ey = Math.ceil(Math.abs(dy)) + 1;
  if (dx > 0) rc.drawImage(tmp, W - 1, 0, 1, H, W - ex, -dy, ex, H);
  if (dx < 0) rc.drawImage(tmp, 0, 0, 1, H, 0, -dy, ex, H);
  if (dy > 0) rc.drawImage(tmp, 0, H - 1, W, 1, -dx, H - ey, W, ey);
  if (dy < 0) rc.drawImage(tmp, 0, 0, W, 1, -dx, 0, W, ey);
  rc.globalCompositeOperation = 'source-in'; rc.fillStyle = col; rc.fillRect(0, 0, W, H);
  tg.save(); tg.globalAlpha = a; tg.globalCompositeOperation = 'source-atop'; if (soft) tg.filter = `blur(${soft}px)`; tg.drawImage(tmp3, 0, 0); tg.restore();
  if (glow > 0) { gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.globalAlpha = clamp(a * glow); gg.globalCompositeOperation = 'lighter'; gg.drawImage(tmp3, 0, 0); gg.restore(); }
}

// transforms applied to the colour and the emissive context together
export function push() { g.save(); e.save(); }
export function pop() { g.restore(); e.restore(); }
export function translate(x, y) { g.translate(x, y); e.translate(x, y); }
export function rotate(a) { g.rotate(a); e.rotate(a); }
export function scale(x, y = x) { g.scale(x, y); e.scale(x, y); }

// —— paths ——
export function poly(pts, r = 0) {
  const p = new Path2D(), n = pts.length;
  if (!r) { p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n; i++) p.lineTo(pts[i][0], pts[i][1]); p.closePath(); return p; }
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(pts[n - 1], pts[0]);
  p.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; p.arcTo(a[0], a[1], b[0], b[1], r); }
  p.closePath(); return p;
}
export const rrect = (x, y, w, h, r = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export const circle = (x, y, r) => { const p = new Path2D(); p.arc(x, y, Math.max(.01, r), 0, TAU); return p; };
export const ellipse = (x, y, rx, ry, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), rot, 0, TAU); return p; };
// a limb: round ends of radius ra at a and rb at b, straight tangents between
export function limb(a, b, ra, rb = ra) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.max(1e-3, Math.hypot(dx, dy)), ang = Math.atan2(dy, dx);
  const d = Math.asin(clamp((ra - rb) / L, -.99, .99));
  const p = new Path2D();
  p.arc(a[0], a[1], ra, ang + Math.PI / 2 + d, ang + 3 * Math.PI / 2 - d);
  p.arc(b[0], b[1], rb, ang - Math.PI / 2 - d, ang + Math.PI / 2 + d);
  p.closePath(); return p;
}
// Catmull-Rom closed curve through the points
export function blob(c, k = 8) {
  const n = c.length, P = i => c[(i + n) % n], p = new Path2D();
  for (let i = 0; i < n; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t;
      const q = [0, 1].map(d => .5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3));
      if (i === 0 && j === 0) p.moveTo(q[0], q[1]); else p.lineTo(q[0], q[1]);
    }
  }
  p.closePath(); return p;
}
export function polyline(pts) { const p = new Path2D(); p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); return p; }
export function quadPts(a, c, b, n = 16) { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); } return o; }

// —— paint ——
export function lin(x0, y0, x1, y1, ...stops) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((s, i) => Array.isArray(s) ? gr.addColorStop(s[0], s[1]) : gr.addColorStop(stops.length > 1 ? i / (stops.length - 1) : 0, s));
  return gr;
}
export function rad(x, y, r0, r1, ...stops) {
  const gr = g.createRadialGradient(x, y, r0, x, y, r1);
  stops.forEach((s, i) => Array.isArray(s) ? gr.addColorStop(s[0], s[1]) : gr.addColorStop(stops.length > 1 ? i / (stops.length - 1) : 0, s));
  return gr;
}
// the default flat-vector fill: a soft gradient from the lit side
export const vgrad = (y0, y1, col, k = .1) => lin(0, y0, 0, y1, mix(col, '#ffffff', k * .7), mix(col, '#000000', k));
export const hgrad = (x0, x1, col, k = .1) => lin(x0, 0, x1, 0, mix(col, '#ffffff', k * .7), mix(col, '#000000', k));

// fill a shape; it glows if glow is set, otherwise it stamps black into the emissive layer (occludes light behind it)
export function fill(path, paint, { glow = null, glowA = 1, stamp = true, alpha = 1 } = {}) {
  g.globalAlpha = alpha; g.fillStyle = paint; g.fill(path); g.globalAlpha = 1;
  if (glow) { e.globalAlpha = glowA * GLA; e.fillStyle = glow; e.fill(path); e.globalAlpha = 1; }
  else if (stamp && alpha > .55) { e.fillStyle = '#000'; e.fill(path); }
}
export function inside(path, fn) { g.save(); g.clip(path); fn(); g.restore(); }
// hard two-tone fold: the part of the shape on the left of the line a→b takes colour col
export function fold(path, a, b, col, alpha = 1) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L * 5000, uy = dy / L * 5000, nx = dy / L * 5000, ny = -dx / L * 5000;
  const q = poly([[a[0] - ux, a[1] - uy], [a[0] + ux, a[1] + uy], [a[0] + ux + nx, a[1] + uy + ny], [a[0] - ux + nx, a[1] - uy + ny]]);
  inside(path, () => { g.globalAlpha = alpha; g.fillStyle = col; g.fill(q); g.globalAlpha = 1; });
}
// strokes: fold lines, highlight strips, cords, shafts
export function lines(pts, w, col, { alpha = 1, cap = 'round', glow = null, glowA = 1, glowW = null, stamp = false } = {}) {
  const p = polyline(pts);
  g.save(); g.globalAlpha = alpha; g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.strokeStyle = col; g.stroke(p); g.restore();
  if (glow) { e.save(); e.globalAlpha = glowA * GLA; e.lineWidth = glowW ?? w; e.lineCap = cap; e.lineJoin = 'round'; e.strokeStyle = glow; e.stroke(p); e.restore(); }
  else if (stamp) { e.save(); e.lineWidth = w; e.lineCap = cap; e.lineJoin = 'round'; e.strokeStyle = '#000'; e.stroke(p); e.restore(); }
}
export const strip = (a, b, w, col, alpha = .8) => lines([a, b], w, col, { alpha });
// rim light: a bright edge on the side of the shape facing the light (dir points toward the light)
export function rim(path, bb, dir, col, w = 5, { glowA = 1, reach = .42, glowCol = null } = {}) {
  const [x0, y0, x1, y1] = bb, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 || 1;
  const L = Math.hypot(dir[0], dir[1]) || 1, dx = dir[0] / L, dy = dir[1] / L;
  const ax = cx + dx * R, ay = cy + dy * R, bx = cx - dx * R, by = cy - dy * R;
  const gr = g.createLinearGradient(ax, ay, bx, by); gr.addColorStop(0, col); gr.addColorStop(reach, rgba(col, 0)); gr.addColorStop(1, rgba(col, 0));
  g.save(); g.clip(path); g.lineWidth = w * 2; g.lineJoin = 'round'; g.strokeStyle = gr; g.stroke(path); g.restore();
  if (glowA > 0) {
    const gc = glowCol ?? col, ge = e.createLinearGradient(ax, ay, bx, by);
    ge.addColorStop(0, gc); ge.addColorStop(reach * .9, rgba(gc, 0)); ge.addColorStop(1, rgba(gc, 0));
    e.save(); e.globalAlpha = glowA * GLA; e.lineWidth = w * 2.4; e.lineJoin = 'round'; e.strokeStyle = ge; e.stroke(path); e.restore();
  }
}
// a luminous disc (moon, sun)
export function disc(x, y, r, col, { glow = col, glowA = .9, inner = null } = {}) {
  const p = circle(x, y, r);
  fill(p, rad(x - r * .35, y - r * .4, r * .05, r * 1.25, inner ?? mix(col, '#ffffff', .25), col, mix(col, '#000000', .06)), { glow, glowA });
  return p;
}
// soft light: a radial glow into the scene (screen blend) and optionally the emissive layer
export function halo(x, y, r, col, a = .5, { glowA = 0, comp = 'screen' } = {}) {
  g.save(); g.globalCompositeOperation = comp; g.fillStyle = rad(x, y, 0, r, rgba(col, a), [.45, rgba(col, a * .3)], rgba(col, 0)); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
  if (glowA > 0) { e.save(); const gr = e.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(col, glowA * GLA)); gr.addColorStop(1, rgba(col, 0)); e.fillStyle = gr; e.fillRect(x - r, y - r, r * 2, r * 2); e.restore(); }
}
// blurred translucent volume (smoke, dust, haze); blur in screen px
export function haze(path, col, a = .4, blur = 30) {
  g.save(); g.filter = `blur(${blur}px)`; g.globalAlpha = a; g.fillStyle = col; g.fill(path); g.restore();
}
// glowing slits (menacing eyes): w × h each, gap between centres, slant > 0 lowers the inner corners
export function eyes(cx, cy, w, h, gap, slant, k = 1, { core = C.eye, glowCol = C.orG } = {}) {
  if (k <= 0) return;
  for (const s of [-1, 1]) {
    const x = cx + s * gap / 2, xo = x + s * w / 2, xi = x - s * w / 2;
    const p = poly([[xo, cy - h / 2 - slant / 2], [xi, cy - h / 2 + slant / 2], [xi, cy + h / 2 + slant / 4], [xo, cy + h / 2 - slant / 4]], Math.min(w, h) * .2);
    g.save(); g.globalAlpha = clamp(k); g.fillStyle = core; g.fill(p); g.restore();
    e.save(); e.globalAlpha = clamp(k) * GLA; e.fillStyle = glowCol; e.fill(p); e.lineWidth = h * .9; e.strokeStyle = glowCol; e.stroke(p); e.restore();
  }
}
// rings of light (shockwaves, a sling's trail, a halo around a stone)
export function ring(x, y, r, w, col, a = 1, { glowA = 1, glowCol = null, rx = null, ry = null, rot = 0 } = {}) {
  if (a <= 0 || r <= 0) return;
  const p = ellipse(x, y, rx ?? r, ry ?? r, rot);
  g.save(); g.globalAlpha = clamp(a); g.lineWidth = w; g.strokeStyle = col; g.stroke(p); g.restore();
  if (glowA > 0) { e.save(); e.globalAlpha = clamp(a) * glowA * GLA; e.lineWidth = w * 1.6; e.strokeStyle = glowCol ?? col; e.stroke(p); e.restore(); }
}
// four-point sparkle
export function sparkle(x, y, r, col = C.off, a = 1) {
  if (a <= 0) return;
  const p = poly([[x, y - r], [x + r * .16, y - r * .16], [x + r, y], [x + r * .16, y + r * .16], [x, y + r], [x - r * .16, y + r * .16], [x - r, y], [x - r * .16, y - r * .16]]);
  fill(p, col, { glow: col, glowA: a * .8, alpha: a, stamp: false });
}
// star field: fixed dots, a few slow sparkles
export function stars(seed, n, box, t = 0, { col = '#aeb6bf', size = [1, 2.4], spark = 4, a = .8 } = {}) {
  const r = mulberry(seed), [x0, y0, x1, y1] = box;
  g.save(); g.fillStyle = col;
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), s = lerp(size[0], size[1], r() * r()); g.globalAlpha = a * (.35 + .65 * r()); g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
  g.restore();
  for (let i = 0; i < spark; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), ph = r() * TAU; sparkle(x, y, 9 + r() * 7, C.moonL, a * (.55 + .2 * Math.sin(t * 2.4 + ph))); }
}
// drifting particles: embers rise (vy < 0), dust sinks; alpha fades at the box edges so wrapping never pops
export function drift(seed, n, box, t, { col = C.orG, size = [2, 5], vy = -40, sway = 18, a = 1, glowA = 1, blur = 0 } = {}) {
  const r = mulberry(seed), [x0, y0, x1, y1] = box, h = y1 - y0;
  for (let i = 0; i < n; i++) {
    const bx = lerp(x0, x1, r()), by = r() * h, sp = vy * (.55 + .9 * r()), ph = r() * TAU, sz = lerp(size[0], size[1], r()), aa = .35 + .65 * r(), fq = .6 + r() * .6;
    const yy = (((by + t * sp) % h) + h) % h, y = y0 + yy;
    const x = bx + Math.sin(t * fq + ph) * sway;
    const fade = clamp(yy / (h * .12)) * clamp((h - yy) / (h * .12)) * aa * a;
    if (fade <= .01) continue;
    g.save(); g.globalAlpha = fade; g.fillStyle = col; if (blur) g.filter = `blur(${blur}px)`; g.beginPath(); g.arc(x, y, sz, 0, TAU); g.fill(); g.restore();
    if (glowA > 0) { e.save(); e.globalAlpha = fade * glowA * GLA; e.fillStyle = col; e.beginPath(); e.arc(x, y, sz * 1.5, 0, TAU); e.fill(); e.restore(); }
  }
}
// soft contact shadow under feet
export function shadow(x, y, rx, ry, a = .55) {
  g.save(); g.translate(x, y); g.scale(1, ry / rx); g.globalAlpha = a;
  g.fillStyle = rad(0, 0, 0, rx, 'rgba(0,0,0,1)', 'rgba(0,0,0,0)'); g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore();
}
