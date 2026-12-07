# Marvel Style — our demo

One example among many. Don't reuse its story, arc, shots, props or timings.

Demo: *One Stone* (15.0 s) · `test.mp4` · source in [`demo/`](demo/) · 1080×1920 at 30 fps

David and Goliath (public domain) told in seven short lines: a shepherd boy with no armour, a giant in bronze, one stone, a silence, one hit, the fall, and the moon that framed the giant ends up framing the boy. English narration with word-by-word captions; the channel tag "Simplifyed Explains" top left throughout.

## Story & structure

Logline: a shepherd boy with no armour faces a giant in bronze with one stone; the giant falls, and the moon that framed the giant now frames the boy.

Arc: the paradox hook (title over small against colossal) → the threat (over the shoulder, the eyes ignite) → the weapon counted (countdown card "1 STONE") → the sling's ring of light → the music cuts dead → the stone's flight in silence → flash and shockwave → the giant topples across the moon → the boy in the empty disc → the question to the viewer.

Native moves spent: *the paradox hook*, *small against colossal*, *the countdown card* (its label carried on as the chapter tag), *flash and shockwave* after a real silence, *the disc changes owner*, *the question to the viewer*.

## Shots

| # | Time | Shot | Camera |
|---|---|---|---|
| 1 | 0–4.0 | hook: the giant against the moon, glowing slit eyes, camp fires on the far ridge; the boy small on a rock at left; title "NO ARMOR. / ONE STONE. / BEAT A GIANT?" | push-in 4 %, slight tilt up |
| 2 | 4.0–6.4 | over the boy's shoulder (his cape and curls lower left); the giant towers, moon behind the helmet, fire wash from below; the eyes ignite on "bronze" | tilt up 530 px + push 3 % |
| 3 | 6.4–8.0 | countdown card: orange "1", grey "STONE", the stone in a ring of light | push 3 % |
| 4 | 8.0–9.6 | profile, low angle: the sling whirls overhead as a ring of emerald light (far half behind the head); release at 9.4 | push 4 %, a jolt on the release |
| 5 | 9.6–10.4 | the stone, a white point with an orange trail, climbs to the forehead | accelerating push (×1.5) |
| 6 | 10.4–10.8 | impact: two white flash frames, a starburst, three rings, a glowing crack, the head snaps back, crest feathers torn off | decaying shake |
| 7 | 10.8–12.0 | wide: the giant, a silhouette with a moon rim, topples across the disc and out of it; dust on landing (11.75) | slight pull back |
| 8 | 12.0–15.0 | the boy centred in front of the moon on a rock, cape in the wind; title "WAS IT LUCK / OR SKILL?" | push-in 5 % + rise |

## Narration and captions

Kokoro `am_onyx` (median pitch 87 Hz, like the reference's ≈ 90–100 Hz), speeds 0.78–0.9. Every line passes `asr_check.py`, and the final mix transcribes word for word. "A shepherd boy." was heard as "a separate boy" in every take, so line 1 became "Just a shepherd boy."; foley in the speech band under "boy" (an armour creak, the cape's flutter) made the mix read "Bali", so the creak moved into a pause and the flutter was high-passed above 2.2 kHz.

| Id | Time | Line | Keyword |
|---|---|---|---|
| L1 | 0.30 | Just a shepherd boy. | shepherd (hero) |
| L2 | 2.45 | No armor. | armor (orange) |
| L3 | 4.05 | Against him, a giant in bronze. | giant (orange) |
| L4 | 6.55 | One stone. | stone (hero) |
| L5 | 8.10 | One sling. | sling (hero) |
| L6 | 10.95 | The giant fell. | fell (orange) |
| L7 | 12.45 | Years later, that boy became king. | king (hero) |

Captions are burned in; `subtitles_en.srt` ships beside the film. The first word is on screen at frame 0 (the thumbnail).

## Palette

Ground `#0F1112`; sky top `#0B0D10` to a warm horizon `#1A1816`; moon `#C3CCD3` (centre `#D4DBE0`), rim `#DDE4EA`; hero emerald `#20BE6B` / `#12653C` / `#0C4A2B`, keyword `#67F0A4`; orange `#F35F1F` (titles, numeral), `#ED6124` (keywords), `#DE581F` (tag), glows `#FAAC4C` / `#FBC155`, eyes `#FFE29A`; the giant charcoal `#262930` / `#17191D` with bronze dimmed toward the ground; the boy's tunic brown wool `#7D6A55` / `#55473A`.

