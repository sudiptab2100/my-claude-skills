// cast.js: the demo's figures, built from flat shapes with no outlines: a shepherd boy and an armoured giant.
// Each part is a flat fill with a soft gradient, a hard two-tone fold where it turns, highlight strips and dark
// fold lines; every part takes the current rim lights (LIGHT.rims). Local units: origin at the feet, y up negative.
import { C, fill, inside, fold, lines, strip, rim, eyes, poly, rrect, circle, ellipse, limb, blob, lin, mix, push, pop, translate, rotate, vgrad } from './flat.js';
import { clamp, lerp } from '/core/lib.js';

export const LIGHT = { rims: [] };          // [{ dir: [x, y] toward the light, col, w, a, reach }]
const lit = (path, bb, k = 1) => { for (const r of LIGHT.rims) rim(path, bb, r.dir, r.col, (r.w ?? 5) * k, { glowA: r.a ?? 1, reach: r.reach ?? .42 }); };
const bbOf = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
function part(pts, paint, { r = 4, k = 1, glow = null, glowA = 1 } = {}) { const p = poly(pts, r); fill(p, paint, { glow, glowA }); lit(p, bbOf(pts), k); return p; }
function partP(path, bb, paint, k = 1) { fill(path, paint); lit(path, bb, k); return path; }
const dimc = (col, d) => mix(col, C.ground, d);
const limbBB = (a, b, r) => [Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r];

// a ribbon around a centre line, its width tapering from w0 to w1
export function ribbon(pts, w0, w1) {
  const L = [], R = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, hw = lerp(w0, w1, i / (pts.length - 1)) / 2;
    L.push([pts[i][0] + nx * hw, pts[i][1] + ny * hw]); R.push([pts[i][0] - nx * hw, pts[i][1] - ny * hw]);
  }
  return [...L, ...R.reverse()];
}

