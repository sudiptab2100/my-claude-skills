// film.js: "One Stone", the demo of the Marvel Style. Shots, camera paths, light and the event list for the mixer.
import {
  C, begin, layer, overlay, setCam, CAM, toScreen, poly, rrect, circle, ellipse, blob, lin, rad, vgrad, fill, inside, lines,
  rim, disc, halo, haze, ring, sparkle, stars, drift, shadow, mix, rgba, push, pop, translate, rotate, scale, GRAIN,
} from './flat.js';
import { boy, giant, GEYE, GHIT } from './cast.js';
import { setType } from './type.js';
import { clamp, lerp, seg, ss, eio, eo, ei, mulberry, TAU } from '/core/lib.js';

const DUR = 15.0;
const T = { ots: 4.0, card: 6.4, sling: 8.0, release: 9.4, flight: 9.6, impact: 10.4, fall: 10.8, land: 11.75, hero: 12.0, eyes: 5.71, cut: 9.1 };
const shake = (t, t0, amp, dur = .4) => { const u = t - t0; if (u < 0 || u > dur) return [0, 0]; const k = amp * Math.pow(1 - u / dur, 2); return [Math.sin(u * 97) * k, Math.cos(u * 83) * k]; };

// —— shared sets ——
function sky(t, { top = '#0b0d10', low = '#1a1816', hy = 260, seed = 3, n = 90, spark = 4 } = {}) {
  layer(40000, () => {
    fill(rrect(-1500, -2600, 3000, 5200), lin(0, -1300, 0, hy + 260, top, [.72, '#111316'], low), { stamp: false });
    stars(seed, n, [-600, -1000, 600, hy], t, { spark, a: .75 });
  }, { grain: 1 });
}
function moon(x, y, r, { a = 1 } = {}) {
  layer(20000, () => {
    halo(x, y, r * 2.1, C.moon, .06 * a);
    disc(x, y, r, '#c3ccd3', { glow: '#5e666d', glowA: .45 * a, inner: '#d4dbe0' });
  });
}
function ridge(t, y, { fires = 9, seed = 5, col = '#121417', glowK = 1, z = 9000 } = {}) {
  layer(z, () => {
    const r = mulberry(seed), pts = [[-1600, 2200]];
    for (let x = -1600; x <= 1600; x += 120) pts.push([x, y + Math.sin(x * .004 + seed) * 26 + r() * 14]);
    pts.push([1600, 2200]);
    fill(poly(pts), col);
    for (let i = 0; i < fires; i++) {
      const fx = lerp(-520, 640, (i + .5) / fires) + (r() - .5) * 60, fy = y + Math.sin(fx * .004 + seed) * 26 + 8, fl = .75 + .25 * Math.sin(t * 9 + i * 1.7) * Math.sin(t * 5.3 + i);
      halo(fx, fy - 6, 70, C.orG, .16 * glowK * fl, { glowA: .25 * glowK * fl });
      fill(ellipse(fx, fy - 5, 5, 7 * fl), C.orY, { glow: C.orG, glowA: glowK });
      fill(poly([[fx - 22, fy + 2], [fx - 8, fy - 22], [fx + 6, fy + 2]]), '#0e0f12');
    }
  }, { rims: [{ dir: [0, -1], col: '#545b63', w: 2, a: .6, glow: .2 }] });
}
// scattered stones and dry grass on a ground plane: box [x0, y0, x1, y1]
function stones(seed, boxes, n) {
  const r = mulberry(seed);
  for (const [x0, y0, x1, y1] of boxes) for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), s = lerp(.6, 1.4, r()) * (.6 + (y - y0) / (y1 - y0));
    if (r() < .55) fill(blob([[x - 16 * s, y], [x - 9 * s, y - 9 * s], [x + 7 * s, y - 10 * s], [x + 17 * s, y]]), mix('#1d2024', '#2a2e33', r()));
    else for (let k = -2; k <= 2; k++) lines([[x + k * 4 * s, y], [x + k * 9 * s, y - (14 + r() * 12) * s]], 2.2 * s, '#25282c');
  }
}
// the warm wash of the camp fires on a figure's lower half (screen space, only on the layer's own pixels)
const fireWash = (y0, y1, a = .3) => ctx => { const gr = ctx.createLinearGradient(0, y1, 0, y0); gr.addColorStop(0, rgba(C.orG, a)); gr.addColorStop(1, rgba(C.orG, 0)); ctx.fillStyle = gr; ctx.fillRect(0, 0, 1080, 1920); };
const RIM = {
  moon: (w = 5, a = 1, dir = [0, -1]) => ({ dir, col: C.moonRim, w, a, glow: .8 }),
  side: (w = 3, a = .6, s = 1) => ({ dir: [s, -.25], col: C.moonRim, w, a, glow: .6 }),
  fire: (w = 4, a = .7, dir = [.3, 1]) => ({ dir, col: C.orG, w, a, glow: .9 }),
};

