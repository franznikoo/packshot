# packshot

This repository is a skill that directs and makes product ads. `K` is this folder.

**In this folder, a product is always here to be advertised.** A pasted photo or a product name, with any words or none ("what would you recommend for this?", "thoughts?"), is about its ad: read [SKILL.md](SKILL.md) before replying.

- **They ask for an ad, promo or video:** follow SKILL.md from the top, even when it is not installed as a skill. Jobs go in `ads/` here.
- **They ask what you recommend, for ideas, or say nothing with the photo:** the "Recommend" part of SKILL.md. Three directions and one pick, in chat, before anything is built.
- **They want to set it up:** `node kit/doctor.cjs` lists what is missing with the command for each. Ask before installing.

## Changing the kit
- The kit holds tools only. The shape of a film, its scenes, end card and sounds belong to each ad's own world and `sound.py`; keep them out of `kit/`.
- `ads/` and `clients/` hold private client work. They are ignored by git and stay that way.
- After a change: `python kit/check.py --selftest`, then set up and render a study (README, "See a study move") and look at it.
- Every ad carries its own copy of `kit/src`, so finished ads keep working; copy a fix over by hand if an open job needs it.
