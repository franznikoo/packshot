# Words and sound

## The script
Start with `**Ad sentence:** <one customer> wants <one thing>, but <what is in the way>, so <the one offer>.` If it needs "and", it is two ads.
- Open inside the customer's moment. Each line answers or turns the one before; swap two lines and it should break.
- Talk like a friend with taste: short, concrete, spoken. Read it aloud. Twelve to fifteen seconds of film hold about 30 spoken words.
- Words say what the picture cannot. When the picture already shows it, cut the line.
- On screen: one thought at a time, six words or fewer, up long enough to read twice (0.35 s a word plus half a second).
- One action at the end, worded as something to do.
- Six ways it goes wrong: a list of features, a joke with no link to the product, a question nobody asks, grand abstract nouns, a slogan that fits any brand, an explanation after the ending.

## Voice
Offer it with the first version, as a full script with timings. Choose by checking real samples for age, pitch and pace against the customer. Paid or uploaded voices are the user's decision. Place the voice first, then fit the picture's times to it. Cut in the silences: transcribe each placed cut and compare with the script, because word ends get clipped.

## Sound
Order of work: the **product's own sound** (its click, pour, hiss, thud: this is a brand asset), then the sound of the idea, then music.
- The music is written to the picture: its biggest change falls on the reveal and its home chord on the logo. Pick a pulse that the cuts can land on, then move the cuts a little to meet it.
- Under a voice the bed stays at **one steady level**. Listeners hear a dipping bed as a fault. Make space by thinning the middle of its spectrum, and keep own instruments quiet while a name is spoken.
- Every sound has a visible cause. Fewer, better, closer. Vary repeated sounds.
- Silence is an instrument; half a second before the big moment is worth more than a riser.
- Made sounds and recordings need a written licence: own work, CC0, or bought for ads.

`sound.py` in the job holds `music(J,B)` and `effects(J,B)`, both written for this ad, and if wanted `ROOM=(seconds, decay, low, high, amount)`. `J['cues']` has every moment, `J['timeline']` whatever the world returned. `B.put(sound, at, gain_db, pan, send)`. Instruments: `pluck bell clink plink pop thump boom whoosh clap hat bass keys rustle pad hush F(filter)`; write new ones the same way. See `studies/*/sound.py`.
