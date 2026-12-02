# Scene contract (step model)

The site is a sequence of 12 full-screen scenes with NO page scrolling. One fixed Three.js canvas (`#world`)
sits behind real DOM text. Each scene has one GSAP timeline. Entering a scene (Next) runs the camera handoff,
then PLAYS the scene timeline in real time (1 unit = 1 second, unless `speed` is set), then WAITS on the end
state. Next (button bottom-right, Enter/Space/ArrowRight/ArrowDown, swipe left) advances; pressed while a scene
is still playing it first finishes it instantly (`timeline.progress(1)`), a second press advances. Back
(ArrowLeft/ArrowUp, swipe right) resets the current scene to 0 and shows the previous scene's END state. A
"03 / 12" step count sits bottom-left. There is no dock, no Skip animation, no in-page jump links.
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
| s11-toolkit | Toolkit: the skill game | Toolkit |
| s12-contact | Contact: New Message | Contact |

## Markup: `sNN-name.html`

Inlined by `vite.config.js` into:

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
3. The shell runs the camera handoff BEFORE playing your timeline, so your timeline starts with the camera home.
   Do not set `onComplete` on your timeline (the shell uses it).
4. Easing: `power2.inOut` for cursor travel and camera, `power2.out`/`expo.out` for panels opening, `power2.in` for exits.
5. The end state (progress 1) must be a complete, readable layout: it is what the visitor sees while waiting
   for Next, on Back, with reduced motion and without WebGL.
6. No ScrollTrigger, no scroll listeners, no pinning, no wheel hijacking. Keyboard: do not bind Enter/Space/arrow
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
- `director.shake(amount = .15, duration = .4)` – e.g. the s06 critical error
- `director.set(shot)` – snap (only in mount/static)
- `director.home()` – absolute home shot

Scene origins are `index * 160` world units apart on x; keep your content within ~60 units of your origin.
The next scene's handoff starts from wherever your timeline ended; Back glides to the shot your timeline ends on.

### Cursor narrator (`ctx.cursor`)

Pixel-space overlay, always on top, lands exactly on DOM elements, survives resizes. Each verb returns a
timeline to add to yours.

Targets: an Element, a CSS selector (looked up inside your section first), `{ el, at: [fx, fy] }` for a point
inside an element, or `{ x, y }` viewport fractions (values outside 0..1 are off-screen).

- `cursor.enter(target, { from: 'left'|'right'|'top'|'bottom', duration, ease })` – fly in + fade in
- `cursor.moveTo(target | [targets], { duration = 1, ease = 'power2.inOut', bend = .18, from })` – curved glide
- `cursor.hover({ duration, hold })` – lift + longer shadow
- `cursor.click({ onClick })`, `cursor.rightClick({ onClick })`, `cursor.doubleClick({ onClick })` – press dip +
  ripple; `onClick(forward)` fires at the press
- `cursor.drag(target, { duration, onDrop })` – press, carry, release
- `cursor.exit({ to: 'right', duration, ease = 'power2.in' })` – leave + fade
- `cursor.show()`, `cursor.hide()`, `cursor.signal(fn)`

Every scene that uses the cursor must `enter` it and `exit`/`hide` it by the end of its timeline.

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