// ———————————————————— 1. the hook: small against colossal ————————————————————
function hook(t) {
  const u = t / T.ots;
  setCam({ z: lerp(-1000, -955, eio(u)), y: lerp(10, -22, eio(u)), x: lerp(-8, 8, u) });
  begin();
  sky(t);
  moon(60, -70, 290);
  ridge(t, 236);
  layer(3500, () => {
    push(); translate(110, 681); scale(.72); giant({ t, eyes: .85 + .15 * Math.sin(t * 2.6) }); pop();
  }, { rims: [RIM.moon(5), RIM.side(3, .55, -1), RIM.side(3, .55, 1), RIM.fire(3, .55)], atop: fireWash(1000, 1450, .28) });
  layer(1800, () => { haze(ellipse(-60, 330, 900, 70), '#6a6f76', .12, 30); drift(21, 26, [-620, -200, 620, 700], t, { col: C.orG, size: [1.4, 3], vy: -34, sway: 16, a: .7 }); });
  layer(300, () => {
    const pts = [[-1800, 250], [-560, 300], [-380, 322], [-200, 338], [0, 368], [260, 412], [600, 452], [1800, 480], [1800, 1600], [-1800, 1600]];
    fill(poly(pts, 14), lin(0, 280, 0, 1000, '#17191c', C.floor));
    fill(blob([[-420, 330], [-370, 298], [-250, 300], [-200, 334]]), '#1b1d21');
    stones(23, [[-480, 430, 520, 760]], 14);
    shadow(-300, 330, 60, 9, .6);
    push(); translate(-300, 330); scale(.92); boy({ view: 'side', t, dim: .2, wind: .75, arm: [.12, .12], sling: { mode: 'hang' } }); pop();
  }, { rims: [{ dir: [1, -.45], col: C.moonRim, w: 3, a: .95, glow: .7 }] });
  layer(-450, () => {
    for (const [x, s] of [[-470, 1], [-380, .8], [420, 1.1], [500, .9]]) {
      for (let i = -3; i <= 3; i++) lines([[x + i * 11 * s, 860], [x + i * 20 * s + Math.sin(t * 1.6 + i) * 6, 860 - (70 + (i % 2) * 30) * s]], 7 * s, '#08090b', { stamp: true });
    }
  }, { blur: 3 });
  layer(-700, () => drift(77, 6, [-560, -700, 560, 900], t, { col: C.orG, size: [5, 9], vy: -50, sway: 30, a: .5 }), { blur: 7 });
}

// ———————————————————— 2. over the shoulder: the giant revealed by a tilt ————————————————————
function ots(t) {
  const lt = t - T.ots, u = lt / (T.card - T.ots);
  setCam({ z: lerp(-1000, -972, eio(u)), sy: lerp(-470, 60, eio(clamp(u * 1.08))), x: lerp(6, -6, u) });
  begin();
  sky(t, { hy: 500, low: '#1d1916' });
  moon(110, -560, 330);
  ridge(t, 700, { fires: 7, seed: 9 });
  layer(1200, () => halo(240, 760, 620, C.orG, .14, { glowA: .12 }));
  const ek = lerp(.2, 1, ss(seg(t, T.eyes - .05, T.eyes + .22))) * (1 + .06 * Math.sin(t * 3));
  layer(2600, () => {
    push(); translate(110, 1135); scale(1.5); giant({ t, eyes: ek }); pop();
  }, { rims: [RIM.moon(7), RIM.side(4, .6, -1), RIM.side(4, .6, 1), RIM.fire(5, .8)], atop: fireWash(700, 1900, .3) });
  layer(1000, () => drift(31, 30, [-640, -900, 640, 900], t, { col: C.orG, size: [1.5, 3.4], vy: -40, sway: 18, a: .75 }));
  layer(-300, () => {
    push(); translate(-300, 1531); scale(4.2); boy({ view: 'back', t, dim: .18, wind: .8 }); pop();
  }, { rims: [{ dir: [.25, -1], col: C.moonRim, w: 4, a: .85, glow: .6 }, { dir: [.8, -.1], col: C.orG, w: 3, a: .55, glow: .6 }] });
  layer(-650, () => drift(78, 5, [-560, -700, 560, 900], t, { col: C.orG, size: [5, 9], vy: -46, sway: 26, a: .45 }), { blur: 8 });
}

