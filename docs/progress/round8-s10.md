# Round 8 – s10 (item 51: giant plus icon in the Drive browser)

Root cause: the Round 4 rewrite of `s10-built.html` into a Drive UI (`.s10-drive`, `.s10-side`, `.s10-new`,
`.s10-folder` buttons, `.s10-file`, `.s10-viewer`, crumbs) never got matching CSS. `s10-built.css` still styled
the old `<details>` layout (`.s10-folder__name`, `.s10-readme__*`, `.s10-shot`, `.s10-path`). 32 classes had no
rules, so every inline SVG apart from the address-bar lock had no size. The "New" plus SVG stretched to fill the window.

Fix (`src/scenes/s10-built.css` only):
- Removed the stale old-layout rules. Added a catch-all `#s10-built svg` size cap (1.25rem) plus explicit sizes for each icon role.
- Styled the whole Drive UI with palette tokens: sidebar (shown at 768px and up), toolbar and crumbs (44px targets), an auto-fill folder/file grid
  that works from 320px up, and a README viewer whose close button is 44px. Added focus-visible rings, hover states and ease-in-out transitions,
  with reduced-motion support.
- `#s10-built [hidden] { display:none !important }` so views, viewers and crumb parts toggled by JS can't be shown by mistake through a display rule.
- No JS or markup changes, so the timeline and the s09 to s10 / s10 to s11 handoffs are unchanged.
