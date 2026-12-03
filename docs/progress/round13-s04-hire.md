# Round 13 - s04-hire (item 73, Part 4 side)

- Begins on Part 3's end: clones `.s03-belief` via `ctx.handoff` at its exact rect. A new browser tab grows out
  of the shared post (`from.rectOf('.s02-share')`, falls back to `.s03-belief`): window morph, new tab pops in
  beside "Charles Andrei Galvan", loading bar, then The Hiring Times front page staggers in.
- Zooms the front page onto "Why Should We Hire You?" (scale 1.38, 1.12 mobile, plus a small camera push), ink
  highlight sweep + hand-drawn double underline + a slow pulse; `steps: ['headline']` holds there for Next.
- After Next: zoom out, the site scrolls (CSS `translate`) to the Opinion page; the editorial starts blank on
  ruled lines and types "Charles Andrei Galvan responded:", "I'm glad you asked...", body, and last line
  "Let me show you, with receipts." with `ctx.sound.typing` (on only while characters advance; off on pauses,
  jumps, Back, onActive(false), onLeave, dispose).
- End state / reduced motion / deep link: browser open on the Opinion page, full text. DOM text is the source.
- Handoff for Part 5: the editorial is still `.s04-article` (`.s04-article__head`, `.s04-ed__last` = last line),
  but it now sits inside `.s04-browser`; clone `.s04-hire` at `rectOf('.s04-hire')` (or clone `.s04-browser`
  at its rect). The old Fig. 1 chart (`.s04-article__chart`) is gone; current s05 code tolerates its absence
  but places its `.s04-hire` clone at the article rect, so Part 5's fill needs the update above.
- Not seen in a browser (none opened). Build passes.
