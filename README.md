# my-claude-skills

Agent skills by [Sudipta Basak](https://github.com/sudiptab2100). Each skill is a folder with a `SKILL.md` file in the open [Agent Skills](https://agentskills.io) format, so it works in Claude Code and in most other AI coding tools.

## Skills

| Skill | What it does |
|---|---|
| [`marvel-universe-characters`](skills/marvel-universe-characters/SKILL.md) | Look book for the 26 Marvel characters in an *Avengers: Doomsday* script: face, hair, outfits, build, height, powers, on-screen effects and childhood look, with sources. Use it to describe, draw, storyboard, animate or prompt images and video of them. |

## Install

The commands below install `marvel-universe-characters`.

### Claude Code

**Option 1: plugin marketplace**

In a Claude Code session:

```text
/plugin marketplace add sudiptab2100/my-claude-skills
/plugin install marvel-universe-characters@my-claude-skills
```

Or in your terminal:

```bash
claude plugin marketplace add sudiptab2100/my-claude-skills
claude plugin install marvel-universe-characters@my-claude-skills
```

To get updates later, run `claude plugin update marvel-universe-characters@my-claude-skills`.

**Option 2: copy the folder**

```bash
git clone https://github.com/sudiptab2100/my-claude-skills.git
mkdir -p ~/.claude/skills
cp -R my-claude-skills/skills/marvel-universe-characters ~/.claude/skills/
```

This makes the skill available in all your projects. To add it to one project only, copy it into that project's `.claude/skills/` folder instead. To update, run `git pull` and copy the folder again.

### Claude.ai and the Claude desktop app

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
```

- Set `--agent` to your tool, such as `github-copilot`, `claude-code`, `codex`, `cursor`, `gemini-cli` or `opencode`. Run `gh skill install --help` for the full list.
- `--scope user` installs the skill for all your projects. Leave it out to install into the current repository only.

**With the `skills` CLI** (needs Node.js):

```bash
npx skills add sudiptab2100/my-claude-skills --skill marvel-universe-characters -g
```

It detects the agents you have installed and asks which ones to add the skill to. `-g` installs it for all your projects; leave it out to install into the current project only. Use `-a` to name the agent, for example `-a codex`.

**By hand:** copy `skills/marvel-universe-characters` into your tool's skills folder.

| Tool | All your projects | One project |
|---|---|---|
| Claude Code | `~/.claude/skills/` | `.claude/skills/` |
| GitHub Copilot (app, CLI, VS Code and other IDEs) | `~/.copilot/skills/` or `~/.agents/skills/` | `.github/skills/`, `.claude/skills/` or `.agents/skills/` |
| OpenAI Codex | `~/.agents/skills/` | `.agents/skills/` |
| Cursor | `~/.cursor/skills/` or `~/.agents/skills/` | `.cursor/skills/` or `.agents/skills/` |
| Gemini CLI | `~/.gemini/skills/` or `~/.agents/skills/` | `.gemini/skills/` or `.agents/skills/` |

If the skill doesn't show up, restart the tool. In GitHub Copilot CLI you can run `/skills reload` instead.

### Chat apps without skill support

The skill is plain Markdown, so you can also use it in chat apps that can't install skills, such as ChatGPT on the web or the Gemini app. Upload `SKILL.md` and the character files you need from `references/characters/` to the chat or project, then ask the assistant to follow `SKILL.md`.

## Use the skill

Your agent uses the skill on its own when a request matches, for example:

- "Describe Doctor Doom's armour for a storyboard panel."
- "Who is taller, Loki or Bucky Barnes?"
- "Write an image prompt for young Natasha Romanoff."

To call it by name, type `/marvel-universe-characters` in Claude Code or GitHub Copilot, or `$marvel-universe-characters` in Codex. After a plugin install in Claude Code, the name is `/marvel-universe-characters:marvel-universe-characters`.

## Repository layout

```text
.claude-plugin/marketplace.json   Claude Code plugin marketplace
skills/<skill-name>/SKILL.md      One folder per skill
```

To add a skill, put its folder in `skills/` and add an entry for it to `.claude-plugin/marketplace.json`.

## Disclaimer

This is an unofficial fan reference, not affiliated with Marvel or Disney. Character names are trademarks of their owners.
