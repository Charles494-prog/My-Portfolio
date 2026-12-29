# Scene contract (step model)

## iOS UI kit (mobile scenes)

`src/styles/ios.css` (imported globally) + `src/shell/ios.js`. Opt-in `.ios-*` classes only; use them inside
mobile-only markup (`ctx.device === 'mobile'` / `:root[data-device="mobile"]`). Light/dark follow the theme.
Generic glyphs only, never brand logos.

- Screen: `<div class="ios">` (flex column; system font) > status bar, nav, `.ios-body` (scrolls), tab bar,
  `.ios-home-ind`. Add `.ios--on-dark` for white status text.
- JS markup: `statusBar('9:41')`, `homeIndicator()`, `navBar({ back, title, large, action })`.
- Nav: `.ios-nav > .ios-nav__row` (`.ios-nav__back` with chevron, `.ios-nav__title`, `.ios-nav__action`) + `.ios-nav__large`.
- Lists: `.ios-section` (`__header`/`__footer`) > `ul.ios-list > li.ios-row` (44px; `--chevron`, `--icon` with
  `.ios-row__icon`, `.ios-row__label`/`__sub`, `.ios-row__value`, `.is-pressed` for tap beats).
- Tab bar: `.ios-tabbar > .ios-tab(.is-active)` (svg + label).
- Sheet: `.ios-scrim` + `.ios-sheet > .ios-sheet__grabber, .ios-sheet__title`. Alert: `.ios-alert > .ios-alert__body
  (__title, __msg) + .ios-alert__actions > .ios-alert__btn(--bold|--danger)`.
- Home screen: `.ios.ios-homescreen > statusBar, .ios-grid > .ios-app (.ios-app__icon svg, .ios-app__name), .ios-dock`.
- App open: put the app in `.ios-appview` (hidden) inside the same `.ios`, then
  `tl.add(openFromIcon(iconEl, appEl))` / `closeToIcon(iconEl, appEl)` (GSAP, motion.js eases).

## Mobile contract (items 92-93; read first)

- **Device choice**: the first screen asks "How are you viewing?" (Desktop / Mobile). The choice lives in
  `localStorage.device` and sets `<html data-device="mobile|desktop">` before paint; the top-right toggle (next to
  the theme toggle) switches and reloads at the same part. Scenes mount once per load.
