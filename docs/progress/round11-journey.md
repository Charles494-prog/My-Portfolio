# Round 11: Journey (item 66)

- s07-journey is now a scroll-driven drive. Small "Journey / 2020 to now" title pinned upper left; no cards over the road.
- Milestones are 3D checkpoints: thick sign panels (box + 2x canvas-texture face, Fraunces/Inter, redrawn on theme
  change and after fonts load) on posts beside the road, each with a bulb + halo. They rise as the camera approaches
  and slide behind it as you scroll. Facts unchanged; an sr-only list carries the same words.
- Order: 2020 joined -> 2020-24 cabling/workstations/broadcasts/training -> 2024 Tech Lead -> "...and we're not done
  yet" (camera zooms in) -> highway speed-up (scrubbed lane dashes, wider FOV) -> gantry sign "Lead Organizer of a
  TEDx-style event, 400 attendees" -> zoom into the existing stage/crowd/desk; switcher cuts cameras.
- Volume: new `ctx.sound.crowd(level)` (sound.js), a soft noise bed, scrubbed up at the stage and when the faders ride
  up; silent when muted / before interaction. main.js now calls optional `result.onLeave()`; s07 uses it to stop the bed.
- Kept: scrub: true, s06 -> s07 replica handoff, static end state (all signs standing, desk live).
- No new dependency (no troika); canvas textures keep the bundle unchanged.
