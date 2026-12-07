"""timeline.py: the single source of truth. Line placements + narration word timings → timeline.json
(caption words with keywords, the shot table, the narration placements) for the page, the score and the mixer."""
import json, os, re
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get('OUT', os.path.join(HERE, 'out'))
words = json.load(open(os.path.join(OUT, 'voice', 'words.json')))
durs = json.load(open(os.path.join(OUT, 'voice', 'dur.json')))

DUR = 15.0
SHOTS = [('hook', 0.0), ('ots', 4.0), ('card', 6.4), ('sling', 8.0), ('flight', 9.6), ('impact', 10.4), ('fall', 10.8), ('hero', 12.0)]
LINES = {'L1': 0.30, 'L2': 2.45, 'L3': 4.05, 'L4': 6.55, 'L5': 8.10, 'L6': 10.95, 'L7': 12.45}
# keywords per line: hero colour for the hero and his tools, orange for danger and loss
KEY = {'L1': {'shepherd': 'hero'}, 'L2': {'armor': 'or'}, 'L3': {'giant': 'or'}, 'L4': {'stone': 'hero'},
       'L5': {'sling': 'hero'}, 'L6': {'fell': 'or'}, 'L7': {'king': 'hero'}}
# a caption never runs into the next shot unless the voice does
CLIP = {'L3': 6.4, 'L4': 8.0, 'L5': 9.6}
text = {L['id']: L['text'] for L in json.load(open(os.path.join(HERE, 'lines.json')))}

chunks = []
for lid, t0 in LINES.items():
    shown = text[lid].split()                      # caption words as written (the voice may differ in case)
    heard = words[lid]
    assert len(shown) == len(heard), f'{lid}: {len(shown)} caption words vs {len(heard)} timed words'
    ws = []
    for w, (_, a, b) in zip(shown, heard):
        bare = re.sub(r'[^a-z]', '', w.lower())
        ws.append({'w': w, 't': round(t0 + max(0.0, a), 3), 'end': round(t0 + b, 3), 'k': KEY[lid].get(bare)})
    chunks.append({'line': lid, 't0': ws[0]['t'], 'end': ws[-1]['end'], 'words': ws})
chunks[0]['t0'] = 0.0; chunks[0]['words'][0]['t'] = -0.15   # the hook's first word is on screen at frame 0 (the thumbnail)
for i, c in enumerate(chunks):
    nxt = chunks[i + 1]['t0'] if i + 1 < len(chunks) else DUR
    c['t1'] = round(min(nxt, c['end'] + 0.6, CLIP.get(c['line'], 99), DUR), 3)
shots = [{'id': s, 't0': t, 't1': (SHOTS[i + 1][1] if i + 1 < len(SHOTS) else DUR)} for i, (s, t) in enumerate(SHOTS)]
lines = [{'id': lid, 't': t0, 'dur': durs[lid], 'end': round(t0 + words[lid][-1][2], 3)} for lid, t0 in LINES.items()]
tl = {'dur': DUR, 'fps': 30, 'shots': shots, 'lines': lines, 'chunks': chunks}
json.dump([{'t0': c['t0'], 't1': c['t1'], 'text': ' '.join(w['w'] for w in c['words'])} for c in chunks],
          open(os.path.join(OUT, 'cues.json'), 'w'), indent=1)
# the page reads the committed timeline.json; a new voice render that moves a word by more than a frame is reported
mine = os.path.join(HERE, 'timeline.json')
if os.environ.get('UPDATE') == '1' or not os.path.exists(mine):
    json.dump(tl, open(mine, 'w'), indent=1); print('timeline.json written')
else:
    old = json.load(open(mine))
    drift = max(abs(a['t'] - b['t']) for oc, nc in zip(old['chunks'], chunks) for a, b in zip(oc['words'], nc['words']))
    print(f'word timing vs the committed timeline.json: max drift {drift * 1000:.0f} ms' + ('  → run with UPDATE=1 to rewrite it' if drift > 1 / 30 else ''))
for c in chunks: print(f"{c['t0']:6.2f}-{c['t1']:6.2f}  " + ' '.join(w['w'] + (f"[{w['k']}]" if w['k'] else '') for w in c['words']))