- **ctx**: `ctx.device` is `'mobile' | 'desktop'` (the visitor's choice). `ctx.isMobile` is true when
  `ctx.device === 'mobile'` OR the viewport is small/coarse (as before). `ctx.quality` is `'low'` when isMobile.
- **Desktop stays exactly as it is**: every mobile change is scoped under `html[data-device="mobile"]` (CSS) or
  `ctx.device === 'mobile'` (JS). Never change the desktop branch while doing mobile work.
- **Frame**: each part must fit a 375x740 portrait phone (and 320 wide) ABOVE the 64px bottom bar
  (`var(--controls-h)`, includes the safe area) and below the top toggles (~56px). No horizontal scroll. Body text
  >= 16px, tap targets >= 44px.
- **Bottom bar**: on mobile `<` (left), the part counter (centre) and `>` (right) sit in a 64px bottom bar; there are
  no mid-screen arrows. Horizontal swipe = next/prev; a vertical drag scrubs a `scrub: true` part continuously
  ("Swipe up to play" hint).
- **No hover-only content**: anything revealed by hover on desktop must be shown by a tap beat (cursor `click`) on
  mobile.
- **Narrator cursor**: same API; on mobile it renders a fingertip disc + tap ripple instead of the 3D arrow. Hover
  becomes a slight press-tint only, so prefer `click` beats over `hover` beats on mobile.
- **3D**: read `ctx.isMobile` / `ctx.device` to frame portrait shots (wider fov or pulled-back camera, subject centred
  in the area above the bottom bar). The shell already lowers the DPR (1.25 on mobile) and disables antialias.

## Items 80-82 (supersede anything below that conflicts)

- **No scroll navigation (item 80)**: the wheel / touchpad and vertical swipes NEVER change parts. Moving on is
  only `<` / `>`, the arrow keys (Enter/Space/ArrowRight/ArrowDown = next, ArrowLeft/ArrowUp = back) and a
  horizontal swipe on touch. The wheel and vertical swipe ONLY scrub a `scrub: true` part (Part 7's road) between
  progress 0 and 1; at either end they do nothing more.
- **Controls position (item 80)**: `<` sits at the vertical middle on the left edge, `>` at the vertical middle on
  the right edge (48px, 44px under 520px). The part counter stays bottom-left. Keep the left/right ~64px of the
  stage free of essential content at the vertical middle.
- **Scroll to play (item 80)**: on a scrub part a "Scroll to play" pill with an animated mouse-wheel dot shows at
  the bottom centre until the scrub reaches its end; `>` is hidden meanwhile and returns at progress 1.
- **Intro (item 82)**: "This portfolio tells a story." / "Better experience with headphones and a mouse." No
  buttons; `>` / Enter starts Part 1. Any click or key unlocks audio.
- **Sound (item 82)**: no mute toggle; only the theme toggle stays top-right. Sound is always on after unlock
  (`ctx.sound.setMuted` still exists for code, but nothing in the UI calls it).
- **Part 7 title (item 81)**: "Now playing / Multo / Cup of Joe" is a title card on the stage LED wall in 3D; the
  DOM `.s07-np` is screen-reader only.

## Round 4 shell APIs (supersede anything below that conflicts)

- **Intro**: an intro screen ("This portfolio tells a story...", animated mouse-scroll icon) precedes Part 1.
  > / scroll / Enter starts Part 1; < on Part 1 returns to it. Deep links skip it.
- **Controls**: icon-only `<` and `>` (aria-labels "Back", "Next", "Skip animation", "Next step").
- **Navigation lock**: while a part (or a step segment, or the camera handoff) plays, wheel, swipe and keys do
  nothing and `<` is disabled. Only `>` works: it skips to the end of what is playing (the next step stop or the
  scene end). Pressing `>` again advances.
- **Visitor vs narrator (item 24)**: inside scenes every element ignores real pointer input
  (`.scene-stage * { pointer-events: none }`) and trusted click/pointerdown/contextmenu events are swallowed,
  EXCEPT inside an element marked `data-visitor` (put it on the s12 contact actions and the s10 Drive:
  folders, README.txt, .exe). Narrated controls are removed from the tab order (`tabindex=-1`,
  `data-narrated`). Programmatic `el.click()` from timelines still works (untrusted events pass).
- **Steps (items 32)**: return `steps` from `mount()`: an array of timeline label names or times (seconds).
  On entry the timeline plays to the first stop and waits (not busy); each `>` / wheel gesture / key plays to
  the next stop; after the last stop the rest plays to the end; then `>` moves to the next part.
  `>` mid-segment jumps to that segment's stop.
- **autoNext (item 76)**: return `autoNext: true` from `mount()` and, once the timeline has PLAYED forward to its
  end (or `>` skipped to the end), the shell waits a short beat (`AUTO_NEXT_BEAT`, .35s) and calls `next()` by
  itself. Not on scrub parts, not when entered backward (shown at its end), cancelled if the visitor navigates
  first. Used by s03 (the cursor clicks the shared news post -> Part 4 opens).
- **ctx.next()**: same as pressing `>`; for `data-visitor` buttons inside a scene (s04 "Read the answer in
  Opinion" at the headline stop, "Let me show you, with receipts." -> Part 5).
- **Scrub (item 31)**: return `scrub: true` (optional `scrubDistance`, wheel px for the whole timeline,
  default 2400). The timeline does not autoplay: the wheel / swipe / ArrowUp-Down scrub it (eased
  `power2.inOut`) and a "Scroll to continue" pill with a mouse icon replaces `>` (hidden; `<` stays) until the end (item 63).
  At progress 1 `>` returns and the next separate gesture moves on; at 0 a reverse gesture goes back.
  Keyboard Enter/ArrowRight still glides to the end, then moves on.
- **Own gestures / interactive end state (item 70)**: a scene may hand real controls to the visitor once its
  scrub reaches progress 1 (s07: AV desk faders, Cam 1/2/3, drag-to-orbit the venue). Toggle `data-visitor` on
  those elements only while interactive (and give them `tabIndex = 0`; the shell sets narrated controls to -1).
  Mark drag surfaces `data-own-gestures` so the shell ignores their touch drags (no swipe between parts). The
  plain wheel always stays part navigation; zoom only on ctrl+wheel / pinch (the shell ignores ctrl+wheel). While
  interactive the scene may drive the camera with `director.set(shot)` each frame; on leaving the state it must
  `director.set()` its authored end shot so scrubbing back is exact. Music stems: `ctx.sound.music.setMix({ voice,
  band, out })` (0..1.5, 1 = as recorded); reset to 1s when the state ends.
- **Entry transitions (item 30)**: set `transition` on the module (`export default { transition: 'turnRight', ... }`):
  `'fade'` (default: fade-scale-blur), `'turnRight'` / `'turnLeft'` (page turn: the old page swings away around
  its edge), `'flyAway'` (old layer recedes into depth, new one arrives from the side; the camera handoff lifts
  high and wide, as if flying to another place), `'flyIn'` (dive: old layer rushes past, camera `zoomIn`),
  `'seamless'` (instant hand-over, for a part that starts on the previous part's exact end UI, e.g. s02 after
  s01). All are `power3.inOut`. Back always uses a reversed fade. `camera.handoff` still overrides the camera
  style.
- **Order**: ... s10-built, s11-toolkit, s11b-trophies (Trophy Case: macOS + terminal), s12-contact.

The site is a sequence of 13 full-screen scenes (parts) with NO page scrolling. One fixed Three.js canvas (`#world`)
sits behind real DOM text. Each scene has one GSAP timeline. Entering a scene (Next) runs the camera handoff,
then PLAYS the scene timeline in real time (1 unit = 1 second, unless `speed` is set), then WAITS on the end
state. Next (button bottom-right, Enter/Space/ArrowRight/ArrowDown, swipe left) advances; pressed while a scene
is still playing it first finishes it instantly (`timeline.progress(1)`), a second press advances. Back
(ArrowLeft/ArrowUp, swipe right) resets the current scene to 0 and shows the previous scene's END state. A
"03 / 13" step count sits bottom-left.

Section navigation (shell-owned, Round 3 item 11): ONE wheel/touchpad gesture or ONE vertical swipe moves one
part. Down/up = next/previous. The shell accumulates a minimum delta (60px), then locks for 1.2s and also waits
for a quiet gap so a fast touchpad's inertia can't skip parts. Arriving forward plays the WHOLE timeline in real
time (never scrubbed by the wheel); scrolling down mid-play jumps to the next part (the current one is left
finished); scrolling up shows the previous part's end state. If a stage overflows (small phones) its own
scroll wins until it reaches the edge.

Transitions (item 12): the outgoing layer eases back (scale .97, blur 8px, fade, power2.in .55s); the incoming
one settles from scale 1.03 + blur 10px with `expo.out` 1.1s. Camera handoffs use `power3.inOut` 1.4s. There is no dock, no in-page jump links.
The 3D cursor narrator and the camera are shared and driven only through the APIs below.

## File ownership (hard rule)

A scene agent edits ONLY:

- `src/scenes/sNN-name.js`   – the scene module
- `src/scenes/sNN-name.css`  – its styles (every selector scoped under `.sNN-name` or `#sNN-name`)
- `src/scenes/sNN-name.html` – its static markup (inlined into the page at build time)
- `public/scenes/sNN/**`     – its assets (served at `/scenes/sNN/...`)

Everything else is shell-owned: `index.html`, `vite.config.js`, `package.json`, `src/main.js`,
`src/shell/*`, `src/styles/base.css`, `src/scenes/index.js` (registry), `docs/*`.
Need a shell change (new token, new cursor verb, new dependency)? Ask the orchestrator; do not edit.
`legacy/` holds the old site for reference only (copy, never import).

## Scenes and order

| id | title | (former chapter) |
|----|-------|--------------|
| s01-chat | Start: the chat | Start |
| s02-profile | Profile: View Profile | Start |
| s03-belief | Belief: Machine vs Human | Belief |
| s04-hire | Why should we hire you? | Proof |
| s05-reports | Proof A: 30+ days to 1 to 2 hours | Proof |
| s06-tests | Proof B: 500 tests | Proof |
| s07-journey | Journey: 2020 to now | Journey |
| s08-credits | Where I have worked | Journey |
| s09-sdlc | How I work: my SDLC | Process |
| s10-built | What I have built | Work |
| s11-toolkit | Toolkit: the skill game (no achievements) | Toolkit |
| s11b-trophies | Trophy Case: achievements on shelves | Achievements |
| s12-contact | Contact: New Message | Contact |

## Markup: `sNN-name.html`

Inlined by `vite.config.js` (files matching `sNN[a-z]?-name.html`, sorted by name, so `s11b-` follows `s11-`) into:

```html
<section class="scene" id="sNN-name" data-scene="sNN-name" aria-labelledby="sNN-name-title">
  <div class="scene-stage"> ...your html... </div>
</section>
```

- ALL story text lives here as real DOM text (readable with JS off, searchable, screen-reader friendly).
  JS may hide/reveal/split it but must not be the only source of text.
- Must contain an element with `id="sNN-name-title"` (the scene heading).
- `.scene-stage` is exactly one viewport (100svh), padded clear of the bottom controls (`--controls-h`), content
  centred. It scrolls internally ONLY if content truly overflows (small phones); design so it fits 320x568 up to
  1440x900 without that where possible. Without JS the scenes stack in normal flow.
- No question chips / shortcut links to other scenes (removed by design). Navigation is Next/Back only.
- No inline `style=`/`on*=` handlers, no emoji, icons are inline SVG (`stroke: currentColor`).

## Module: `sNN-name.js`

```js
import './sNN-name.css';
export default {
  id: 'sNN-name',             // must equal the file name and section id
  title: 'Human title',
  speed: 1,                    // optional timeScale for real-time playback (default 1 = 1 unit per second)
  camera: {
    home: { position: [x,y,z], target: [x,y,z], fov: 40 },   // RELATIVE to this scene's origin
    handoff: 'zoomOut',        // how the camera arrives from the previous scene: 'cut'|'zoomOut'|'zoomIn'|'push'
  },
  mount(ctx) {
    // build objects + ONE gsap timeline (the shell pauses it, then plays/finishes/resets it)
    return {
      timeline,                // gsap.core.Timeline (required)
      dispose() {},            // remove meshes, dispose geometry/material/textures, unsubscribe hooks
      onActive(on) {},         // optional: scene became the rendered scene / stopped being rendered
      static() {},             // optional: hand-tune the end layout for reduced motion / no WebGL
    };
  },
};
```

### `ctx`

| key | meaning |
|-----|---------|
| `THREE`, `gsap` | libraries (no ScrollTrigger: there is no scrolling; import extra three addons from `three/addons/...` if needed) |
| `scene` | a `THREE.Group` for this scene, already placed at the scene origin. Add everything here, in local coords. It is only visible while the scene is current (and during the handoff out of it). |
| `world` | the shared root `THREE.Scene` (read only: lights and fog are shell-owned) |
| `camera` | the world `PerspectiveCamera` (read only, never set position/fov yourself) |
| `renderer` | `WebGLRenderer` or `null` in static mode (read only) |
| `director` | scene-scoped camera director (below) |
| `cursor` | the 3D cursor narrator (below) |
| `root` | the `<section>` element; `stage` = its `.scene-stage` |
| `theme` | live tokens: `theme.colors.{bg,surfaceSolid,surface2,ink,ink2,muted,machine,human,good,bad}` (THREE.Color), `theme.css.*` (raw CSS strings), `theme.dark` |
| `onTheme(fn)` | subscribe to theme changes, returns unsubscribe. Recolour materials here. |
| `onFrame(fn(dt, t))` | per-frame hook, only called while the scene is active (offscreen scenes pause). Returns unsubscribe. Use for idle motion (bobbing, particles), NEVER for story beats. |
| `isMobile` | `(max-width: 767px), (pointer: coarse)` -> simpler version |
| `quality` | `'low'` on mobile, else `'high'`: scale particle/instance counts with it |
| `reducedMotion`, `isStatic` | in either case every scene is shown at its end state (`progress(1)` + `static()`); `isStatic` = no WebGL, canvas hidden. Next/Back still work |
| `id`, `index` | this scene's id and position |

### Timeline rules

1. Story beats = timeline steps, revealed ONE AT A TIME in sequence (e.g. photos load, cursor clicks the left
   photo, it expands, its lines appear one by one, it closes, then the right photo...). Never reveal the whole
   scene in one beat. Real-time playback means durations are seconds: a beat that should be read needs a hold.
2. The playhead moves both ways (Next can jump to 1, Back resets to 0), so every tween must be reversible: use
   `fromTo(..., { immediateRender: false })`; for DOM state toggles use `cursor.signal(fn)` (fires `fn(true)`
   when the playhead passes forward, including a jump to the end; `fn(false)` when it is reset).
   A scene may return `rest: '<label>'`. The part then waits at that label, and pressing Next plays the
   timeline after it as the way out (Dock minimize, film flying away, app switcher).
   The page behind each part (blue or plain, plus the giant word) is set per scene id in `src/shell/backdrop.js`.
3. The shell runs the camera handoff BEFORE playing your timeline, so your timeline starts with the camera home.
   Do not set `onComplete` on your timeline (the shell uses it).
4. Easing: `power2.inOut` for cursor travel and camera, `power2.out`/`expo.out` for panels opening, `power2.in` for exits.
5. The end state (progress 1) must be a complete, readable layout: it is what the visitor sees while waiting
   for Next, on Back, with reduced motion and without WebGL.
6. No ScrollTrigger, no scroll/wheel/touch listeners of your own (the shell owns section navigation), no pinning. Keyboard: do not bind Enter/Space/arrow
   keys globally (the shell owns them; focused buttons/links still get Enter/Space).
7. 3D must never overlap DOM text. Keep meshes inside a reserved, empty frame area of your layout (or off to the
   side in negative space) at every breakpoint, or leave 3D out. 3D objects must look clean and deliberate
   (simple geometric forms, theme colours); no crude organic blobs.
8. Performance: one InstancedMesh for repeated items, no per-frame allocations, compressed textures/WebP in
   `public/scenes/sNN/`, dispose everything in `dispose()`.

### Camera director (`ctx.director`)

All shots are `{ position, target, fov }` relative to your scene origin. Each call tweens from the previous
shot in build order (starting at `camera.home`), returns a tween to add to your timeline.

- `director.to(shot, { duration, ease })`
- `director.path([shotA, shotB, ...], { duration, ease })`
- `director.zoomIn({ by = 4, fov = 0, focus, duration = 1.4, ease = 'power3.inOut' })` – dolly toward the
  target by `by` units (optionally narrow fov by `fov` degrees; `focus: [x,y,z]` local point re-aims while zooming)
- `director.zoomOut({ by = 4, fov = 0, focus, duration = 1.4, ease })` – the reverse
- `director.panLeft({ by = 3, duration = 1.6, ease })`, `director.panRight({ by = 3, ... })` – truck sideways
  (position and target move together, so the view slides). Apple-like defaults; keep `by` small (2-5) and pair a
  pan with DOM that moves the same way, or nothing moves visibly (DOM text does not follow the 3D camera).
- `director.shake(amount = .15, duration = .4)` – e.g. the s06 critical error
- `director.set(shot)` – snap (only in mount/static)
- `director.home()` – absolute home shot

Scene origins are `index * 160` world units apart on x; keep your content within ~60 units of your origin.
The next scene's handoff starts from wherever your timeline ended; Back glides to the shot your timeline ends on.

### Cursor narrator (`ctx.cursor`)

Pixel-space overlay on its OWN canvas (`#cursorLayer`, z-index 90): always above every DOM layer (panels,
tabs, modals, error dialogs, stepper), lands exactly on DOM elements, survives resizes. It changes shape like a
real cursor: `arrow`, `pointer` (hand) and `text` (I-beam). The shape is AUTOMATIC: when `moveTo`/`hover`
arrives on an element, `input`/`textarea`/`[contenteditable]` give the I-beam, `a`/`button`/`summary`/`label`/
`[role=button|tab|link]` give the hand, anything else the arrow; it is the arrow while travelling. Override with
`data-cursor="pointer|text|arrow"` on the element (or an ancestor). Each verb returns a
timeline to add to yours.

Targets: an Element, a CSS selector (looked up inside your section first), `{ el, at: [fx, fy] }` for a point
inside an element, or `{ x, y }` viewport fractions (values outside 0..1 are off-screen).

- `cursor.enter(target, { from: 'left'|'right'|'top'|'bottom', duration, ease })` – fly in + fade in
- `cursor.moveTo(target | [targets], { duration = 1, ease = 'power2.inOut', bend = .18, from })` – curved glide
- `cursor.hover({ duration, hold })` – lift + longer shadow in place (shape follows the last target)
- `cursor.hover(target, { duration, hold, move = .8 })` – glide to `target`, set its shape, lift
- `cursor.setShape('arrow'|'pointer'|'text')` – explicit shape change as a timeline step (reverts on reset)
- `cursor.shapeFor(target)` – what the auto-detect would pick (build-time helper)
- `cursor.click({ onClick })`, `cursor.rightClick({ onClick })`, `cursor.doubleClick({ onClick })` – press dip +
  ripple; `onClick(forward)` fires at the press
- `cursor.drag(target, { duration, onDrop })` – press, carry, release
- `cursor.exit({ to: 'right', duration, ease = 'power2.in' })` – leave + fade
- `cursor.show()`, `cursor.hide()`, `cursor.signal(fn)`

Every scene that uses the cursor must `enter` it and `exit`/`hide` it by the end of its timeline.
Only VISITOR actions are real: the narrator may point at / hover over controls the visitor is meant to click
(e.g. s12 resume/email/Gmail), but must not click them.

## Accessibility and responsiveness

- 320 to 1440 px, no horizontal scroll. Touch targets 44px. WCAG AA contrast on cream and dark.
- Interactive elements (chips, folders, buttons) are real `<button>`/`<a>` that work with keyboard and without
  the cursor narrator.
- Colours only from tokens (`var(--machine)` deep green, `var(--human)` burnt orange as the accent, `--ink`,
  `--line` hairlines). Big serif type (`--fs-display`, `--fs-h2`), Inter body, hairlines, negative space.
  No stacked cards.
- Unknown facts: mark with a `TODO(open-question)` comment and list in `docs/OPEN-QUESTIONS.md` (ask the
  orchestrator to add the line).

## Checks before handing back

`npm run build` passes; the scene plays beat by beat on Next, finishes instantly on a mid-play Next, replays
after Back then Next; reduced motion shows the full end layout; 320, 375, 768 and 1440 px have no horizontal
scroll and fit the viewport; no 3D over text; no console errors.

## Integration notes (shell)
- Handoffs: Next glides from the current camera to the next scene's `home` using its `handoff` style
  (`'cut'` becomes a glide); Back glides to the previous scene's end shot.
- `director.cut(shot)` hard-cuts; `director.toHome(opts)` tweens back to the scene's home shot.
- Setting the start state with `gsap.set` in `mount()` behind `!isStatic` is still the expected pattern.
- Deep link `/#sNN-id` opens that scene in its end state; the hash follows the current scene.

## Round 5 (shell)

### Continuity (item 40): never a blank frame
- The shell keeps the outgoing part painted (`.is-outgoing`) until the incoming part has painted and arrived;
  only then is it hidden. For non-turn transitions the incoming part sits on top and the outgoing one only
  dissolves in the second half of the arrival; page turns reveal an incoming part that is already opaque.
- `export default { continuesFrom: true, ... }` (the old `transition: 'seamless'` means the same): the part
  BEGINS on the previous part's END UI. No section fade and no camera trip: the incoming section appears
  instantly on top, the outgoing one is removed after the first paint, then your timeline plays. Your timeline
  at progress 0 MUST look exactly like the previous part's end (same element, same position, same size), and
  the first beats are the morph (zoom / pan / fly / page turn / expand) into your scene.
- `ctx.handoff` (getter; non-null only while this part is being entered forward):
  `{ id, section, result, rectOf(selectorOrEl) -> DOMRect|null, clone(selectorOrEl) -> Element|null }`.
  It reads the previous part while it is still painted at its end state. Use it from `onEnter`.
- `result.onEnter({ from, direction })` (optional, returned from `mount()`): called right before the section is
  shown. `from` is the same object as `ctx.handoff` (null when going back or deep-linking). Use it to measure
  `from.rectOf('.post-reply')` and place your replica exactly there before the first frame.
- `ctx.prevSection`: the previous part's `<section>` in story order (available at mount), for building a
  static replica up front.

### Sounds (items 39, 41)
- `ctx.sound.play('sent')` = iPhone "message sent" (public/sounds/sent.mp3). Use it when the narrator's own
  chat message leaves the composer (one per message, at the moment the bubble appears). Use `'receive'` or
  `'notify'` for incoming messages. Keep it to one cue per message; never stack two cues on the same beat.
- `cursor.click()` / `cursor.rightClick()` / `doubleClick()` now play a subtle synthesized click automatically
  (WebAudio, muted with the sound toggle, throttled so a skip plays at most one). Scenes do nothing; you can
  also call `ctx.sound.play('click' | 'rightClick')` for a non-cursor press.
- `ctx.sound.typing(true | false)` (Round 13) = continuous typewriter keys (public/sounds/typing.mp3), looped
  while on, short (~0.15s) fade when off. Turn it on when a typewriter starts writing and off when it stops,
  pauses or the scene is left/scrubbed away (call `typing(false)` in your teardown). Idempotent; silent when
  muted, tab hidden, or before the visitor's first interaction; mute/visibility changes apply live.
- `ctx.sound.drawing(true | false, { rate })` (Round 14) = continuous pen/marker on a board
  (public/sounds/drawing.mp3), looped exactly like `typing`: leading silence trimmed, short (~0.15s) fade when
  off. `rate` (default 1, clamped 0.25-4) is the playbackRate: use a lower one for the eraser, e.g.
  `drawing(true, { rate: 0.7 })`; calling again while on glides to the new rate. Call `drawing(false)` in your
  teardown. Idempotent; same silence rules as `typing`.

## Motion (`ctx.motion`, item 56)

Apple-style shared easing from `src/shell/motion.js` (also importable directly). Overrides the old "ease-in-out everywhere" rule.

- `SPRING` (cubic .22,1,.36,1): default for UI moves, starts immediately, decelerates softly.
- `SPRING_SOFT` (.32,.72,0,1): longer glide (panels, intro, sheets).
- `SPRING_POP` (.34,1.36,.64,1): ~3% overshoot, only for opens (bubbles, popovers, buttons).
- `MOVE` (.5,0,.1,1): camera/3D moves; `EXIT` = `power2.in` for leaving.
- `DUR`: `{ micro .18, fast .3, base .42, slow .55, camera .85, cameraLong 1.0 }`; `STAGGER` .05.
- `fromOrigin({ x, y, scale })` returns entrance vars (autoAlpha 0 + slide + scale) for `gsap.from`; set `transformOrigin` to the source (button, icon, banner) rather than a plain fade.
- CSS mirrors: `--ease-spring`, `--ease-spring-soft`, `--ease-spring-pop`.
- Shell defaults now use these: director `zoomIn/zoomOut` (DUR.camera, MOVE), `panLeft/Right` (DUR.cameraLong), handoff 0.85s, cursor `moveTo` 0.55s SPRING, `enter` 0.7s, `exit` 0.5s. Reduced motion is unchanged (the shell still skips transitions; scenes keep their `reducedMotion` branches).