// ———————————————————— 3. the countdown card: one stone ————————————————————
function card(t) {
  const lt = t - T.card, u = lt / (T.sling - T.card);
  setCam({ z: lerp(-1000, -968, eio(u)), y: lerp(0, -10, u) });
  begin('#0e1012');
  layer(40000, () => stars(13, 40, [-600, -1000, 600, 1000], t, { spark: 2, a: .4 }));
  layer(0, () => {
    const pulse = 1 + .25 * Math.exp(-lt * 6), y = 190;
    halo(0, y, 260, '#c8d1d8', .1 * pulse, { glowA: .08 });
    ring(0, y, 74 * (1 + .04 * Math.sin(lt * 3)), 5, C.moonL, .95, { glowA: .9 * pulse, glowCol: '#ffffff' });
    const st = ellipse(0, y, 42, 31, -.12);
    fill(st, rad(-14, y - 12, 2, 50, '#d3d9de', '#97a1aa', '#5f6870'));
    inside(st, () => lines([[-26, y + 14], [18, y + 20]], 4, '#4a535c', { alpha: .5 }));
    sparkle(16, y - 14, 10 + 3 * Math.sin(lt * 4), '#ffffff', .8);
    drift(41, 22, [-500, -300, 500, 700], t, { col: '#aeb6bf', size: [1.2, 2.6], vy: 14, sway: 12, a: .5, glowA: .4 });
  });
}

// ———————————————————— 4. the sling: the ring of light, then silence ————————————————————
const PH = lt => 9 * lt + 6.6 * lt * lt;                // the whirl accelerates (rad)
function sling(t) {
  const lt = t - T.sling, u = lt / (T.flight - T.sling), rl = t - T.release;
  const [sx, sy] = shake(t, T.release, 7, .3);
  setCam({ z: lerp(-1000, -962, eio(u)), x: lerp(0, 14, u), sx, sy });
  begin();
  sky(t, { hy: 700, seed: 6, n: 110 });
  ridge(t, 560, { fires: 6, seed: 12 });
  layer(5000, () => {
    push(); translate(360, 560); scale(.2); giant({ t, eyes: 1, sil: true }); pop();
  }, { rims: [RIM.moon(2, .8)] });
  layer(1200, () => drift(51, 26, [-620, -700, 620, 900], t, { col: C.orG, size: [1.4, 3], vy: -30, sway: 16, a: .7 }));
  layer(0, () => {
    const snap = clamp(rl / .09), a1 = rl < 0 ? Math.PI * .97 : lerp(Math.PI * .97, Math.PI * .42, eo(snap)), a2 = rl < 0 ? -.1 : lerp(-.1, .1, snap);
    const P = { view: 'side', t, dim: .05, wind: .7, arm: [a1, a2], sling: { mode: rl < 0 ? 'whirl' : 'empty', ph: PH(Math.min(lt, T.release - T.sling)), rx: 118, ry: 30, trail: rl < 0 ? clamp(lt / .4) : clamp(1 - rl / .35) } };
    push(); translate(-60, 742); scale(3.0); boy(P); pop();
    if (rl >= 0) {   // the stone leaves up and to the right, faster than the eye
      const p0 = [-60 + (P.hand?.[0] ?? 20) * 3, 742 + (P.hand?.[1] ?? -280) * 3 - 60], v = [2600, -1500];
      const q = k => [p0[0] + v[0] * k, p0[1] + v[1] * k + 900 * k * k];
      const a = q(rl), b = q(Math.max(0, rl - .06));
      lines([b, a], 14, mix(C.orG, '#ffffff', .5), { glow: C.orG, glowA: 1, glowW: 20 });
      fill(circle(a[0], a[1], 9), '#ffffff', { glow: '#ffffff', glowA: 1 });
    }
  }, { rims: [{ dir: [-1, -.55], col: C.moonRim, w: 4, a: .9, glow: .7 }, { dir: [1, .25], col: C.orG, w: 3, a: .55, glow: .6 }] });
  layer(-600, () => drift(79, 6, [-560, -700, 560, 900], t, { col: C.orG, size: [5, 9], vy: -40, sway: 26, a: .4 }), { blur: 8 });
}

