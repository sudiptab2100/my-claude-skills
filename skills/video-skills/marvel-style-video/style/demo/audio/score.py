"""score.py: the original score for "One Stone", from the shared event list (events.json).
A hybrid trailer bed in D minor at 75 BPM (a beat = 0.8 s): a brass braam on frame 0, sub pulses on the beat, ticking
16ths and a low-string ostinato; a riser that cuts dead after "One sling."; one hit on the impact; a D major swell for
the hero. Samples (VSCO 2 CE, CC0) plus numpy synthesis. → $OUT/score.wav (48 kHz stereo)"""
import json, os, sys
import numpy as np, soundfile as sf
LIB = os.environ.get('LIB') or sys.exit('set LIB to the library folder')
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, add, limit, noise, hp, lp, bp, t_, env_exp, norm

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get('OUT', os.path.join(HERE, 'out'))
ev = json.load(open(os.path.join(OUT, 'events.json')))
DUR = ev['dur']
T = {}
for e in ev['ev']: T.setdefault(e['type'], []).append(e['t'])
CUT, IMPACT, LAND, HERO, FINAL, CARD, SLING, OTS = T['cut'][0], T['impact'][0], T['land'][0], T['swell'][0], T['final'][0], T['numeral'][0], T['whirl'][0], T['tilt'][0]
B = .8
S.seed(11)
E = []
def n(t, inst, p, d, v, pan=0.0, g=1.0, **kw): E.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, gain=g, **kw))

# —— 1. the hook: braam, drone, ostinato ——
n(0, 'tuba', 'D2', 2.6, .95, 0, 1.15, release=.8)
n(0, 'trombone', 'D2', 2.6, .9, -.15, .95, release=.8)
n(0, 'trombone', 'A2', 2.6, .85, .15, .85, release=.8)
n(0, 'horn', 'D3', 2.8, .8, 0, .8, release=.9)
n(0, 'timpani', 'D2', 1.5, .9, 0, 1.0)
n(0, 'gran_cassa', None, None, .9, 0, 1.0)
n(0, 'contrabass', 'D2', CUT + .3, .55, 0, .95, release=.2)
n(0, 'cellos', 'D3', CUT + .3, .38, .1, .6, release=.2)
ost = ['D2', 'D2', 'F2', 'D2', 'E2', 'D2', 'A2', 'D2']
k = 0; t = 1.6
while t < CUT - .05:
    if not (CARD - .05 < t < CARD + .75):
        n(t, 'cellos_spic', ost[k % 8], .2, .55 if k % 2 == 0 else .42, -.1, .75 if t > OTS else .55)
    k += 1; t = 1.6 + k * B / 2
# —— 2. the threat: brass swell into the card, tremolo on the eyes ——
n(OTS, 'tuba', 'D2', CARD - OTS, .75, 0, .85, attack=.7, release=.25)
n(OTS + .8, 'horn', 'A3', CARD - OTS - .8, .7, -.2, .75, attack=1.0, release=.2)
n(OTS + .8, 'horn', 'D4', CARD - OTS - .8, .7, .2, .65, attack=1.0, release=.2)
n(T['eyes'][0] - .1, 'violins_trem', 'D5', CARD - T['eyes'][0] + .1, .5, -.3, .55, attack=.4, release=.1)
n(T['eyes'][0] - .1, 'violins_trem', 'Eb5', CARD - T['eyes'][0] + .1, .5, .3, .5, attack=.4, release=.1)
# —— 3. the card: one hit ——
n(CARD, 'timpani', 'D2', 1.2, 1.0, 0, 1.2); n(CARD, 'gran_cassa', None, None, 1.0, 0, 1.1)
n(CARD, 'tuba_stac', 'D2', .5, 1.0, 0, 1.0); n(CARD, 'trombone_stac', 'D3', .5, .9, 0, .8)
# —— 4. the sling: a timpani roll and a string riser, cut dead ——
for i in range(16): n(SLING + i * (CUT - SLING) / 16, 'timpani', 'A2', .25, .3 + .55 * i / 16, 0, .7)
n(SLING, 'violins_trem', 'A4', CUT - SLING, .45, -.3, .6, attack=.8)
n(SLING, 'violins_trem', 'D5', CUT - SLING, .45, .3, .6, attack=.8)
n(SLING + .35, 'violins_trem', 'Eb5', CUT - SLING - .35, .5, 0, .5, attack=.5)
# —— 5. the impact ——
n(IMPACT, 'timpani', 'D2', 2.0, 1.0, 0, 1.4); n(IMPACT, 'gran_cassa', None, None, 1.0, 0, 1.3); n(IMPACT, 'crash', None, None, .9, .2, .8)
n(IMPACT, 'tuba_stac', 'D2', .6, 1.0, 0, 1.2); n(IMPACT, 'trombone_stac', 'D2', .6, 1.0, -.15, 1.0)
n(IMPACT, 'trombone_stac', 'A2', .6, 1.0, .15, .9); n(IMPACT, 'horn_stac', 'D3', .6, 1.0, 0, .9)
# —— the fall: the drone creeps back, a soft hit on the landing ——
n(IMPACT + .8, 'contrabass', 'D2', HERO - IMPACT - .8, .35, 0, .55, attack=.6, release=.2)
n(LAND, 'timpani', 'D2', 1.0, .6, 0, .9); n(LAND, 'gran_cassa', None, None, .7, 0, .8)
# —— 6. the hero: D major ——
n(HERO, 'contrabass', 'D2', DUR - HERO, .55, 0, .9, attack=.3, release=.8)
n(HERO, 'cellos', 'D3', DUR - HERO, .5, .1, .8, attack=.4, release=.8)
n(HERO, 'violas', 'A3', DUR - HERO, .45, -.1, .7, attack=.5, release=.8)
n(HERO, 'trombone', 'D2', DUR - HERO - .4, .6, 0, .7, attack=.4, release=.5)
n(HERO + .2, 'horn', 'F#3', DUR - HERO - .2, .65, -.2, .8, attack=.5, release=.8)
n(HERO + .2, 'horn', 'A3', DUR - HERO - .2, .65, .2, .75, attack=.5, release=.8)
n(HERO + .4, 'violins', 'D5', DUR - HERO - .4, .45, -.25, .6, attack=.8, release=.8)
n(HERO + .4, 'violins', 'F#5', DUR - HERO - .4, .42, .25, .55, attack=.8, release=.8)
n(FINAL, 'timpani', 'D2', 1.0, .95, 0, 1.1); n(FINAL, 'gran_cassa', None, None, .9, 0, 1.0); n(FINAL, 'crash', None, None, .6, -.2, .55)
n(FINAL, 'tuba_stac', 'D2', .6, .95, 0, 1.0); n(FINAL, 'horn_stac', 'D3', .5, .9, 0, .8); n(FINAL, 'trombone_stac', 'A2', .5, .9, 0, .8)

