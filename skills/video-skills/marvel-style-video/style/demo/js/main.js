// main.js: the page contract (DUR, render(t), EV, TEXTS, READY)
import { scene, glow } from './flat.js';
import { makePost } from './post.js';
import { subs, drawType, texts } from './type.js';
import { FILM } from './film.js';

const out = document.getElementById('out');
const post = makePost(out);
const q = new URLSearchParams(location.search);
window.DUR = FILM.dur;
window.EV = FILM.events;
window.render = t => {
  const o = FILM.draw(t) || {};
  drawType(t, { captions: !q.get('nocaps') });
  post.render(scene, glow, subs, o.post || {});
};
window.TEXTS = t => texts(t);
Promise.all([document.fonts.load('850 74px Merriweather'), document.fonts.load('400 128px Anton'), document.fonts.load('800 34px Nunito')])
  .then(() => FILM.ready())
  .then(() => { window.render(0); window.READY = true; });