// ———————————————————— 5–6. the flight and the impact ————————————————————
const HEAD = { x: 20, y: -170, s: 1.25 };               // giant placement for the close shots (forehead near the centre)
function headPos() { return [HEAD.x + GHIT[0] * HEAD.s, (HEAD.y + 1119 * HEAD.s) + GHIT[1] * HEAD.s]; }
function closeGiant(t, { eyesK = 1, crest = 11, head = 0, crack = 0 } = {}) {
  sky(t, { hy: 900, seed: 4, n: 70, spark: 3 });
  moon(70, -230, 360);
  layer(0, () => {
    push(); translate(HEAD.x, HEAD.y + 1119 * HEAD.s); scale(HEAD.s); giant({ t, eyes: eyesK, crest, head, crack }); pop();
  }, { rims: [RIM.moon(6), RIM.side(4, .6, -1), RIM.side(4, .6, 1), RIM.fire(4, .55)], atop: fireWash(900, 1920, .26) });
}
function flight(t) {
  const lt = t - T.flight, u = lt / (T.impact - T.flight);
  setCam({ z: lerp(-1000, -660, ei(u) * .7 + u * .3), y: lerp(0, -150, eio(u)) });
  begin();
  closeGiant(t);
  layer(0, () => {
    const [hx, hy] = headPos(), from = [-520, 1100], k = u, c = [lerp(from[0], hx, .5) - 140, lerp(from[1], hy, .5) + 60];
    const at = s => { const v = 1 - s; return [v * v * from[0] + 2 * v * s * c[0] + s * s * hx, v * v * from[1] + 2 * v * s * c[1] + s * s * hy]; };
    const a = at(k), b = at(Math.max(0, k - .16));
    lines([b, a], 16, mix(C.orG, '#ffffff', .45), { glow: C.orG, glowA: 1, glowW: 26 });
    fill(circle(a[0], a[1], 12), '#ffffff', { glow: '#ffffff', glowA: 1 });
  });
  layer(-500, () => drift(61, 10, [-560, -900, 560, 900], t, { col: C.orG, size: [4, 7], vy: -60, sway: 20, a: .35 }), { blur: 6 });
}
function impact(t) {
  const lt = t - T.impact, [sx, sy] = shake(t, T.impact, 26, .45);
  setCam({ z: lerp(-660, -628, eo(lt / .4)), y: -150, sx, sy });
  begin();
  const head = -.13 * Math.exp(-lt * 6) * Math.sin(lt * 18 + .6) - .07 * clamp(lt / .08);
  const flick = lt < .04 ? 1 : lt < .08 ? 0 : lt < .11 ? .7 : 0;
  closeGiant(t, { eyesK: flick, crest: 11, head, crack: clamp(lt / .06) });
  layer(0, () => {
    const [hx, hy] = headPos();
    const sb = 1 - clamp(lt / .3);
    if (sb > 0) { halo(hx, hy, 260 * sb + 40, '#fff4e0', .35 * sb, { glowA: .7 * sb }); sparkle(hx, hy, 60 + 210 * sb, '#ffffff', sb); }
    for (let i = 0; i < 3; i++) {
      const v = clamp((lt - i * .06) / .4); if (v <= 0 || v >= 1) continue;
      ring(hx, hy, 40 + 860 * eo(v), 18 * (1 - v) + 2, i === 1 ? C.orG : '#ffffff', 1 - v * v, { glowA: 1 });
    }
    const r = mulberry(91);
    for (let i = 0; i < 28; i++) {
      const ang = r() * TAU, sp = 600 + r() * 900, d = 40 + sp * eo(clamp(lt / .5)) * .7, fall = 500 * lt * lt, len = 30 + 60 * r();
      const a = 1 - clamp(lt / .4); if (a <= 0) continue;
      const tip = [hx + Math.cos(ang) * d, hy + Math.sin(ang) * d + fall], tail = [hx + Math.cos(ang) * Math.max(0, d - len), hy + Math.sin(ang) * Math.max(0, d - len) + fall];
      lines([tail, tip], 4, C.orY, { alpha: a, glow: C.orG, glowA: a });
    }
    for (let i = 0; i < 3; i++) {     // three crest feathers torn off
      const bx = hx - 40 + i * 40, by = hy - 230, vx = (i - 1) * 260 + 60, vy = -520 - r() * 200;
      const x = bx + vx * lt, y = by + vy * lt + 1600 * lt * lt;
      push(); translate(x, y); rotate((i - 1) * 7 * lt + .3); fill(rrect(-14, -95, 28, 190, 10), i % 2 ? '#2e241b' : '#24272d'); pop();
    }
  }, { rims: [{ dir: [0, -1], col: C.moonRim, w: 3, a: .8, glow: .5 }] });
  const flash = lt < 2 / 30 ? 1 : Math.pow(clamp(1 - (lt - 2 / 30) / .14), 2) * .55;
  return { post: { flash, flashCol: lt < 2 / 30 ? [1, .98, .94] : [1, .8, .55] } };
}

