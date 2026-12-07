// post.js: WebGL2 finishing pass. Bloom from the emissive canvas (plus the brightest scene pixels), a gentle contrast
// curve, vignette and a flash colour; the type canvas is composited after the grade so its colours stay exact.
// The bloom pyramid is adapted from the Zelva Studio Style's post.js, itself adapted from 80s Cel Anime's post.js
// (MIT, Lemo-Opuscar).
const VS = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = p*.5+.5; gl_Position = vec4(p,0,1); }`;
const PRE = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D scene, glow; uniform vec2 px; uniform float thr, sk, gk;
vec3 tap(vec2 q){ vec3 s = texture(scene,q).rgb; float l = dot(s, vec3(.3,.55,.15)); return texture(glow,q).rgb * gk + s * smoothstep(thr, thr+.2, l) * sk; }
void main(){ vec3 c = tap(uv) * .4 + (tap(uv+px*vec2(1,1)) + tap(uv+px*vec2(-1,1)) + tap(uv+px*vec2(1,-1)) + tap(uv+px*vec2(-1,-1))) * .15; o = vec4(c,1); }`;
const DOWN = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D src; uniform vec2 px;
void main(){ vec3 c = texture(src,uv).rgb*.25 + (texture(src,uv+px*vec2(1,1)).rgb + texture(src,uv+px*vec2(-1,1)).rgb + texture(src,uv+px*vec2(1,-1)).rgb + texture(src,uv+px*vec2(-1,-1)).rgb)*.1875; o = vec4(c,1); }`;
const BLUR = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D src; uniform vec2 dir;
void main(){ float w[5] = float[](.2270270270, .1945945946, .1216216216, .0540540541, .0162162162);
  vec3 c = texture(src,uv).rgb*w[0]; for(int i=1;i<5;i++){ c += (texture(src,uv+dir*float(i)*1.6).rgb + texture(src,uv-dir*float(i)*1.6).rgb)*w[i]; } o = vec4(c,1); }`;
const COMP = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D scene, b1, b2, b3, b4, subs; uniform vec2 res;
uniform float bloom, wide, sat, contrast, vig, expo, flash, hasSubs, subsA;
uniform vec3 flashCol;
const vec3 LW = vec3(.299,.587,.114);
void main(){
  vec3 c = texture(scene, uv).rgb * expo;
  vec3 B = texture(b1,uv).rgb*.55 + texture(b2,uv).rgb*.6 + texture(b3,uv).rgb*.5;
  vec3 Wd = texture(b3,uv).rgb*.4 + texture(b4,uv).rgb*.9;
  c = 1.0 - (1.0 - c) * (1.0 - clamp(B * bloom + Wd * wide, 0.0, 1.0));   // screen-add the bloom
  float l = dot(c, LW);
  c = clamp(mix(vec3(l), c, sat), 0.0, 1.0);
  c = mix(c, c*c*(3.0-2.0*c), contrast);
  vec2 d = (uv - .5) * vec2(1.0, res.y/res.x) * vec2(1.0, .56);
  c *= 1.0 - vig * smoothstep(.12, .85, dot(d,d) * 2.0);
  c = mix(c, flashCol, clamp(flash, 0.0, 1.0));
  if (hasSubs > .5) { vec4 sb = texture(subs, uv); c = mix(c, sb.rgb / max(sb.a, 1e-4), sb.a * subsA); }
  o = vec4(clamp(c, 0., 1.), 1);
}`;

export function makePost(cv) {
  const gl = cv.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha: false });
  if (!gl) throw new Error('WebGL2 unavailable');
  const W = cv.width, H = cv.height;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const prog = fs => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
  const P = { pre: prog(PRE), down: prog(DOWN), blur: prog(BLUR), comp: prog(COMP) };
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = (w, h) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const fbo = (w, h) => { const t = tex(w, h), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
  const tScene = tex(W, H), tGlow = tex(W, H), tSubs = tex(W, H);
  const L = [2, 4, 8, 16].map(d => ({ a: fbo(Math.ceil(W / d), Math.ceil(H / d)), b: fbo(Math.ceil(W / d), Math.ceil(H / d)) }));
  const U = (p, n) => gl.getUniformLocation(p, n);
  const draw = target => { if (target) { gl.bindFramebuffer(gl.FRAMEBUFFER, target.f); gl.viewport(0, 0, target.w, target.h); } else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); } gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  const bindT = (unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); };
  const upload = (t, c, premul = false) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premul); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); };

  const params = { thr: .86, sk: .2, gk: 1.0, bloom: .85, wide: .35, sat: 1.04, contrast: .12, vig: .32, expo: 1.0, flash: 0, flashCol: [1, .97, .9], subsA: 1 };
  function render(scene, glow, subs = null, over = {}) {
    const o = Object.assign({}, params, over);
    upload(tScene, scene); upload(tGlow, glow); if (subs) upload(tSubs, subs, true);
    gl.useProgram(P.pre); bindT(0, tScene); bindT(1, tGlow);
    gl.uniform1i(U(P.pre, 'scene'), 0); gl.uniform1i(U(P.pre, 'glow'), 1); gl.uniform2f(U(P.pre, 'px'), 1 / W, 1 / H);
    gl.uniform1f(U(P.pre, 'thr'), o.thr); gl.uniform1f(U(P.pre, 'sk'), o.sk); gl.uniform1f(U(P.pre, 'gk'), o.gk);
    draw(L[0].a);
    for (let i = 0; i < L.length; i++) {
      const lv = L[i];
      if (i > 0) { gl.useProgram(P.down); bindT(0, L[i - 1].a.t); gl.uniform1i(U(P.down, 'src'), 0); gl.uniform2f(U(P.down, 'px'), 1 / L[i - 1].a.w, 1 / L[i - 1].a.h); draw(lv.a); }
      gl.useProgram(P.blur); gl.uniform1i(U(P.blur, 'src'), 0);
      bindT(0, lv.a.t); gl.uniform2f(U(P.blur, 'dir'), 1 / lv.a.w, 0); draw(lv.b);
      bindT(0, lv.b.t); gl.uniform2f(U(P.blur, 'dir'), 0, 1 / lv.a.h); draw(lv.a);
    }
    const p = P.comp; gl.useProgram(p);
    bindT(0, tScene); for (let i = 0; i < 4; i++) bindT(i + 1, L[i].a.t); bindT(5, tSubs);
    ['scene', 'b1', 'b2', 'b3', 'b4', 'subs'].forEach((n, i) => gl.uniform1i(U(p, n), i));
    gl.uniform2f(U(p, 'res'), W, H); gl.uniform1f(U(p, 'hasSubs'), subs ? 1 : 0);
    for (const k of ['bloom', 'wide', 'sat', 'contrast', 'vig', 'expo', 'flash', 'subsA']) gl.uniform1f(U(p, k), o[k]);
    gl.uniform3fv(U(p, 'flashCol'), o.flashCol);
    draw(null);
  }
  return { render, params, gl };
}
