# Round 5 s01-chat + s02-profile (items 37, 39, 40)
Status: DONE (build passes; not viewed in a browser)
- 37: s02 context menu placed at runtime beside the last avatar (inside the chat window; flips below / clamps).
- 39: s01 visitor message plays 'sent' (one cue per own message); incoming use 'receive'.
- 40 intro->s01: s01 opens on a clone of #intro .intro-inner (same layout as .intro); it tilts back into depth
  while the app icon rises in 3D. Float keyframes moved to `translate` so GSAP transforms apply.
- 40 s01->s02: s02 `continuesFrom: true`; onEnter aligns the chat replica to s01's .s01-win rect; after
  View profile the window swings away in 3D (rotationY) while the skeleton turns in.