## Score and sound

75 BPM (a beat = 0.8 s), D minor, cuts on beats (4.0, 6.4, 8.0, 9.6, 10.4, 12.0).

| Section | Time | Music | Foley |
|---|---|---|---|
| Hook | 0–4.0 | brass braam (tuba, trombones, horn) + timpani + gran cassa on frame 0, a synth growl; contrabass and cello drone; sub pulses on beats from 1.6; ticking 16ths; cello spiccato ostinato | wind, camp murmur, fire crackle, armour creaks |
| Threat | 4.0–6.4 | tuba swell, horns A3/D4 swelling to the card, violin tremolo D5/E♭5 from the eyes | tilt whoosh, clank, eye ignite |
| Card | 6.4 | timpani + gran cassa + tuba/trombone stabs | thump + metallic shing, shimmer |
| Sling | 8.0–9.1 | timpani roll, violin tremolo riser, noise riser; **cut dead at 9.1** (gated after the reverb) | one whoosh a revolution, faster and louder |
| Silence | 9.1–10.4 | nothing | release snap 9.4, a faint whistle (≈ −42 dB) |
| Impact | 10.4 | timpani, gran cassa, crash, low brass stabs, a sub drop | boom + metallic clang + debris; a 3.9/7 kHz ring fading over 2 s |
| Fall | 10.8–12.0 | contrabass creeps back; soft timpani on the landing | armour rattle, landing thud + rumble + debris |
| Hero | 12.0–15.0 | D major: basses, cellos, violas, trombone, horns F♯3/A3, violins D5/F♯5; final hit at 14.4 | wind, cape flutter (above 2.2 kHz) |

Mix (in `audio/mix.py`): voice compressed, ≈ 9.5 dB over the bed; the score ducks ≈ 9 dB and foley ≈ 3 dB under the voice; ambience drops to ≈ −18 dB through the silence and the stunned fall. Master −14.0 LUFS, LRA 2.6 LU, true peak −1.6 dB. The impact is the loudest moment, 30 dB over the silence before it.

## Build notes and which file draws what

- `js/flat.js`: the engine: scene + emissive canvases; `layer(z, fn, { rims, atop, blur, grain })` with **silhouette rims** computed from the layer's alpha (the band whose neighbour toward the light is empty; pixels beyond the frame count as inside) and a screen-space wash on the layer's own pixels (the fires' warm light from below); the grain tile anchored to each layer's matrix; path helpers, `fill` (stamps black into the emissive layer unless it glows), `fold`, `lines`, `halo`, `haze`, `eyes`, `ring`, `sparkle`, `stars`, `drift`, `shadow`.
- `js/post.js`: bloom from the emissive canvas and the brightest pixels, contrast, vignette, the flash colour; the type canvas is composited after the grade.
- `js/type.js`: captions laid out per chunk and revealed word by word (fade + 10 px rise over 0.12 s), keywords coloured; hook/question titles; the countdown numeral (1.35 → 1 with an overshoot); the chapter tag; the channel tag; stamps; `window.TEXTS` (the card and the tag that carries its label are one piece for `readcheck`).
- `js/cast.js`: the boy (side, back and front views; the emerald cape as a smooth closed curve with a two-tone fold and fold lines; the sling hanging or whirling, its ring split into a far half drawn behind the body and a near half in front) and the giant (scale armour, pauldrons, shield, spear, a fan of crest feathers, glowing eye slits, a crack that grows from the hit point, silhouette mode).
- `js/film.js`: the eight shots, camera paths, the moon, ridge and ground sets, and `window.EV` for the mixer.
- `tools/timeline.py`: narration word timings → `timeline.json` (caption words with keywords, line placements, shots); it never rewrites the committed file unless `UPDATE=1`.
- `audio/score.py`, `audio/mix.py`: the score from the page's events; foley, ambience, ducking and the silence.
- First look at the rims: per-part rim strokes read as outlines on tall thin parts (legs, the spear); rims computed once per layer from its alpha fixed it and are the style's way.
- Render: 450 frames in about 30–50 s with 4 workers.
