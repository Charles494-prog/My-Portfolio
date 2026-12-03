# Round 13 – Job D: s06-tests (item 75)

- Part 5 -> 6 is now a plain slide: Part 5's replica plate slides off left (xPercent -100); the code background and the wizard slide in from the right (MOVE / SPRING_SOFT, DUR.camera).
- The build console is now a Windows-style "SmartSchool Setup" wizard (title bar, close glyph, step text, progress bar, error log, Back / Next / Cancel footer). It's decorative and aria-hidden, like before.
- Behind it there's a full-screen, dim, masked monospace source listing (real DOM text). On each error (still at 30/50/65/76/84/90/94/97%) the listing scrolls (`--row` CSS var) to that line, which turns RED; once fixed, its text swaps to the corrected code and it turns GREEN. Driven by the same scrub-safe proxies.
- After 100% the wizard and the code fade out together, then the 500-tile wall turns red to green as before. The end state is unchanged, so the s07 handoff is unaffected.
- Static mode hides the code background.
- `npm run build` passes. Not checked in a browser (no browsers allowed).