// ———————————————————— 7. the fall: the disc empties ————————————————————
function fallShot(t) {
  const lt = t - T.fall, u = lt / (T.hero - T.fall);
  setCam({ z: lerp(-985, -1000, eo(u)) });
  begin();
  sky(t, { hy: 300, seed: 7 });
  moon(40, -60, 330);
  ridge(t, 300, { fires: 7, seed: 14, glowK: .7 });
  layer(2500, () => {
    const v = clamp(lt / (T.land - T.fall)), landed = t >= T.land;
    let ang = 1.53 * Math.pow(v, 2.1) + .04;
    if (landed) ang = 1.53 + .04 - .035 * Math.exp(-(t - T.land) * 9) * Math.cos((t - T.land) * 28);
    push(); translate(90 + 150 * .5, 330); rotate(ang); translate(-150 * .5, 0); scale(.5); giant({ t, eyes: 0, sil: true, crest: 5 }); pop();
    fill(rrect(-1400, 330, 2800, 900), lin(0, 330, 0, 900, '#0c0d0f', C.floor));
  }, { rims: [RIM.moon(4, 1, [-.25, -1]), RIM.side(2.5, .5, 1)] });
  layer(2400, () => {
    if (t < T.land) return;
    const d = t - T.land;
    for (let i = 0; i < 7; i++) { const x = 220 + i * 90, h = 60 + 140 * eo(clamp(d / .8)) * (1 - Math.abs(i - 3) / 5); haze(ellipse(x, 330 - h * .5, 90 + d * 80, h), '#7d838a', .38 * clamp(1 - d / 1.4), 26); }
    drift(33, 30, [150, 120, 900, 340], d, { col: '#a7adb3', size: [1.5, 3.5], vy: 60, sway: 30, a: clamp(1 - d), glowA: .2 });
  });
  layer(1500, () => {
    fill(blob([[-420, 330], [-370, 296], [-250, 300], [-200, 334]]), '#121316');
    push(); translate(-310, 300); scale(.5); boy({ view: 'side', t, dim: .35, wind: .7, arm: [.3, .3], sling: { mode: 'hang' } }); pop();
  }, { rims: [{ dir: [1, -.5], col: C.moonRim, w: 2.5, a: .9, glow: .6 }] });
  layer(800, () => drift(52, 24, [-620, -300, 620, 600], t, { col: C.orG, size: [1.4, 3], vy: -28, sway: 16, a: .6 }));
}

