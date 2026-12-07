# Marvel Style — Style Prompt

Made from a blank page; techniques from Scale Zoom Explainer (flat-space-explainer) in Lemo-Opuscar.
Default size: 1080×1920.

> Narrated hero-lore shorts in flat geometric vector: a near-black world lit like cinema, where the hero's own colour and burnt orange are the only saturated things. A hook title in heavy condensed caps at frame 0, word-by-word serif captions with coloured keywords, a huge glowing disc behind the hero, and one deep, slow voice over a trailer-style score.
> References (grammar only): three vertical comic-lore explainer shorts, analysed frame by frame (an origin, a countdown, a power ladder; the analysis is kept private and isn't included here); flat vector illustration with cinematic light. Copy none of their drawings, scripts, music or logos, and never name them in a film. "Marvel Style" is a private label: it never appears on screen or in the voice.

## 1. Essence, and what it is not

- **A hero's story in short, grave sentences, one picture per clause.** One deep voice tells it; every clause gets a new picture or a new camera move that shows literally what the sentence says.
- **Flat geometric figures in a dark world, lit like cinema.** Bodies are trapezoids, rectangles, capsules and circles with no outlines; light does the drama: bloom on every light source, rim light on silhouettes, glowing eyes, smoke and drifting particles.
- **Two saturated colours carry the frame**: the hero's colour (emerald unless the film needs another) and burnt orange (danger, fire, emphasis, numbers). Everything else is charcoal, steel and warm off-white; about two thirds of the frame is near-black.
- **The disc behind the figure.** The poster shot of every film: a figure centred in front of a huge circle (a moon, a sun, a black disc with a glowing ring).
- **Scale is the acting.** A small figure against a colossal one; faces are tiny or absent; menace is two glowing slits.
- **Words arrive with the voice.** A hook title in heavy condensed caps at frame 0 with its punch line in orange; then serif captions that appear word by word as they are spoken, one or two words in colour.

Not Scale Zoom Explainer (no guide character or scale readout; glows bloom softly instead of hard rings), not Silhouette Rhythm (narrated, not beat-driven; colour lives in the hero, not in the sky), not a comic book (no panels, halftones, balloons or ink lines), not anime (faces don't do the acting).

## 2. Materials & rendering

- **Canvas 2D, redrawn every frame** from a pure function of time, then one WebGL2 finishing pass (bloom, contrast, vignette, flash). Every random draw from a fixed seed; nothing carried from the previous frame.
- **Shapes**: polygons with slightly rounded corners (2–6 px), capsules, circles, smooth closed curves. **No outlines**, ever, on figures, props or sets; overlapping shapes are separated by value, not by a line.
- **Shading** (rule): each shape is a flat fill with a soft linear gradient (about ±8 % in value) from the lit side. Volume comes from three devices only: a **hard two-tone fold** (the shape split along one straight line into a lit and a shade colour), **highlight strips** (a thin lighter capsule along the lit edge of a limb, blade or plate) and **dark fold lines** (3–6 px darker strokes inside cloth and armour). No cast shadows between objects, except a soft contact shadow under feet.
- **Light** (rule): an emissive layer is drawn beside the scene and bloomed by the post pass. Light sources (moon, sun, fire, eyes, gems, magic, rims) draw into it; every opaque shape stamps black into it, so a glow never shows through a body.
  - **Rim light** (rule): a 2–7 px bright edge on the outer contour of a whole silhouette where it faces the light, and its bloom outside; computed from the figure's silhouette, never per part (per-part rims turn into outlines at every seam). Orange for fire and threat, pale `#DDE4EA` for the moon, the hero colour for the hero's own power. A backlit figure takes a top rim plus two weaker side rims.
  - **Light wash**: a warm or cold gradient laid only on a figure's own pixels (the fires' orange from below, a cold light from above).
  - **Glowing eyes**: two slits or slants, core `#FFE29A`, orange bloom; menacing eyes never have pupils.
  - **Soft volumes**: smoke, steam, dust and haze as blurred translucent shapes (blur 20–60 px); light shafts as translucent wedges with a soft edge.
- **Grain** (rule): a fine static grain anchored to each layer (it moves with its shapes and never boils), about ±4 % in value, over everything including the dark ground. No moving film grain at the master.
- **Particles**: slow embers, dust, snow or star fields on seeded paths; a few four-point sparkles that breathe slowly (±15 %, ~0.4 Hz). Particles never flicker.
- **Camera**: one multiplane camera; every layer sits at a depth, so pushes and pans give parallax. Everything that follows a subject (a flash centre, a ring, a trail) goes through one world → screen function.
- **Format**: 1080×1920 at 30 fps, drawn at output size.

## 3. Colour logic

- **Dark first** (rule): the ground is a cool near-black (`#0F1112`–`#16181C`, measured median `#0F1112`); floor bands `#090A0C`; about two thirds of the pixels sit under 16 % luminance. A scene may flood with one colour for a supernatural moment and drain back.
- **Two saturated colours** (rule):
  - the **hero colour**, by default emerald: lit `#20BE6B`, shade `#12653C`, deep `#0C4A2B`, caption keyword `#67F0A4`. It belongs to the hero, his tools and his kind of power.
  - **burnt orange**: type and numerals `#F35F1F`, caption keywords `#ED6124`, tags `#DE581F`, glows `#FAAC4C`, `#FBC155`. It means danger, fire, impact, emphasis and numbers.
- Another character gets a colour of its own only when it matters to the story (a rival's violet, a god's gold), one at a time, never orange or the hero colour.
- **Neutrals**: steel `#86929D` (light `#B5BEC6`, dark `#4A535C`), moon `#C8D1D8`, warm off-white `#ECEADB` (all type), dim label grey `#5B5B59`, charcoal masses `#1C1F24`–`#2A2E35`, a muted bronze `#8C6A45` for old metal.
- No pure white or pure black on screen, except a flash frame and the blackout.
- The hero colour may change per film (it's the protagonist's own); orange never changes.

## 4. Type & subtitles

- **Captions** (rule): Merriweather (OFL) at weight 850, sentence case as spoken, 74 px at 1080 wide, off-white `#ECEADB`, a 7 px dark outline `#0B0C0E` with round joins and a soft shadow (0, 6 px, blur 14 px, 60 % black). Centred; the block's centre at 72 % of the height (y ≈ 1385); at most two lines of up to ~860 px. **Word by word**: each word fades in and rises 10 px over 0.12 s at its spoken onset, in a layout fixed for the whole chunk (words never shift); the chunk clears at once at a clause boundary. One or two **keywords** per chunk take the hero colour (`#67F0A4`) or orange (`#ED6124`), by §3.
- **Hook and question titles** (rule): Anton (OFL) caps, 128 px, line height 1.0, in the top third (first baseline ≈ y 400): lines in off-white, the punch line in orange `#F35F1F`, a 6 px dark outline and a soft drop shadow. The hook is complete at frame 0 (it's the thumbnail) and leaves with a quick rise and fade; the question closes the film. Each stays at least (letters ÷ 15 + 1.5) s.
- **Countdown numeral**: Anton, orange, ≈ 420 px, centred in the upper half; a label under it in Anton 120 px dim grey `#5B5B59`. It lands at 1.35 → 1 scale with one overshoot in 0.2 s.
- **Chapter tag**: after a numeral, a 62 px orange rounded square with the number in off-white Anton 46 px and the label in off-white Anton 46 px, top left under the channel tag, until the chapter ends.
- **Channel tag** (rule): top left (x 48, y ≈ 86): a small mark and the channel name in Nunito ExtraBold 34 px, off-white at 72 % opacity, from the first frame to the last. In our demo: "Simplifyed Explains".
- **Stamps**: one or two words in Anton caps in a rounded box rotated −6°, with a 6 px outline in the hero colour or orange; they slam in at 1.4 → 1 in 0.15 s with a thud.
- Keep the caption band (66–80 % of the height) calm: no faces or key action under it. Titles live in the top third.
- Subtitle files: captions are burned in, so the film ships `subtitles_<lang>.srt`.

## 5. Motion quality

- 30 fps, everything on ones; ease-in-out for the camera, ease-out for arrivals.
- **The camera never stops** (rule): at least a 2–4 % push or a drift in every shot; parallax between at least three depths.
- **Statuesque figures**: poses hold; cloth, scarves, smoke and particles keep moving. Poses blend through keyframes; never switch in an `if`.
- **Big actions are short and hard**: anticipation, a 2–4 frame strike, a flash, shockwave rings, a shake that decays in about 0.4 s.
- Glows breathe slowly (±10 %, ~0.5 Hz); eyes ignite with a quick swell (0.25 s); embers rise and drift.
- Never moves: the channel tag; a caption word once it has landed.

## 6. Camera grammar

| Move | What it expresses | Can serve |
|---|---|---|
| Slow push-in on a centred figure (2–6 % a shot) | gravity, attention | the hero pose; a confession; a reveal |
| Low angle up at a giant, the small figure in the foreground | threat, scale | an enemy; a god; a monument |
| Over the shoulder (the hero's back a dark mass in the foreground) | facing the challenge | a duel; a negotiation; a decision |
| Crane or tilt up a tall shape | size revealed piece by piece | a giant; a tower; a machine |
| Fast push into a detail | impact, urgency | a strike; an alarm; an eye opening |
| Locked wide with drifting particles | aftermath, stillness | a loss; a fall; a vow |
| Decaying shake (0.4 s) | force | a hit; an explosion; a landing |

Framing: the subject on the vertical axis; at key moments it fills a third of the frame height; the top third is kept for titles, the 66–80 % band for captions. Transitions are made of light: a flash frame with shockwave rings, a colour flood, a cut to black held in silence then a slow fade up, a shape match (a moon becomes a portal, a stone becomes a glow), a shatter into shards. Hard cuts between clauses are fine; no page turns, no wipes, no dissolves longer than 6 frames.

## 7. Sound palette

- **Narrator** (rule): one deep male voice (median pitch ≈ 90–110 Hz), slow and grave, about 120–145 words a minute, short declarative sentences, 0.5–1 s pauses between clauses and up to 2 s before a reveal.
- **Score**: a hybrid trailer bed in a minor key: sub-bass pulses and booms, a low string drone or ostinato (cellos, basses), low brass braams and swells, ticking percussion, risers into hits; timpani, gran cassa and crash for impacts. No piano-and-strings ballad, no melody under the voice.
- **Silence as punctuation** (rule): before the biggest hit the music cuts dead for 0.5–1.6 s; after a catastrophe, a high ringing tone (3–7 kHz) over near-silence, fading in 1.5–2 s.
- **Foley**: every visible action: whooshes on pushes and swings, impacts on flashes, armour clanks, fire crackle, wind under particles, thuds on landings.
- **Mix**: voice compressed and about 8–10 dB over the bed, the bed ducking under it; master −14 LUFS, true peak ≤ −1 dB, loudness range ≤ 5 LU.

## 8. Native moves

- **The paradox hook.** Frame 0: a title states an impossible-sounding claim as a question over a mysterious silhouette, while the voice starts the story plainly. *Fits content like:* the man with no powers who beat a god; the smallest ship that sank the biggest; the company that won by doing less.
- **The disc behind the hero.** The poster shot: the figure centred in front of a huge circle while the camera pushes in. *Fits content like:* a coronation; a vow; the moment a nickname is earned.
- **The disc changes owner.** The circle that framed the enemy frames the hero at the end. *Fits content like:* a duel won; a rival overtaken; a throne taken.
- **Small against colossal.** A small rim-lit figure in the foreground, a huge dark shape with glowing eyes behind it. *Fits content like:* a challenger and a champion; a person against a machine; a city under a storm.
- **The countdown card.** A huge orange numeral with a grey label on black; a chapter tag then stays top left. *Fits content like:* three feats; five rules; the one weapon that mattered.
- **Flash and shockwave.** On a strike or a burst of power: a flash frame, rings expanding from the point of impact, a decaying shake, the first sound after a silence. *Fits content like:* a hit; a spell; a launch.
- **The blackout.** After a catastrophe: cut to black, silence and a high ring, then a slow fade up on the aftermath. *Fits content like:* an explosion; a crash; a death.
- **The colour flood.** The frame floods with one colour when something unnatural arrives, then drains. *Fits content like:* a demon; a poison; a signal from space.
- **Orbiting badges.** Round icon badges in orange or hero-colour rings orbit the hero, one per power or title. *Fits content like:* tech + magic + a country; three titles; the tools of a trade.
- **The stamp.** A rotated outlined label slams onto the picture to close a chapter. *Fits content like:* "POWER STOLEN"; "BANNED"; "RECORD".
- **The question to the viewer.** The film ends on a title question in the hook's form. *Fits content like:* which was the craziest; luck or skill; would you have done it.

Our demo opens on *the paradox hook* with *small against colossal*, counts the weapon with *the countdown card*, hits with *flash and shockwave* after a silence, and ends with *the disc changes owner* and *the question to the viewer*. A new film opens and ends another way: two glowing eyes in a black frame, the numeral first, a blackout ending on a cliff-hanger line, or orbiting badges around the hero pose.

## 9. Pitfalls of the medium

- **Dark on dark.** A charcoal figure on the near-black ground disappears: put it in front of a light (a disc, a horizon glow, a fire) or give it a rim.
- **Glow through bodies.** Every opaque shape stamps black into the emissive layer, or the moon blooms through the giant.
- **Over-bright frames.** More than a third of the frame above mid-grey breaks the look; keep light in discs, rims, eyes and particles (a flash frame is the exception).
- **Captions over faces or key action.** Keep the 66–80 % band calm; titles in the top third.
- **Moving grain** shimmers on flat fields: anchor the grain to its layer.
- **Outlines creeping in** where shapes of one colour overlap: separate them by a lit and a shade step instead.
- **The style's name** is a private label: never on screen, never in the voice.
- **TTS**: spell numbers out in the voice and write digits in captions; check every line by speech-to-text.
- **Tiny faces at thumbnail size**: give eyes a glow or leave the face out; a 3 px mouth reads as noise.

## 10. Engine

In [`demo/`](demo/) (Canvas 2D + one WebGL2 pass, 1080×1920, 30 fps):

- `js/flat.js`: scene and emissive canvases, the multiplane camera (`setCam`, `layer`, `toScreen`); `layer(z, fn, { rims, atop, blur, grain })` with silhouette rims from the layer's alpha and a light wash on its own pixels; path helpers (`poly`, `rrect`, `limb`, `circle`, `ellipse`, `blob`), shading (`fill` with gradients, `fold`, `strip`, `lines`), light (`disc`, `halo`, `haze`, `eyes`, `ring`, `sparkle`), the anchored grain, particles (`stars`, `drift`) and contact shadows.
- `js/post.js`: bloom from the emissive canvas plus the brightest pixels, contrast, vignette, flash; type is composited after the grade so its colours stay exact.
- `js/type.js`: word-by-word captions with keywords, hook and question titles, the countdown numeral, the chapter tag, the channel tag, stamps; `window.TEXTS` for `readcheck`.
- `js/cast.js`: the demo's figures, a shepherd boy and an armoured giant: an example of building characters from flat shapes.
- `js/film.js`: shots, camera paths and the event list for the mixer.
- `tools/timeline.py`: narration word timings → caption words and keywords; `audio/score.py`, `audio/mix.py`: trailer score from samples and synthesis, foley, ducking and the silence.

Then the technique base, `$LIB/styles/flat-space-explainer/` (flat shapes, star field, multiplane camera).

## 11. Variation space

The agent decides the hero and the hero colour, the story, the opening image, the settings, the rivals and their colours, the number of chapters, the length (15–60 s) and the ending.

- **Structures**: an origin in six pictures; a countdown 3-2-1 with chapter tags; a power ladder climbing a vertical track with a stamp per rung; a duel in three exchanges.
- **Openings**: the paradox hook over a silhouette; a black frame with two glowing eyes; the countdown numeral first.
- **Endings**: the question to the viewer; a cliff-hanger line over glowing eyes in the dark; the hero pose in front of the disc.
