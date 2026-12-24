# Building

The kit is a film studio in code: three.js for the picture, a 2D layer for type, Python for sound. Anything that can be drawn can be in the film.

## A job
```
J/ad.json       brand, packs, world, and anything your world wants to read (it all arrives as AD); "versionOf": "<job folder>" for a second cut or new version of an ad
J/labels.js     window.LABELS.<pack id> = () => canvas     printed fronts drawn by hand; also the place for a product model that several worlds share
J/worlds/x.js   the film: written for this ad
J/sound.py      its music and sounds
J/plan  J/assets  J/audio  J/stills  J/renders
```
```bash
node K/kit/new.cjs J                                       # empty job; --study poster|gallery|night sets up a worked example to look at
node K/kit/still.cjs J J/stills/a.jpg --cols 6 --scale .26 --spp 8 0 5% 10% ...    # fast sheet; --world name to try another
node K/kit/still.cjs J J/stills/move.jpg --cols 8 --scale .2 --spp 8 7.2..8@30     # every picture of a fast move
node K/kit/still.cjs J J/stills/hero.jpg --cols 1 --scale 1 --spp 48 7.2           # full quality
node K/kit/render.cjs J J/renders/draft.mp4 --fps 30 --spp 8 --audio J/audio/mix.wav
node K/kit/render.cjs J J/renders/final.mp4 --audio J/audio/mix.wav --phone        # 60 pictures a second, 24 renders each; long: run in the background
```

## A world
```js
WORLDS.name = {
  fonts:{head:'900 $px "…"',body:'…'}, how:'slam',         // optional defaults
  look(){ return {bg, key:[colour,power], sky:[colour,power], env:{top:[c,p],mid:[c,p],bot:[c,p], lights:[[x,y,z,w,h,power,colour]]}, glow, lens, soft, lamp:[x,y,z]} },
  timeline(ad){ return {DUR, …your own times…} },          // the shape of the film is yours; a styleframe sketch can return {DUR:1}
  cues(){ return [{t,n,…}] },                              // every moment the sound must hit, under your own names; sound.py reads them
  build(){ … SC.add(…) },                                  // once; may be async, and is waited for: `await img('assets/x.png')`
  frame(t){ … },                                           // everything 3D, from t alone
  words(t){ … }                                            // type and logo on canvas c, always in front of the 3D; for type behind or around the product, put it on a plane in build()
}
```
`frame(t)` must depend only on `t`: pictures are made out of order by several browsers at once, and each picture is several moments blended together. Random comes from `rnd(i)`; anything simulated is worked out in `build()` and looked up.

**Camera:** `STU.st` holds `pos`, `look`, `focus` (distance that is sharp), `lens` (blur strength), `roll`, `lamp`, `base` (height the lights follow). View is 1080 by 1920, 30° tall: at distance 18 about 5.4 by 9.6 units show.
**Light:** gloss and metal only look real with bright strips and dark gaps to reflect: that is `env.lights`. Move them during the film with `material.envMapRotation`. `STU.phys({...})` makes a physical material lit by them.
**Helpers** (`base.js`): `cl lerp ss s5 eo bump land rnd`, `mesh lathe flat`, `cloud` for hundreds of small things, `wire/drawWire` for lines that draw themselves, `setPath/sAt/pt` for travel, `type()` with `breath rise slam key`, `picture()`. `STU.project([x,y,z])` gives screen pixels.
**Products:** `packs.js` builds box, can, bottle, jar, tube, pouch and cut-out photo from real centimetres. Anything else you model yourself: `LatheGeometry` for turned things (use 8 segments for an octagon), `ExtrudeGeometry` with a bevel for flat ones, `TubeGeometry` for handles and cables, `RoundedBoxGeometry` for housings. Bevel every edge: the highlight on an edge is what reads as real. Check your model beside a photograph, same angle, before going on.
**Exact brand colours:** bright lights wash a strong colour towards pink or grey. Lower `specularIntensity` (about .25) and `envMapIntensity`, add `emissive` in the same colour at .1 to .3, darken what stands around it, then compare a still with the brand's own swatch.
**Clear glass:** `"finish":"glass"` on a bottle or jar gives clear glass with the pack's `color` as the liquid inside, filled to `"fill"` (.9). For your own glass shapes: white see-through material looks milky, so use black with only its reflections added: `STU.phys({color:'#000000',roughness:.03,clearcoat:1,transparent:true,blending:T3.AdditiveBlending,depthWrite:false})` around a solid body of liquid.
**Your own shader changes:** `STU.phys` already uses `onBeforeCompile` (it keeps highlights from clipping), so keep the old one and call it first: `const p=m.onBeforeCompile;m.onBeforeCompile=s=>{p.call(m,s);…}`.
**A printed front from a photo:** straighten it with ffmpeg's `perspective` filter (four corners), even out glare, save as PNG, set `"label"` in ad.json. Check small print against the real pack.
**Material effects** in `fx.js`: drops leaves bubbles foam pearls beans ice petals flecks. Use what is true of the product, or write your own.

## Frame rules
- Words and buttons between y 220 and 1580 and inside 900 px; apps cover the rest.
- One thing to look at. Words never sit on a busy or moving part without a shade behind them.
- Whatever appears starts from somewhere: grows, slides, is uncovered or lit. Everything eases in and settles.
- No shot rests completely; no fast move ends in a dead stop.

## Traps already paid for
- A product at an angle loses its name: keep the front within about 15° of the camera while it is being read.
- A strip light mirrored in a glossy floor looks like a stray coloured patch: lower the floor's `envMapIntensity`.
- Lines and ribbons must leave the picture or finish on something; a cut end in the middle looks broken.
- Lights follow the camera sideways only; for tall moves set `STU.st.base`.
- Text should be gone before the camera leaves.
- Look at sheets of consecutive pictures, not only spread-out ones: things passing through each other last only a few pictures.
- A camera eased from key to key stops at every key, and the film stops with it. Run a curve through the keys that keeps its speed.
- Very close to a small thing, lower `STU.cam.near`, tighten the lamp's shadow box and shrink `STU.st.lens`; put them back as the camera leaves.
- When the idea hides what the product is, hide the parts that give it away until the reveal, and check the first second for them.
- A cover-up (steam, a wipe, a pass behind something) needs about half a second; longer reads as an empty screen.
- An end card is a shot like any other: camera, light and something of the product keep moving until the last picture, with the brand on screen. People can read while it moves; `check.py` fails a frame that rests.
- A string has its own `.at()` in JavaScript; read `ad.json` values by type.