mix = S.render(E, dur=DUR + .6)
N = len(mix)

# —— synthesis: sub pulses, ticks, a noise riser, the braam's growl, the impact's drop ——
def sub(f=73.4, d=.6, v=1.0):
    tt = t_(d); x = np.sin(2 * np.pi * f * tt) * env_exp(d, .16) + .35 * np.sin(4 * np.pi * f * tt) * env_exp(d, .08) + .18 * np.sin(6 * np.pi * f * tt) * env_exp(d, .05)
    return x * v
def tick(v=1.0):
    d = .05; return hp(noise(d), 7000) * env_exp(d, .008) * v
syn = np.zeros((N, 2), np.float32)
b = 2
while b * B < CUT - .01:
    tb = b * B
    if not (CARD - .05 < tb < CARD + .3): add(syn, sub(v=.55 if tb < OTS else .75), tb, .9, 0)
    b += 1
k = 4
while k * B / 4 < CUT - .01:
    tk = k * B / 4; add(syn, tick(.9 if k % 4 == 0 else .5), tk, .16, (.25 if k % 2 else -.25)); k += 1
rd = CUT - SLING; tt = t_(rd)
riser = np.zeros(len(tt))
for i in range(0, len(tt), 960):
    hi = min(len(tt), i + 960); f = 400 + 5000 * (i / len(tt)) ** 2
    riser[i:hi] = bp(noise((hi - i) / SR + .05), f * .7, f * 1.3)[-(hi - i):]
add(syn, norm(riser) * (tt / rd) ** 2 * .5, SLING, .5, 0)
gt = t_(2.4); growl = np.sign(np.sin(2 * np.pi * 73.4 * gt)) * .5 + np.sin(2 * np.pi * 36.7 * gt)
growl = lp(growl, 650) * np.minimum(1, gt / .03) * env_exp(2.4, .9)
add(syn, norm(growl) * .55, 0, .6, 0)
dd = t_(1.6); drop = np.sin(2 * np.pi * np.cumsum(80 - 45 * np.minimum(1, dd / 1.2)) / SR) * env_exp(1.6, .45)
add(syn, drop, IMPACT, 1.0, 0)
add(syn, sub(73.4, .9, 1.0), FINAL, .8, 0)
mix[:N] += syn[:N] * .8

mix = S.room(mix, size=.55, mix=.16)
# the music cuts dead after "One sling." and comes back with the impact (the gate is after the reverb: real silence)
g = np.ones(N)
a, z = int(CUT * SR), int((IMPACT - .004) * SR)
g[a:z] = 0; f = int(.015 * SR); g[a - f:a] = np.linspace(1, 0, f)
mix = mix * g[:, None]
mix = np.stack([limit(mix[:, 0], .95), limit(mix[:, 1], .95)], 1)[:int(DUR * SR)]
os.makedirs(OUT, exist_ok=True)
sf.write(os.path.join(OUT, 'score.wav'), mix.astype(np.float32), SR)
print('score', round(mix.shape[0] / SR, 2), 's, instruments:', sorted({e['inst'] for e in E}))
