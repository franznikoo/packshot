# packshot

A skill for Claude Code that directs and makes product ads. Paste a product photo or name a product; it studies the product and the brand, finds an idea only that product can own, shows three different directions, then builds the chosen one as a vertical film: 3D, type and sound, all in code.

There is no template. Every ad gets its own world, movement and music. The three films in `studies/` are finished answers to other briefs, there to learn from, and the checker fails an ad that copies them, or that copies an earlier ad of yours.

## How a job goes
1. **Learn** the product and the brand, with sources.
2. **Find the idea.** Swap test: if a rival's product fits the ad, keep looking.
3. **Show three styleframes.** You pick.
4. **Write** the words and the shots. You approve.
5. **Build**, add sound, check, fix, deliver.
6. **Remember** what was made and what you said about it, privately, for the next one.

Films are vertical, 1080 by 1920.

## Set up
Needs a Mac with Google Chrome. The type uses fonts that come with macOS. Node, Python and ffmpeg come from [Homebrew](https://brew.sh):

```bash
brew install node python ffmpeg
```

```bash
git clone https://github.com/franznikoo/packshot.git ~/.claude/skills/packshot
```
```bash
npm install --prefix ~/.claude/skills/packshot/kit
```
```bash
python3 -m venv ~/.claude/skills/packshot/kit/.venv
```
```bash
~/.claude/skills/packshot/kit/.venv/bin/pip install -r ~/.claude/skills/packshot/kit/requirements.txt
```

Check it any time; this lists whatever is still missing:

```bash
node ~/.claude/skills/packshot/kit/doctor.cjs
```

## Use it
In Claude Code, paste a photo of your product and say what you want:
- "make an ad for this"
- "what would you recommend for this?" gives three directions and one pick, before anything is built

Not installed as a skill? Open this folder in Claude Code and ask the same way: `AGENTS.md` leads it to the instructions.

## See a study move
From this folder:
```bash
node kit/new.cjs ads/try --study poster
```
```bash
node kit/render.cjs ads/try ads/try/draft.mp4 --fps 30 --spp 8
```

## What stays private
Every ad folder is made with its own `.gitignore` that hides all of it, in whatever project it sits. In this repository `ads/` and `clients/` (what each client said and has already seen) are ignored too. Pushing with `git add -f` would override that.

## Licence
[MIT](LICENSE).

## Third party
`kit/src/three.js` is [three.js](https://threejs.org), MIT licence, see `kit/src/three-LICENSE.txt`. The brand in the studies, Tala, is made up.