// ———————————————————— the shepherd boy (about 290 units tall) ————————————————————
// A brown wool tunic and an emerald cape: the hero colour is one big readable mass that moves with the wind.
const HIP = -104, SH = -194, HY = -232, HR = 28;
// P: { view: 'side' | 'back' | 'front', t, wind 0–1, dim 0–1 (night), arm: [a1, a2] (side view, radians from straight
//      down, forward positive), sling: { mode: 'hang' | 'whirl' | 'empty', ph, rx, ry, trail }, sil, silCol }
export function boy(P) {
  const d = P.dim ?? 0;
  const K = {
    cape: dimc(C.hero, d), capeS: dimc(C.heroS, d), capeD: dimc(C.heroD, d),
    tun: dimc('#7d6a55', d), tunS: dimc('#55473a', d), tunD: dimc('#3e3329', d),
    skin: dimc(C.skin, d), skinS: dimc(C.skinS, d), hair: dimc(C.hair, d * .4),
    sandal: dimc('#3a2a1e', d), rope: dimc('#c0a272', d), cord: dimc('#d2bd92', d * .6), pouch: dimc('#6b4f36', d), stone: dimc('#c3cad0', d * .5), clasp: dimc('#c8d1d8', d),
  };
  if (P.sil) for (const k in K) K[k] = P.silCol ?? '#0c0d10';
  const t = P.t ?? 0, w = P.wind ?? .6;
  if (P.view === 'back') boyBack(P, K, t, w); else if (P.view === 'front') boyFront(P, K, t, w); else boySide(P, K, t, w);
}
function hair(K, list) {
  const p = new Path2D();
  for (const [x, y, r] of list) p.arc(x, y, r, 0, Math.PI * 2), p.closePath();
  fill(p, K.hair);
  if (K.hair !== K.cape) inside(p, () => { for (const [x, y, r] of list) fill(circle(x - r * .25, y - r * .3, r * .45), mix(K.hair, '#6b5238', .35), { stamp: false }); });
}
// the cape: a smooth closed curve, a two-tone fold and dark fold lines from the collar down
function cape(K, pts, foldA, foldB, folds) {
  const p = blob(pts, 10);
  fill(p, vgrad(Math.min(...pts.map(q => q[1])), Math.max(...pts.map(q => q[1])), K.cape, .1));
  fold(p, foldA, foldB, K.capeS, .95);
  inside(p, () => { for (const f of folds) lines(f, 4, K.capeD, { alpha: .8 }); });
  return p;
}
const wave = (t, k, w, a = 1) => Math.sin(t * 6.2 - k * 3.1) * 9 * w * a;
function slingHang(K, hand, t, w) {
  const px = hand[0] + 5 + Math.sin(t * 1.9) * 4 * w, py = hand[1] + 52;
  lines([hand, [px - 9, py - 3]], 2.8, K.cord); lines([hand, [px + 8, py - 3]], 2.8, K.cord);
  fill(ellipse(px, py, 11, 7), K.pouch); fill(circle(px, py - 4, 5.5), K.stone);
}
// the whirl: the pouch runs on a flat ellipse around the raised hand and leaves a ring of light; the far half
// (upper on screen) is drawn behind the body, the near half in front
function whirlRing(hand, S, half) {
  const O = [hand[0], hand[1] - 10], RX = S.rx ?? 118, RY = S.ry ?? 30, ph = S.ph;
  const at = a => [O[0] + Math.cos(a) * RX, O[1] + Math.sin(a) * RY];
  const N = 48, span = 5.4 * (S.trail ?? 1);
  for (let j = N; j >= 1; j--) {
    const a0 = ph - (j / N) * span, a1 = ph - ((j - 1) / N) * span, k = Math.pow(1 - j / N, 1.3), near = Math.sin((a0 + a1) / 2) > 0;
    if (near !== (half === 'near')) continue;
    lines([at(a0), at(a1)], lerp(1.5, 6.5, k), mix(C.heroK, '#ffffff', .45), { alpha: .95 * k, glow: C.heroK, glowA: k, glowW: lerp(3, 12, k) });
  }
  return at(ph);
}
function slingWhirl(K, hand, S) {
  const p = whirlRing(hand, S, 'near'), ph = S.ph;
  if (S.mode !== 'empty') { lines([hand, p], 2.6, K.cord); fill(ellipse(p[0], p[1], 10, 6.5, Math.atan2(Math.cos(ph) * (S.ry ?? 30), -Math.sin(ph) * (S.rx ?? 118))), K.pouch); fill(circle(p[0], p[1] - 3, 5), K.stone, { glow: '#ffffff', glowA: .25 }); }
  else lines([hand, [hand[0] + 26, hand[1] + 34]], 2.6, K.cord);
  return p;
}
const armHand = (sh, a1, a2, l1 = 42, l2 = 40) => { const el = [sh[0] + Math.sin(a1) * l1, sh[1] + Math.cos(a1) * l1]; return [el[0] + Math.sin(a1 + a2) * l2, el[1] + Math.cos(a1 + a2) * l2]; };
function arm(sh, a1, a2, col, l1 = 42, l2 = 40, r = 11) {
  const el = [sh[0] + Math.sin(a1) * l1, sh[1] + Math.cos(a1) * l1], hd = [el[0] + Math.sin(a1 + a2) * l2, el[1] + Math.cos(a1 + a2) * l2];
  fill(limb(sh, el, r, r * .9), col); fill(limb(el, hd, r * .9, r * .8), col); fill(circle(hd[0], hd[1], r * .85), col);
  return hd;
}
function headFront(K, x, y) {
  partP(limb([x, SH - 6], [x, y + 16], 11), [x - 11, y, x + 11, SH], K.skinS);
  const hp = circle(x, y, HR); fill(hp, lin(x - HR, y, x + HR, y, K.skin, K.skinS));
  return hp;
}
function boySide(P, K, t, w) {
  const br = Math.sin(t * 2.2) * 1.2;
  const [a1, a2] = P.arm ?? [.15, .1], S = P.sling ?? { mode: 'hang' }, up = S.mode === 'whirl' || S.mode === 'empty';
  const L1 = up ? 48 : 42, L2 = up ? 46 : 40;
  if (up && S.mode === 'whirl') whirlRing(armHand([6, SH + 12], a1, a2, L1, L2), S, 'far');
  // the cape, flying back (−x) with the wind
  const tail = -52 - 46 * w;
  cape(K, [[14, SH - 8], [-6, SH - 14], [-26, SH - 2], [-38 - 10 * w, SH + 60 + wave(t, .3, w)], [tail + wave(t, .7, w), -50 + wave(t, .9, w, .6)], [tail * .6 + wave(t, 1, w), -30], [-14, -40], [6, SH + 40]],
    [-10, -40], [-8, SH], [[[-14, SH + 6], [-36 + wave(t, .6, w), -44]], [[-26, SH + 10], [tail * .85 + wave(t, .8, w), -46]]]);
  // back leg and arm
  fill(limb([-8, HIP + 4], [-14, -10], 12.5, 10.5), K.skinS);
  part([[-36, -15], [-2, -15], [0, 0], [-38, 0]], K.sandal, { r: 4 });
  arm([-6, SH + 12], -.12, .1, K.skinS);
  // front leg
  fill(limb([12, HIP + 4], [18, -10], 12.5, 10.5), K.skin);
  part([[4, -15], [42, -15], [44, 0], [2, 0]], K.sandal, { r: 4 });
  lines([[6, -28], [34, -13]], 3, K.sandal);
  // tunic
  const tun = [[-28, SH + 4 + br], [28, SH + 4 + br], [42, -86], [-40, -86]], tp = poly(tun, 7);
  fill(tp, vgrad(SH, -86, K.tunS, .1));
  fold(tp, [6, SH], [14, -86], K.tun);
  inside(tp, () => { lines([[-14, -138], [-18, -90]], 3, K.tunD, { alpha: .7 }); lines([[-36, -144], [40, -142]], 7, K.rope); });
  // collar of the cape over the shoulder, a pale clasp
  part([[-26, SH - 10], [20, SH - 12], [26, SH + 8], [-28, SH + 12]], K.capeS, { r: 9 });
  fill(circle(18, SH + 2, 6), K.clasp);
  // neck and head in profile
  fill(limb([2, SH], [5, HY + 14], 10), K.skinS);
  const hp = circle(5, HY, HR); fill(hp, lin(-23, HY, 33, HY, K.skinS, K.skin));
  fill(poly([[30, HY - 6], [39, HY + 6], [29, HY + 10]], 2), K.skin);
  if (!P.sil) { fill(ellipse(20, HY - 3, 3.6, 2.6), '#160f0a', { stamp: false }); lines([[13, HY - 12], [26, HY - 9]], 3.4, K.hair); }
  hair(K, [[-14, HY - 15, 15], [-2, HY - 24, 14], [12, HY - 24, 12], [-23, HY - 1, 13], [-19, HY + 13, 11], [21, HY - 18, 10], [-6, HY - 9, 13]]);
  // front arm and the sling
  const hand = arm([6, SH + 12], a1, a2, K.skin, L1, L2);
  if (S.mode === 'hang') slingHang(K, hand, t, w);
  else if (S.mode === 'whirl' || S.mode === 'empty') P.pouch = slingWhirl(K, hand, S);
  P.hand = hand;
}
function boyBack(P, K, t, w) {
  // hands below the cape
  fill(circle(-50, -96, 10), K.skinS); fill(circle(52, -98, 10), K.skinS);
  // the cape covers the back, its hem flying left
  cape(K, [[-40, SH - 6], [0, SH - 16], [40, SH - 6], [62, -120], [70 + wave(t, .2, w, .5), -30], [20, -16 + wave(t, .6, w, .6)], [-40, -22 + wave(t, 1, w)], [-96 - 30 * w + wave(t, 1.3, w), -40 + wave(t, 1.5, w)], [-60, -120]],
    [6, -20], [2, SH - 10], [[[-14, SH + 10], [-36, -30]], [[16, SH + 10], [30, -24]], [[-30, SH + 30], [-80 + wave(t, 1.2, w), -46]]]);
  part([[-42, SH - 14], [42, SH - 14], [46, SH + 12], [-46, SH + 12]], K.capeS, { r: 12 });
  fill(limb([0, SH], [0, HY + 12], 11), K.skinS);
  fill(circle(-27, HY + 4, 6), K.skinS); fill(circle(27, HY + 4, 6), K.skinS);
  hair(K, [[0, HY, 28], [-15, HY - 15, 15], [0, HY - 24, 14], [15, HY - 16, 14], [-23, HY + 2, 12], [23, HY + 2, 12], [-13, HY + 16, 12], [13, HY + 16, 12], [0, HY + 13, 13]]);
}
function boyFront(P, K, t, w) {
  // the cape behind, flaring wider than the body and pulled left by the wind
  cape(K, [[-34, SH - 4], [34, SH - 4], [62, -110], [78 + wave(t, .3, w, .5), -20], [30, -6], [-30, -8 + wave(t, .7, w, .4)], [-102 - 34 * w + wave(t, 1, w), -24 + wave(t, 1.2, w)], [-74 - 10 * w, -112]],
    [4, -10], [2, SH], [[[-24, SH + 20], [-56 + wave(t, 1, w, .6), -30]], [[22, SH + 20], [50, -26]]]);
  fill(limb([-16, HIP + 4], [-28, -10], 12.5, 10.5), K.skin);
  fill(limb([16, HIP + 4], [28, -10], 12.5, 10.5), K.skinS);
  part([[-50, -15], [-12, -15], [-10, 0], [-52, 0]], K.sandal, { r: 4 });
  part([[12, -15], [50, -15], [52, 0], [10, 0]], K.sandal, { r: 4 });
  const tun = [[-32, SH + 4], [32, SH + 4], [47, -86], [-47, -86]], tp = poly(tun, 8);
  fill(tp, vgrad(SH, -86, K.tunS, .1));
  fold(tp, [3, -86], [1, SH], K.tun);
  inside(tp, () => { lines([[-22, -136], [-30, -90]], 3, K.tunD, { alpha: .6 }); lines([[24, -136], [31, -90]], 3, K.tunD, { alpha: .7 }); lines([[-48, -142], [48, -141]], 7, K.rope); lines([[-8, -142], [-14, -116]], 3.5, K.rope); });
  const hdL = arm([-33, SH + 14], -.2, -.04, K.skin);
  arm([33, SH + 14], .22, .06, K.skinS);
  if ((P.sling ?? { mode: 'hang' }).mode === 'hang') slingHang(K, hdL, t, w);
  part([[-34, SH - 12], [34, SH - 12], [38, SH + 10], [0, SH + 20], [-38, SH + 10]], K.capeS, { r: 9 });
  fill(circle(0, SH + 10, 7), K.clasp);
  headFront(K, 0, HY);
  if (!P.sil) {
    for (const s of [-1, 1]) fill(poly([[s * 4, HY - 1], [s * 16, HY - 4], [s * 16, HY + 1], [s * 5, HY + 3]], 1), '#160f0a', { stamp: false });
    lines([[-18, HY - 12], [-5, HY - 9]], 3.4, K.hair); lines([[18, HY - 12], [5, HY - 9]], 3.4, K.hair);
    fill(poly([[1, HY + 1], [5, HY + 9], [-2, HY + 10]], 1.5), K.skinS, { stamp: false });
    lines([[-6, HY + 16], [6, HY + 15]], 2.6, '#4a2e22');
  }
  hair(K, [[-17, HY - 15, 13], [-4, HY - 24, 14], [11, HY - 23, 13], [23, HY - 11, 11], [-25, HY - 2, 10], [25, HY + 2, 9], [2, HY - 28, 10]]);
}

