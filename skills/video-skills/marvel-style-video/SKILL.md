---
name: marvel-style-video
description: "Make a short narrated hero-lore film in the user's Marvel Style (漫威风格), a Lemo-Opuscar style: vertical 1080×1920 at 30 fps, drawn entirely in code. Flat geometric figures in a near-black world lit like cinema, one hero colour (emerald by default) against burnt-orange danger, a huge glowing disc behind the hero, word-by-word serif captions and one deep, slow narrator over a trailer-style score. Use when the user asks for a film, video, reel or short in their Marvel Style or 漫威风格, or in this look: an origin story, a countdown, a power ladder or a duel told as hero lore. It can feature Marvel characters, using the marvel-universe-characters skill for their looks when it's installed. Needs the lemo-opuscar skill."
---

# Marvel Style video

**Marvel Style** (漫威风格, slug `marvel-style`) is the user's own [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) style. This skill carries the style and hands the film to the `lemo-opuscar` skill, which plans it with the user, then draws, voices, scores and renders it.

| Path | What it holds |
|---|---|
| `style/STYLE.md` | The style's rules. Read it in full before planning |
| `style/CHANGES.md` | Each decision and why |
| `style/DEMO.md`, `style/demo/` | The demo film *One Stone* and its source, for techniques only |
| `style/styleframe.jpg`, `style/test.jpg`, `style/test.mp4` | The look: style frame, poster and demo film |
| `style/style.json` | Name, base style and size |

## 1. Check for Lemo-Opuscar

This skill needs the `lemo-opuscar` skill, and Node 20+, ffmpeg 7+ and Python 3.11+ on the computer. If the skill is missing, stop and tell the user how to install it:

- Claude Code: `claude plugin marketplace add lemomo-ai/lemo-opuscar`, then `claude plugin install lemo-opuscar@lemolab`.
- Other agents: copy `plugin/skills/lemo-opuscar/` from https://github.com/lemomo-ai/lemo-opuscar into the agent's skills folder.

## 2. Install the style

Lemo-Opuscar finds the user's own styles in `~/lemo-my-styles/`, one row each in `~/lemo-my-styles/README.md`.

- If `~/lemo-my-styles/marvel-style/` exists, use it as it is: it may hold the user's own changes. Don't overwrite it unless the user asks.
- Otherwise copy this skill's `style/` folder there: `mkdir -p ~/lemo-my-styles && cp -R "<this skill's folder>/style" ~/lemo-my-styles/marvel-style`.
- If `~/lemo-my-styles/README.md` has no `marvel-style` row, add the row below. If the file is missing, create it with a `# My styles` title and this table:

  | Style | 中文 | Slug | Base | What it is | Folder |
  |---|---|---|---|---|---|
  | Marvel Style | 漫威风格 | `marvel-style` | Scale Zoom Explainer (`flat-space-explainer`), rim light from Silhouette Rhythm, narration engine from Zelva Studio Style | Narrated hero lore in flat geometric vector: a near-black world lit like cinema, an emerald hero and burnt-orange danger, a huge disc behind the hero, word-by-word serif captions and a deep, slow voice. Vertical 1080×1920, 30 fps. | `~/lemo-my-styles/marvel-style/` |

## 3. Make the film

Run the `lemo-opuscar` skill as for any film, with Marvel Style already chosen, so skip choosing a style. Its guide to the user's own styles (`$LIB/MY-STYLES.md`, "Using it") explains the rest: the style's `STYLE.md` replaces a library style's, and techniques come from its `DEMO.md` and `demo/` first, then from the base style, `$LIB/styles/flat-space-explainer/`.

- The film is narrated, so start the lemo-opuscar skill's `scripts/setup.sh deps voice` early.
- Default size 1080×1920 at 30 fps; 15–60 s.
- *One Stone* is only an example: don't reuse its story, shots or timings.

## 4. Characters

- Films can feature Marvel characters. If the `marvel-universe-characters` skill is installed, read each character's entry for costume, colours, build, height and powers, then draw them in this style's flat shapes and colour logic (`STYLE.md` §2–§3).
- "Marvel Style" is a private label: never on screen or in the voice.

Credits and licences: [`NOTICE.md`](NOTICE.md).
