# Round 12: Venue entrance + music (items 67, 68)

- s07: after the TEDx gantry the road becomes the aisle of the venue. The camera glides low between the
  audience (400 small people, head + body instances, aisle down the middle), rises toward the stage, then
  the switcher takes over (Cam 1 cut, desk goes live, Cam 2/3 cuts, faders, orbit). Oversized crowd dots replaced.
- sound.js: `crowd()` noise removed. New `ctx.sound.music` stem player on the shared AudioContext:
  `load()` (lazy fetch+decode of public/sounds/multo/{instrumental,voice}.mp3), `setLevel(0..1)`
  (0 fades out then pauses, keeping the position), `stop()`, `ready`. Voice starts 22 s after the
  instrumental (voice 0:01 = instrumental 0:23), both scheduled on one clock. Muted / hidden / pre-unlock = silent.
- s07 loads the stems in onEnter, scrubs the level (band fades in on approach, swells at the stage, faders to
  full), stops in onLeave/dispose. "Now playing · Multo — Cup of Joe" pill: upper right (under the title
  below 768px), equalizer bars animate while audible (static under reduced motion).
- Kept: scrub, s06 -> s07 replica handoff, static end state (pill + desk shown, crowd standing).
