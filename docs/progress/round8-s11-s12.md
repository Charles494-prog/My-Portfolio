# Round 8: s11 + s12 (items 52, 53)

- 52 (Part 11 MyTools not clickable): cause was the shell's visitor filter (main.js swallows trusted clicks and
  base.css sets `.scene-stage * { pointer-events: none }`) with no `data-visitor` on MyTools. Added `data-visitor`
  to the MyTools window (`#s11-app`: every accordion row and the Tech Stack button) and to the Dock toolbox item.
  Buttons were already real `<button>`s with aria-expanded, focus rings, rows >= 48px. No shell change needed.
  The s11 hand-over ghost already has `pointer-events: none`.
- 53 (Part 13 chat fade): replaced the opacity/translate fade with a macOS-style open: the window is fully opaque
  and scales from 0.06 out of the notification banner's centre (transform-origin measured at play time), overshoots
  to 1.015 with power3.inOut and settles with sine.inOut. Reverses cleanly.
- s11b untouched. `npm run build` passes.
