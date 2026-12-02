
## s01 / s02 / s03 (items 47, 48, 49)
- 47: s02 "View profile / Reply" menu is now a child of Charles's last message row (`.s02-chat__row--last`,
  position:relative; menu absolute `left:1.25rem; bottom:calc(32px + .4rem)`). Viewport measuring (`placeMenu`)
  removed. Ancestors: the row/thread/window carry no transform except the window's GSAP x/y + 3D swing, which the
  menu now follows by construction.
- 48: s01 unsent messages are `display:none` (no blank gaps); before each incoming message the typing row
  (avatar + grey bubble, three bouncing dots) is moved to exactly where the message lands, held 1-1.2s, then the
  message replaces it with the `receive` sound. All toggles are reversible `cursor.signal`s.
- 49: s02 avatar has a blue gradient story ring (`.has-story::before`, masked annulus). s03 no longer has a tray
  screen: it copies s02's profile markup at mount (end state, bio open), aligns it to `handoff.rectOf('.s02-profile')`,
  the cursor clicks the avatar, a "View story" menu (child of the avatar) appears, the viewer grows out of the
  avatar over a dimmed scrim, plays both stories, then shrinks back; the ring turns grey (`.is-seen`).
  s04 reads `from.rectOf/clone('.s03-belief')` generically; the whole s03 end state lives inside that article, so
  the handoff still works (s04 untouched). Camera handoff for s03 changed to `cut` (same screen).
- `npm run build` passes. Not checked in a browser.
