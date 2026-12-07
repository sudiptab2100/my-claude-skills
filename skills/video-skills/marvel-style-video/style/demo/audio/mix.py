"""mix.py: voice + procedural foley + ambience + score → $OUT/mix.wav (48 kHz stereo), from events.json and
timeline.json. The voice is compressed and sits about 8 dB over the bed; the score ducks under it. Before the hit
everything but the sling falls silent; after it a high ring hangs over near-silence while the giant falls."""
import json, os, sys
import numpy as np, soundfile as sf, soxr
LIB = os.environ.get('LIB') or sys.exit('set LIB to the library folder')
sys.path.insert(0, LIB)
from core.audio.sfx import SR, add, limit, compress, noise, brown, lp, hp, bp, t_, env_exp, norm, thump, whoosh, clack, rumble, ignite, creak
from scipy.ndimage import maximum_filter1d, uniform_filter1d

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get('OUT', os.path.join(HERE, 'out'))
ev = json.load(open(os.path.join(OUT, 'events.json')))
tl = json.load(open(os.path.join(HERE, 'timeline.json')))
DUR = ev['dur']; N = int(DUR * SR)
rng = np.random.default_rng(5)
T = {}
for e in ev['ev']: T.setdefault(e['type'], []).append(e)
t1 = lambda k: T[k][0]['t']
CUT, IMPACT, RELEASE, LAND, HERO, SLING = t1('cut'), t1('impact'), t1('release'), t1('land'), t1('swell'), t1('whirl')

def buf(): return np.zeros((N, 2), np.float32)
voice, foley, amb = buf(), buf(), buf()

# —— voice ——
for L in tl['lines']:
    x, sr = sf.read(os.path.join(OUT, 'voice', L['id'] + '.wav'))
    if x.ndim > 1: x = x.mean(1)
    x = soxr.resample(x, sr, SR)
    x = hp(x, 70)
    x = compress(norm(x, .9), thr=.2, ratio=3.5)
    add(voice, x.astype(np.float32), L['t'], .95, 0)

# —— foley ——
def metal(f0=220, d=1.6, v=1.0, partials=(1, 1.52, 2.64, 4.18, 5.4)):
    tt = t_(d); x = sum(np.sin(2 * np.pi * f0 * p * tt + rng.random() * 6) * env_exp(d, .5 / (1 + i * .6)) / (1 + i * .5) for i, p in enumerate(partials))
    return norm(x + hp(noise(d), 2000) * env_exp(d, .01) * .6) * v
def boom(v=1.0):
    d = 2.4; tt = t_(d)
    x = np.sin(2 * np.pi * np.cumsum(62 - 30 * np.minimum(1, tt / 1.0)) / SR) * env_exp(d, .5)
    x += lp(noise(d), 500) * env_exp(d, .12) * .8 + hp(noise(d), 2500) * env_exp(d, .015) * .9
    return norm(x) * v
def ring(d=2.2, v=1.0):
    tt = t_(d); x = np.sin(2 * np.pi * 3900 * tt) + .45 * np.sin(2 * np.pi * 7000 * tt + 1)
    return x * np.minimum(1, tt / .06) * env_exp(d, .75) * v
def whistle(d, v=1.0):
    tt = t_(d); f = 2300 + 900 * (tt / d) ** 2
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (.4 + .6 * (tt / d) ** 2) + bp(noise(d), 1500, 5000) * .25 * (tt / d) ** 2
    return x * np.minimum(1, tt / .05) * v
def snap(v=1.0):
    x = clack(.55, 1) * .7; w = whoosh(.28, 1); out = np.zeros(len(w)); out[:len(x)] += x; out += w * .8
    return norm(out) * v
def cloth(d=2.0, v=1.0):
    tt = t_(d); return norm(bp(noise(d), 500, 3200) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 7 * tt + np.sin(tt * 3)))) * np.sin(np.pi * tt / d)) * v
def rattle(d=.9, v=1.0):
    out = np.zeros(int(d * SR)); k = 0.0
    while k < d - .06:
        c = clack(.45 + rng.random() * .3, .4 + .6 * k / d); s = int(k * SR); out[s:s + len(c)] += c[:len(out) - s]
        k += .03 + .06 * rng.random()
    return norm(out) * v
def debris(d=1.4, v=1.0):
    out = lp(brown(d), 900) * env_exp(d, .4) * .7
    for i in range(22):
        c = clack(.35 + rng.random() * .4, rng.random()); s = int((rng.random() ** 1.6) * (d - .1) * SR); out[s:s + len(c)] += c[:len(out) - s] * .6
    return norm(out) * v
def crackle(d):
    x = lp(brown(d), 300) * .3
    for k in range(int(d * 18)):
        s = int(rng.uniform(0, d) * SR); tk = bp(noise(.01), 1500, 6000) * env_exp(.01, .002) * rng.uniform(.2, 1); x[s:s + len(tk)] += tk[:len(x) - s]
    return norm(x)