// ———————————————————— the giant (about 1400 units tall, front view) ————————————————————
// P: { t, eyes 0–1, dim, sil, silCol, crest: number of feathers left (0–11), head: tilt of the head (rad), spear }
export const GEYE = [0, -1119];               // the eye band
export const GHIT = [0, -1180];               // where the stone lands (the forehead)
export function giant(P) {
  const d = P.dim ?? 0, sil = P.sil;
  const K = {
    arm: dimc('#262930', d), armS: dimc('#17191d', d), armL: dimc('#363a43', d), dark: dimc('#101114', d),
    br: dimc(C.bronze, clamp(d + .56)), brS: dimc(C.bronzeD, clamp(d + .42)), brL: dimc(C.bronzeL, clamp(d + .46)), wood: dimc('#33271d', d), beard: dimc('#141010', d), face: dimc('#14161a', d),
  };
  if (sil) for (const k in K) K[k] = P.silCol ?? '#0b0c0f';
  const t = P.t ?? 0, br = Math.sin(t * 1.4) * 4;
  // legs, greaves, feet
  for (const s of [-1, 1]) {
    partP(limb([s * 95, -440], [s * 95, -60], 64, 56), [s * 95 - 64, -440, s * 95 + 64, 0], K.armS, 1);
    const gv = [[s * 95 - 58, -312], [s * 95 + 58, -312], [s * 95 + 52, -64], [s * 95 - 52, -64]], gp = part(gv, vgrad(-312, -64, K.br, .14), { r: 12 });
    if (!sil) { fold(gp, [s * 95 + 4 * s, -64], [s * 95 + 2 * s, -312], K.brS, .8); strip([s * 95 - 30 * s, -296], [s * 95 - 28 * s, -84], 9, K.brL, .5); }
    part([[s * 95 - 66, -46], [s * 95 + 66, -46], [s * 95 + 70, 0], [s * 95 - 70, 0]], K.dark, { r: 16, k: .6 });
  }
  // skirt of strips
  const sk = [[-172, -612], [172, -612], [208, -404], [-208, -404]], skp = part(sk, vgrad(-612, -404, K.brS, .1), { r: 10 });
  if (!sil) inside(skp, () => { for (let x = -150; x <= 150; x += 50) lines([[x, -604], [x * 1.2, -400]], 6, K.dark, { alpha: .85 }); fold(skp, [20, -404], [14, -612], K.dark, .25); });
  // torso of scales
  const to = [[-252, -1012 + br], [252, -1012 + br], [176, -606], [-176, -606]], tp = poly(to, 20);
  fill(tp, vgrad(-1012, -606, K.arm, .12));
  if (!sil) {
    fold(tp, [16, -1012], [10, -606], K.armS, .9);
    inside(tp, () => {
      for (let row = 0, y = -968 + br; y < -630; y += 44, row++) for (let x = -260 + (row % 2) * 27; x < 260; x += 54)
        lines([[x - 24, y], [x - 18, y + 18], [x, y + 24], [x + 18, y + 18], [x + 24, y]], 4, K.dark, { alpha: .75 });
      strip([-200, -990], [-150, -640], 10, K.armL, .45);
    });
  }
  lit(tp, bbOf(to), 1.4);
  const bt = part([[-182, -628], [182, -628], [180, -580], [-180, -580]], K.brS, { r: 10 });
  if (!sil) inside(bt, () => strip([-170, -618], [170, -618], 6, K.brL, .4));
  partP(circle(0, -604, 30), [-30, -634, 30, -574], vgrad(-634, -574, K.br, .2), .8);
  // upper arms and pauldrons
  for (const s of [-1, 1]) {
    partP(limb([s * 262, -950 + br], [s * 302, -760], 66, 60), [s * 262 - 70, -1010, s * 302 + 70, -700], K.arm, 1.1);
    for (const [cy, rx, ry] of [[-978, 128, 94], [-928, 112, 70]]) {
      const pp = ellipse(s * 252, cy + br, rx, ry), bb = [s * 252 - rx, cy - ry, s * 252 + rx, cy + ry];
      fill(pp, vgrad(cy - ry, cy + ry, K.br, .16));
      if (!sil) { fold(pp, [s * 252 - rx, cy + 6], [s * 252 + rx, cy + 20], K.brS, .85); inside(pp, () => strip([s * 252 - rx * .6, cy - ry * .55], [s * 252 + rx * .5, cy - ry * .7], 8, K.brL, .5)); }
      lit(pp, bb, 1.2);
    }
  }
  // head group: neck, beard, helmet, face plate, eyes, crest
  push(); translate(0, -1060 + br); rotate(P.head ?? 0); translate(0, 1060 - br);
  partP(rrect(-62, -1080 + br, 124, 84, 22), [-62, -1080, 62, -996], K.armS, .6);
  part([[-74, -1046], [74, -1046], [44, -974], [0, -952], [-44, -974]], K.beard, { r: 12, k: .7 });
  const hm = ellipse(0, -1150 + br, 124, 128);
  fill(hm, vgrad(-1278, -1022, K.arm, .14));
  if (!sil) fold(hm, [12, -1030], [4, -1280], K.armS, .9);
  lit(hm, [-124, -1278, 124, -1022], 1.3);
  const fp = part([[-106, -1158 + br], [106, -1158 + br], [86, -1032], [36, -1008], [-36, -1008], [-86, -1032]], K.face, { r: 12, k: .9 });
  if (!sil) inside(fp, () => { lines([[0, -1158], [0, -1010]], 5, K.armL, { alpha: .35 }); });
  fill(rrect(-92, -1138 + br, 184, 36, 9), '#0a0b0d');
  eyes(GEYE[0], GEYE[1] + br, 46, 13, 86, 9, P.eyes ?? 1);
  if (P.crack) {
    const k = clamp(P.crack), [cx, cy] = [GHIT[0], GHIT[1] + br];
    for (const br3 of [[[0, 0], [-14, -16], [-8, -34], [-26, -52]], [[0, 0], [18, -10], [14, -30], [34, -44]], [[0, 0], [-10, 14], [4, 30]], [[0, 0], [22, 8], [40, 4]]]) {
      const n = Math.max(2, Math.round(br3.length * k));
      lines(br3.slice(0, n).map(([x, y]) => [cx + x * 1.6, cy + y * 1.6]), 6, C.orY, { glow: C.orG, glowA: 1, glowW: 12 });
    }
  }
  // the crest: a band and a fan of feathers
  const nF = 11, keep = P.crest ?? nF;
  for (let i = 0; i < nF; i++) {
    if (i >= keep && i % 2 === 1) continue;             // broken feathers (every other one, from the edge in)
    const u = i / (nF - 1), ang = lerp(-.46, .46, u), L = 196 - Math.abs(i - 5) * 13, bx = lerp(-108, 108, u), by = -1232 + br;
    const ca = Math.cos(ang), sa = Math.sin(ang), wd = 13;
    const pts = [[-wd, 0], [wd, 0], [wd * .8, -L], [0, -L - 14], [-wd * .8, -L]].map(([x, y]) => [bx + x * ca - y * sa, by + x * sa + y * ca]);
    part(pts, i % 2 ? K.brS : K.arm, { r: 6, k: .9 });
  }
  const cb = part([[-130, -1246 + br], [130, -1246 + br], [128, -1212 + br], [-128, -1212 + br]], vgrad(-1246, -1212, K.br, .2), { r: 12, k: 1 });
  if (!sil) inside(cb, () => { for (let x = -110; x <= 110; x += 22) fill(circle(x, -1229 + br, 4), K.brL, { stamp: false }); });
  pop();
  // the spear (image right) and the hand around it
  if (P.spear !== false) {
    const sx = 338;
    lines([[sx, -1560], [sx, 40]], 26, K.wood, { stamp: true });
    if (!sil) lines([[sx - 6, -1540], [sx - 6, 20]], 6, mix(K.wood, '#8a6a50', .4), { alpha: .5 });
    lit(poly([[sx - 13, -1560], [sx + 13, -1560], [sx + 13, 40], [sx - 13, 40]]), [sx - 13, -1560, sx + 13, 40], .7);
    const hd = [[sx, -1748], [sx + 38, -1650], [sx + 16, -1560], [sx - 16, -1560], [sx - 38, -1650]], hp = part(hd, vgrad(-1748, -1560, K.br, .2), { r: 8, k: 1.1 });
    if (!sil) fold(hp, [sx + 2, -1560], [sx, -1748], K.brS, .7);
  }
  for (const s of [1, -1]) {
    const el = [s * 302, -760], hd = [s * 314, -590];
    partP(limb(el, hd, 60, 54), [s * 314 - 64, -820, s * 314 + 64, -536], K.arm, 1);
    const bc = part([[s * 314 - 50, -728], [s * 314 + 50, -728], [s * 318 + 52, -612], [s * 318 - 52, -612]], vgrad(-728, -612, K.br, .16), { r: 10 });
    if (!sil) inside(bc, () => strip([s * 314 - 30, -716], [s * 316 - 30, -626], 7, K.brL, .5));
    partP(circle(s * 320, -572, 58), [s * 320 - 58, -630, s * 320 + 58, -514], K.armS, .9);
    if (s === 1) lines([[338, -620], [338, -520]], 26, K.wood);    // the shaft shows across the fist
  }
  // the shield (image left)
  const sh = ellipse(-336, -700, 206, 222), shBB = [-542, -922, -130, -478];
  fill(sh, lin(-542, -922, -130, -478, K.br, K.brS));
  if (!sil) inside(sh, () => { for (const r of [172, 128, 84]) lines(ellipsePts(-336, -700, r, r * 1.07), 6, K.dark, { alpha: .7 }); fold(sh, [-500, -560], [-180, -860], K.brS, .5); });
  lit(sh, shBB, 1.4);
  partP(circle(-336, -700, 46), [-382, -746, -290, -654], vgrad(-746, -654, K.brL, .25), 1);
}
const ellipsePts = (x, y, rx, ry, n = 48) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i / n * Math.PI * 2) * rx, y + Math.sin(i / n * Math.PI * 2) * ry]);
