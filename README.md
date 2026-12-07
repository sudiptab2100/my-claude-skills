# my-claude-skills

Agent skills by [Sudipta Basak](https://github.com/sudiptab2100). Each skill is a folder with a `SKILL.md` file in the open [Agent Skills](https://agentskills.io) format, so it works in Claude Code and in most other AI coding tools.

## Skills

| Skill | What it does |
|---|---|
| [`marvel-universe-characters`](skills/marvel-universe-characters/SKILL.md) | Look book for the 26 Marvel characters in an *Avengers: Doomsday* script: face, hair, outfits, build, height, powers, on-screen effects and childhood look, with sources. Use it to describe, draw, storyboard, animate or prompt images and video of them. |

### Video skills

These live in [`skills/video-skills/`](skills/video-skills/).

| Skill | What it does |
|---|---|
| [`marvel-style-video`](skills/video-skills/marvel-style-video/SKILL.md) | Makes narrated hero-lore shorts in Marvel Style, a style for [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar): vertical 1080×1920 films drawn entirely in code, with flat geometric figures in a dark, cinematic world, a huge glowing disc behind the hero, word-by-word captions and a deep narrator. Pairs with `marvel-universe-characters` for character looks. Needs the Lemo-Opuscar skill. |

<img src="skills/video-skills/marvel-style-video/style/styleframe.jpg" width="270" alt="Marvel Style frame: a small shepherd boy faces an armoured giant with glowing eyes in front of a huge pale moon, under the title 'No armor. One stone. Beat a giant?'">

## Install

Install the skills you want. `marvel-style-video` also needs [some extra setup](#extra-setup-for-marvel-style-video).

### Claude Code

**Option 1: plugin marketplace**

In a Claude Code session:

```text
/plugin marketplace add sudiptab2100/my-claude-skills
/plugin install marvel-universe-characters@my-claude-skills
/plugin install marvel-style-video@my-claude-skills
```

Or in your terminal:

```bash
claude plugin marketplace add sudiptab2100/my-claude-skills
claude plugin install marvel-universe-characters@my-claude-skills
claude plugin install marvel-style-video@my-claude-skills
```

To get updates later, run `claude plugin update <skill>@my-claude-skills`.

**Option 2: copy the folder**

```bash
git clone https://github.com/sudiptab2100/my-claude-skills.git
mkdir -p ~/.claude/skills
cp -R my-claude-skills/skills/marvel-universe-characters ~/.claude/skills/
cp -R my-claude-skills/skills/video-skills/marvel-style-video ~/.claude/skills/
```

This makes the skills available in all your projects. To add them to one project only, copy them into that project's `.claude/skills/` folder instead. To update, run `git pull` and copy the folders again.

### Claude.ai and the Claude desktop app

For `marvel-universe-characters` only: the video skill needs tools on your own computer, so use it with a local agent such as Claude Code.

1. Zip the skill folder:

   ```bash
   cd my-claude-skills/skills
   zip -r ../marvel-universe-characters.zip marvel-universe-characters
   ```

2. In **Settings > Capabilities**, turn on **Code execution and file creation** (called **Create and edit files** in newer layouts).
3. Open **Customize > Skills**, click **+**, choose **+ Create skill**, then **Upload a skill**, and upload the ZIP.

### GitHub Copilot, Codex, Cursor, Gemini CLI and other agents

**With GitHub CLI** (version 2.90 or later):

```bash
gh skill install sudiptab2100/my-claude-skills marvel-universe-characters --agent github-copilot --scope user
gh skill install sudiptab2100/my-claude-skills marvel-style-video --agent github-copilot --scope user
```

- Set `--agent` to your tool, such as `github-copilot`, `claude-code`, `codex`, `cursor`, `gemini-cli` or `opencode`. Run `gh skill install --help` for the full list.
- `--scope user` installs the skill for all your projects. Leave it out to install into the current repository only.

**With the `skills` CLI** (needs Node.js):

```bash
npx skills add sudiptab2100/my-claude-skills --skill marvel-universe-characters -g
npx skills add sudiptab2100/my-claude-skills --skill marvel-style-video -g
```

It detects the agents you have installed and asks which ones to add the skill to. `-g` installs it for all your projects; leave it out to install into the current project only. Use `-a` to name the agent, for example `-a codex`.

**By hand:** copy the skill's folder (`skills/marvel-universe-characters` or `skills/video-skills/marvel-style-video`) into your tool's skills folder.

| Tool | All your projects | One project |
|---|---|---|
| Claude Code | `~/.claude/skills/` | `.claude/skills/` |
| GitHub Copilot (app, CLI, VS Code and other IDEs) | `~/.copilot/skills/` or `~/.agents/skills/` | `.github/skills/`, `.claude/skills/` or `.agents/skills/` |
| OpenAI Codex | `~/.agents/skills/` | `.agents/skills/` |
| Cursor | `~/.cursor/skills/` or `~/.agents/skills/` | `.cursor/skills/` or `.agents/skills/` |
| Gemini CLI | `~/.gemini/skills/` or `~/.agents/skills/` | `.gemini/skills/` or `.agents/skills/` |

If the skill doesn't show up, restart the tool. In GitHub Copilot CLI you can run `/skills reload` instead.

### Extra setup for `marvel-style-video`

The video skill hands each film to the [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) skill, so install that too:

- **Claude Code:**

  ```bash
  claude plugin marketplace add lemomo-ai/lemo-opuscar
  claude plugin install lemo-opuscar@lemolab
  ```

- **Other agents:** `gh skill install lemomo-ai/lemo-opuscar lemo-opuscar --agent <your-agent> --scope user`, or copy [`plugin/skills/lemo-opuscar/`](https://github.com/lemomo-ai/lemo-opuscar/tree/main/plugin/skills/lemo-opuscar) into your tool's skills folder.

Your computer also needs Node 20+, ffmpeg 7+ and Python 3.11+; Lemo-Opuscar installs the rest into `~/lemo-opuscar` on first use. The first time it runs, the video skill also copies its style to `~/lemo-my-styles/marvel-style/`, where Lemo-Opuscar looks for your own styles.

### Chat apps without skill support

For `marvel-universe-characters` only. The skill is plain Markdown, so you can also use it in chat apps that can't install skills, such as ChatGPT on the web or the Gemini app. Upload `SKILL.md` and the character files you need from `references/characters/` to the chat or project, then ask the assistant to follow `SKILL.md`.

## Use the skills

Your agent uses `marvel-universe-characters` on its own when a request matches, for example:

- "Describe Doctor Doom's armour for a storyboard panel."
- "Who is taller, Loki or Bucky Barnes?"
- "Write an image prompt for young Natasha Romanoff."

Ask for a film in Marvel Style to use `marvel-style-video`, for example:

- "Make a 30-second Marvel Style video about a blacksmith's daughter who forges her own armour."
- "Make a 45-second Marvel Style video about Doctor Doom's origin."

Lemo-Opuscar asks you one round of questions, writes a treatment, then renders the film into a new folder inside the one you started from.

To call a skill by name, type `/<skill-name>` in Claude Code or GitHub Copilot, or `$<skill-name>` in Codex. After a plugin install in Claude Code, the name is `/<skill-name>:<skill-name>`, for example `/marvel-style-video:marvel-style-video`.

## Repository layout

```text
.claude-plugin/marketplace.json     Claude Code plugin marketplace
skills/<skill-name>/                One folder per skill
skills/video-skills/<skill-name>/   Video skills
```

To add a skill, put its folder in `skills/` (or `skills/video-skills/` for a video skill) and add an entry for it to `.claude-plugin/marketplace.json`.

## Credits and disclaimer

- These are unofficial fan skills, not affiliated with Marvel or Disney. Character names are trademarks of their owners.
- `marvel-style-video` is built with [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) by Lemomo (LemoLab). Its style docs adapt Lemo-Opuscar's docs under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/), so they're for non-commercial use; its demo code is under the MIT License. See its [NOTICE.md](skills/video-skills/marvel-style-video/NOTICE.md).