// ———————————————————— 8. the hero: the disc changes owner ————————————————————
function hero(t) {
  const lt = t - T.hero, u = lt / (DUR - T.hero);
  setCam({ z: lerp(-1000, -950, eio(u)), y: lerp(0, -26, eio(u)), x: lerp(-6, 6, u) });
  begin();
  sky(t, { hy: 320, seed: 8, n: 100, spark: 5 });
  moon(0, -40, 400);
  ridge(t, 330, { fires: 5, seed: 16, glowK: .55 });
  layer(3200, () => {      // the fallen giant at the far right: a crest lying on the ground
    push(); translate(520, 345); rotate(Math.PI / 2 - .04); scale(.33); giant({ t, eyes: 0, sil: true, crest: 5, spear: false }); pop();
  }, { rims: [RIM.moon(2, .7)] });
  layer(400, () => {
    const d = Math.max(0, t - T.land);
    haze(ellipse(120, 300, 700, 60), '#7d838a', .16 * clamp(1 - d / 4), 34);
    drift(36, 26, [-600, 0, 700, 400], t, { col: '#a7adb3', size: [1.2, 3], vy: 18, sway: 40, a: .45, glowA: .2 });
  });
  layer(210, () => {
    const rock = [[-1200, 470], [-520, 380], [-300, 336], [-120, 318], [130, 320], [320, 342], [560, 400], [1200, 480], [1200, 1400], [-1200, 1400]];
    fill(poly(rock, 26), lin(0, 312, 0, 900, '#191b1f', C.floor));
    stones(29, [[-520, 420, -220, 700], [240, 430, 560, 700]], 9);
    shadow(0, 322, 120, 14, .7);
  }, { rims: [{ dir: [0, -1], col: C.moonRim, w: 3, a: .9, glow: .5 }] });
  layer(200, () => {
    push(); translate(0, 322); scale(2.4); boy({ view: 'front', t, dim: 0, wind: .9, sling: { mode: 'hang' } }); pop();
  }, { rims: [{ dir: [0, -1], col: C.moonRim, w: 4, a: 1, glow: .7 }, RIM.side(3, .8, -1), RIM.side(3, .8, 1)] });
  layer(-400, () => drift(81, 7, [-560, -700, 560, 900], t, { col: '#c8d1d8', size: [4, 8], vy: -24, sway: 30, a: .35, glowA: .3 }), { blur: 7 });
}

const SHOTS = [[0, hook], [T.ots, ots], [T.card, card], [T.sling, sling], [T.flight, flight], [T.impact, impact], [T.fall, fallShot], [T.hero, hero]];
function draw(t) {
  t = clamp(t, 0, DUR - 1e-4);
  let f = SHOTS[0][1]; for (const [t0, fn] of SHOTS) if (t >= t0) f = fn;
  return f(t) || {};
}

// sound and cue events for the mixer
const events = [
  { t: 0, type: 'braam' }, { t: 0, type: 'wind' }, { t: .95, type: 'creak' }, { t: T.ots, type: 'tilt' }, { t: 4.35, type: 'clank' },
  { t: T.eyes, type: 'eyes' }, { t: T.card, type: 'numeral' }, { t: T.card + .05, type: 'shimmer' }, { t: T.sling, type: 'whirl', d: T.release - T.sling },
  { t: T.cut, type: 'cut' }, { t: T.release, type: 'release' }, { t: T.release + .04, type: 'whistle', d: T.impact - T.release - .04 },
  { t: T.impact, type: 'impact' }, { t: T.impact + .03, type: 'shatter' }, { t: T.impact + .05, type: 'ring' }, { t: T.fall + .05, type: 'rattle' },
  { t: T.land, type: 'land' }, { t: T.hero, type: 'swell' }, { t: 12.4, type: 'scarf' }, { t: 14.4, type: 'final' },
];
for (const s of [T.ots, T.card, T.sling, T.flight, T.impact, T.fall, T.hero]) events.push({ t: s, type: 'shot' });

async function ready() {
  const tl = await (await fetch('timeline.json')).json();
  setType({
    chunks: tl.chunks,
    titles: [
      { t0: 0, t1: 3.9, leave: true, y: 300, size: 128, lh: 1.03, lines: [{ text: 'NO ARMOR.' }, { text: 'ONE STONE.' }, { text: 'BEAT A GIANT?', col: 'or' }] },
      { t0: T.hero + .05, t1: DUR + .01, enter: true, y: 330, size: 128, lh: 1.03, lines: [{ text: 'WAS IT LUCK' }, { text: 'OR SKILL?', col: 'or' }] },
    ],
    cards: [{ t0: T.card, t1: T.sling, num: '1', label: 'STONE', y: 560, size: 430, ly: 905, lsize: 120 }],
    tags: [{ t0: T.sling, t1: T.impact, num: '1', label: 'STONE' }],
    channel: { name: 'Simplifyed Explains', mark: 'SE' },
  });
  for (const L of tl.lines) events.push({ t: L.t, type: 'voice', id: L.id });
}
export const FILM = { dur: DUR, draw, events, ready };
