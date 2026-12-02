# Apple motion: s01-chat, s02-profile, s03-belief (item 56)

- All three import shared eases from `src/shell/motion.js`; `power3.inOut` / `cubic-bezier(.65,0,.35,1)` removed.
- s01: bubbles pop from their tail corner (SPRING_POP, DUR.base, scale .96); app icon opens with SPRING_SOFT, badge pops, icon leaves with EXIT; window glides in SPRING_SOFT .55s; 3D intro flip uses MOVE; cursor uses shell defaults.
- s02: menu pops from top-left; leaving elements use EXIT; profile card, tabs, intro and full bio scale+slide from top (fromOrigin) instead of fade; zoom/pan use director defaults (DUR.camera, MOVE), synced card/intro tweens at DUR.camera.
- s03: story slides/lines SPRING, lines rise from origin; menu pops; viewer grows from avatar with SPRING_SOFT .55s, shrinks back with EXIT; scrim/story exits EXIT.
- Beats, labels, handoffs, steps/scrub and reduced-motion branches unchanged. Build passes; not checked in a browser.