add(foley, creak(1) * .8, t1('creak'), .25, .3); add(foley, creak(1) * .6, t1('creak') + 1.0, .2, .35)   # armour creaks between the words
add(foley, lp(whoosh(.9, 1), 1800), t1('tilt') - .05, .35, 0)
add(foley, metal(180, 1.2, 1), t1('clank'), .3, .25)
add(foley, lp(ignite(1), 2500), t1('eyes') - .05, .32, 0)
add(foley, thump(1, 48), t1('numeral'), .7, 0); add(foley, metal(620, 1.4, 1, (1, 1.47, 2.09, 2.76, 3.9)), t1('numeral'), .32, 0)
tt = t_(1.4); add(foley, (np.sin(2 * np.pi * 4200 * tt) * .5 + np.sin(2 * np.pi * 6300 * tt) * .3) * (.6 + .4 * np.sin(2 * np.pi * 9 * tt)) * env_exp(1.4, .45), t1('shimmer'), .05, 0)
# the whirl: one whoosh a revolution, faster and louder (the page's phase law: 9 t + 6.6 t² rad)
k = 1
while True:
    lt = (-9 + np.sqrt(81 + 4 * 6.6 * 2 * np.pi * k)) / (2 * 6.6)
    if SLING + lt >= RELEASE: break
    add(foley, whoosh(.2, 1), SLING + lt - .1, .18 + .32 * lt / (RELEASE - SLING), -.1); k += 1
add(foley, snap(1), RELEASE, .5, .1)
add(foley, whistle(IMPACT - RELEASE - .04, 1), RELEASE + .04, .018, .2)
add(foley, boom(1), IMPACT, 1.0, 0); add(foley, metal(140, 2.2, 1), IMPACT, .55, 0)
add(foley, debris(1.0, 1), t1('shatter'), .35, -.1)
add(foley, ring(2.3, 1), t1('ring'), .045, 0)
add(foley, rattle(.9, 1), t1('rattle'), .3, .2)
add(foley, thump(1, 38), LAND, .75, .15); add(foley, rumble(1.6, 1), LAND, .42, .15); add(foley, debris(1.4, 1), LAND + .02, .32, .2)
add(foley, hp(cloth(2.2, 1), 2200), t1('scarf'), .05, -.3)   # kept above the voice's band

# —— ambience ——
def wind(d): tt = t_(d); return norm(bp(noise(d), 150, 800) * (.6 + .4 * np.sin(2 * np.pi * .21 * tt) * np.sin(2 * np.pi * .07 * tt + 1)))
def murmur(d): tt = t_(d); return norm(bp(brown(d), 180, 650) * (.7 + .3 * np.sin(2 * np.pi * .4 * tt)))
add(amb, wind(DUR), 0, .2, 0)
m = murmur(6.5); m[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR)); add(amb, m, 0, .06, .3)
c = crackle(6.5); c[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR)); add(amb, c, 0, .05, .4)
# the silence before the hit and the stunned fall after it: ambience nearly gone
g = np.ones(N)
def ramp(a, b, v0, v1):
    i, j = int(a * SR), int(b * SR); g[i:j] = np.linspace(v0, v1, j - i)
g[int(CUT * SR):int(IMPACT * SR)] = .12
ramp(CUT - .03, CUT, 1, .12); g[int(IMPACT * SR):int((IMPACT + .9) * SR)] = .08; ramp(IMPACT + .9, HERO, .08, .8); g[int(HERO * SR):] = .8; ramp(HERO, HERO + .5, .8, 1)

# —— score, ducked under the voice ——
score, _ = sf.read(os.path.join(OUT, 'score.wav'))
score = score[:N] if len(score) >= N else np.pad(score, ((0, N - len(score)), (0, 0)))
venv = np.abs(voice).max(1)
act = uniform_filter1d((maximum_filter1d(venv, int(.08 * SR)) > .02).astype(float), int(.12 * SR))
duck = 1 - .66 * act
VG, FG, AG, SG = 1.6, .9, .75, .55
fduck = 1 - .3 * act                                   # foley gives way a little to the words
mix = voice * VG + foley * (FG * fduck)[:, None] + amb * (AG * g)[:, None] + score * duck[:, None] * SG
mix = np.stack([limit(mix[:, 0], .95), limit(mix[:, 1], .95)], 1)
sf.write(os.path.join(OUT, 'mix.wav'), mix.astype(np.float32), SR)
def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
on = act > .5
bed = (foley * (FG * fduck)[:, None] + amb * (AG * g)[:, None] + score * duck[:, None] * SG).mean(1)
sil = slice(int((RELEASE + .12) * SR), int((IMPACT - .02) * SR))
print(f"mix {DUR}s  voice RMS {rms_db(voice.mean(1)[on] * VG):.1f} dB  bed under voice {rms_db(bed[on]):.1f} dB  "
      f"silence {rms_db(mix[sil].mean(1)):.1f} dB  impact peak {20 * np.log10(np.abs(mix[int(IMPACT * SR):int((IMPACT + .3) * SR)]).max() + 1e-9):.1f} dB")
from scipy.signal import welch
f, P = welch(mix.mean(1), SR, nperseg=8192)
lo = P[(f >= 20) & (f < 120)].sum(); rest = P[(f >= 120) & (f < 16000)].sum()
print(f"low end 20–120 Hz vs the rest: {10 * np.log10(lo / rest):.1f} dB")
if os.environ.get('DEBUG'):
    for name, x in [('score', score * duck[:, None] * SG), ('foley', foley * (FG * fduck)[:, None]), ('amb', amb * (AG * g)[:, None])]:
        print(f"  {name:6s} under voice {rms_db(x.mean(1)[on]):6.1f} dB   in silence {rms_db(x[sil].mean(1)):6.1f} dB")
