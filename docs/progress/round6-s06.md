# Round 6 – s06 (items 44, 45)

- Item 44: "System loading… N%" replaced by a build console (card, big % readout, 4px bar, log list).
  Errors land at 30, 50, 65, 76, 84, 90, 94, 97%: gaps shrink toward the end. Each row appears as red FAIL,
  then flips to green FIXED with the cause struck through and a short fix label ("→ Lock receipt sequence").
  The cursor clicks the first two fixes; later ones are fixed faster and faster. Status line counts fixed issues.
  Fixed state is tween-driven (proxy per row), so scrubbing back restores it exactly.
- Item 45: the 500-tile wall now starts fully red and flips to green in a shuffled ease-in-out order (white-green
  flash on each flip) while the counter climbs to 500. Scan line removed.
  "I'm not lazy. I craft things to be reliable." removed; closing line is now
  "I wrote about 500 automated tests, and every one passes before a release goes out."
- Handoff in from Part 5 (replica plate) unchanged; end state (copy + 500 counter) unchanged for Part 7.
- Files: src/scenes/s06-tests.{html,css,js}. `npm run build` passes. Not checked in a browser.
