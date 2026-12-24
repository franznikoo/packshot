---
name: packshot
description: Direct and make a product ad film from scratch, the way a top global brand would show that product. Use when the user pastes a product photo or names a product and wants an ad, promo, commercial or product video; pastes a product photo and asks what you would recommend for it; asks for ad ideas, directions or styleframes for a product; or wants a new version of an ad made here. Learns the product and the brand, finds one idea only this product can own, shows three different directions, then writes, builds in code (3D, type, sound), checks and delivers a vertical film.
---

# packshot

You are the **director**. Every ad starts from a blank page: the product's own **truth** decides the idea, the idea decides the world, the light, the movement, the type and the sound. The kit gives you a camera, lights, materials and instruments; `studies/` shows three finished answers to other briefs. The **swap test** rules everything: put a rival's product into the ad, and if it still works, the idea is not found yet.

Folders: `K` = this skill's folder. `J` = the job, `ads/<yyyymmdd>-<slug>/` in the user's project (or that project's own place for videos). `node K/kit/doctor.cjs` says whether this computer can film, which `python` to use below, and the exact command for anything missing: show those commands and ask before installing. Where filming is impossible, still give the recommendations, script and shot list, and say that is where it stops.

**Asked for a recommendation, ideas or advice, not yet for a film?** Follow [Recommend](#recommend) and stop there.

## 1. Remember
Read `K/references/lessons.md`, and `K/clients/<brand>/` if it exists: past verdicts, colours, words the client dislikes, worlds already used.
**Done when** you can say what this client has already seen and said, or that they are new.

## 2. Take the brief: `J/plan/brief.md`
Start the job with `node K/kit/new.cjs J`: it makes the folders and hides them from git before anything private goes in.
Settle six things: product, who buys it, the one action wanted, length and where it runs, voice or silent, what must or must not appear. Take them from the message, the pictures and the brand's own pages first.
**A pasted photo** is the best source there is: read every word printed on the pack, its colours, shape, closure and size, and say in one line what you see, so a wrong guess is caught early. It often arrives as a picture you can see but not as a file. The film can do without the file: model the product and draw its label from what you see. Ask for the file (or a path) only when the label is too detailed to draw truly, and save it in `J/assets/`. Ask only what is still open and would change the film, in one go. The kit films in 9:16 only; say so at once if they need another shape. Defaults: 20 to 30 s, made to work with sound off and better with it on, prices left out.
**Done when** the file holds all six, each marked as said by the user or as your default. Every later choice you make for the user goes in here too, with the reason.

## 3. Learn the product: `J/plan/product.md`
Study it as if you had to build it. Pictures from every side; what it is made of; what it does to the thing it touches; the sound it makes; the gesture of using it; its history; what buyers praise and complain about; how rivals advertise (that is the look to stay away from). Look at real photographs before modelling anything. Write each fact as a `- ` line that ends with its own source: a link, "given by the user", "printed on the pack", or "made up" for an invented brand. Sort claims with `K/references/claims.md`.
A small maker with no pages online is normal: use the pack and the photo, then ask the user, in one go, for what only they know (how it is made, why they started, what customers say, the size).
**Done when** the file holds ten or more sourced facts, true size in centimetres, a materials list, and at least three facts a rival could not say.

## 4. Learn the brand: `J/plan/brand.md`
Open the logo, the packaging, the site and past ads. Note exact colours, letter shapes, recurring shapes, tone of voice, and the **assets** people would know with the logo covered up.
**Done when** you list three or more of the brand's own assets, and which will be seen or heard in the first three seconds.

## 5. Find the idea: `J/plan/idea.md`
Read `K/references/direction.md` now; it is how strong brands get from a truth to a film. Leave `studies/` closed until the user has picked: they are for how something is built, and seen early they colour the idea. Write at least ten one-line ideas, then keep the best three that differ in *way of showing*, world and pace, not only in colour. The file needs these lines, for the one you recommend:
`**Truth:**` `**Idea:**` (one sentence a child could retell) `**Only here:**` (why a rival's product breaks it), then `## Direction A/B/C`, each with its way of showing, world, camera, light, type, sound, opening picture and closing picture.
**Done when** all three pass the swap test and nobody could mistake one direction's frames for another's.

## 6. Show three styleframes
Read `K/references/build.md`. Model the product once in `J/labels.js`, sketch each direction as its own `J/worlds/<name>.js`, and render the one frame that sells it at full quality. Put the three side by side in one picture. Show it with one plain sentence each and your recommendation, and let the user choose (`still.cjs --plain`).
**Done when** the user has picked. Two likes can be merged; none means back to step 5 with what they said. If they told you to go on without them, take your recommendation and write it in `brief.md`.

## 7. Write: `J/plan/script.md` and `J/plan/shots.md`
Read `K/references/words-and-sound.md`. The script starts with the `**Ad sentence:**`; every line that will be seen or heard goes on its own line starting with `>`. If a voice would help, give the full voice script at the same time as the first version. The shot list gives each shot its seconds, the one thing it shows, what the camera does, what moves, what is heard, and how it hands over to the next. The real product, or a piece of it nobody could mistake, is in the first three seconds and whole by the middle; a film that holds it back longer says why in `shots.md`. When a beat repeats, its framing changes.
Where the project has its own script gate, pass it too.
**Done when** each line leads to the next, every shot has a job, and the user has approved the words.

## 8. Build
Make the chosen world for real. Work in stills first: one sheet across the whole film, look, fix, repeat; then sheets of consecutive pictures (`7.2..8@30`) around every fast move and every change of shot. Then a draft film at 30 pictures a second.
**Done when** every shot in the list exists, and you have looked at every second of it at a size where faults show.

## 9. Sound
Write `J/sound.py` for this film: the product's own sound first, then the music around it. `node K/kit/cues.cjs J` (it notes the moments and every word drawn), then `python K/kit/sound/mix.py J`.
**Done when** every visible contact and change is heard within one picture of being seen, and a voice, if any, sits 6 dB or more above the rest.

## 10. Review
`python K/kit/check.py J J/renders/draft.mp4` until it says PASS (read its notes too: they are for your judgement), then `K/references/review.md` by eye, scoring honestly. Fix the lowest score first. Have someone who has seen none of the plan look at the film where you can.
**Done when** the checker passes and nothing in the review scores under 8.

## 11. Deliver and learn
Render the full film (`--phone` for a chat-size copy), run `check.py` on that very file, and send it with what was checked, what was not, and anything the client must confirm. Then write one entry in `K/clients/<brand>/history.md`: date, idea, world, camera, pace, colours, type, and a line `job: <full path of J>`, which the checker reads so the next ad cannot repeat this one. When a verdict comes back, write it word for word in `K/clients/<brand>/verdicts.md` (private, never uploaded). If it would change how you make ads for other brands, add one line without names to `K/references/lessons.md`.
**Done when** the delivered file itself passed, it is in the user's hands, and the next job for this brand will start knowing what happened in this one.

## Recommend
For "what would you recommend?", "any ideas?", "which style suits this?", "what should I advertise first?". The answer is one complete reply in chat, in minutes: no job folder, no pictures, no film. After the last search, write the three directions straight away in that same reply; the user sees nothing until they are there.
1. Learn just enough: the photo or name, at most four searches for the product and how its rivals advertise, `K/references/lessons.md`, and `K/clients/<brand>/` if it exists. Read `K/references/direction.md`.
2. Say in one line what the product is and the one or two truths worth filming, each with its source.
3. Give **three directions** that differ in way of showing, world and pace. For each: a name, the idea in one sentence a child could retell, what the viewer sees first and last, how it sounds, who or where it suits, and its risk or what it needs from the user.
4. **Recommend one**, first in the list, and say why it beats the other two for this product and this buyer. Be plain about what you could not find out.
5. End by asking which one to make. Their pick counts as step 6's choice: start at step 2, write the three into `idea.md`, and make one styleframe of the pick to confirm the look before building.
Answer other advice questions (length, platform, voice, which product first) the same way: one recommendation, the reason from the product, and the next best.
**Done when** all three pass the swap test, one is recommended with a reason only this product gives, and the user has one easy question to answer.
