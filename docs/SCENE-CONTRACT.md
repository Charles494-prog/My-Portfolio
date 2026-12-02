# Scene contract (Phase 1 shell)

The site is one continuous world: one fixed Three.js canvas (`#world`) behind real DOM text, Lenis smooth
scroll, and one GSAP ScrollTrigger-scrubbed timeline per scene. The 3D cursor narrator and the camera are
shared and driven only through the APIs below. Spec: the storyboard PDF (Jobhunt folder).

## File ownership (hard rule)

A scene agent edits ONLY:

- `src/scenes/sNN-name.js`   – the scene module
- `src/scenes/sNN-name.css`  – its styles (every selector scoped under `.sNN-name` or `#sNN-name`)
- `src/scenes/sNN-name.html` – its static markup (inlined into the page at build time)
- `public/scenes/sNN/**`     – its assets (served at `/scenes/sNN/...`)

Everything else is shell-owned: `index.html`, `vite.config.js`, `package.json`, `src/main.js`,
`src/shell/*`, `src/styles/base.css`, `src/scenes/index.js` (registry + dock chapters), `docs/*`.
Need a shell change (new token, new cursor verb, new dependency)? Ask the orchestrator; do not edit.
`legacy/` holds the old site for reference only (copy, never import).

## Scenes and order

| id | title | dock chapter |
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
- `.scene-stage` is `position: sticky`, full viewport (100svh), padded clear of the dock. In static mode it is
  plain flow (`height: auto`). Design the markup so the final state reads well in BOTH.
- No inline `style=`/`on*=` handlers, no emoji, icons are inline SVG (`stroke: currentColor`).

## Module: `sNN-name.js`

```js
import './sNN-name.css';
export default {
  id: 'sNN-name',             // must equal the file name and section id
  title: 'Human title',
  length: 3,                   // scroll length in viewport heights (section height = length * 100svh)
  camera: {
    home: { position: [x,y,z], target: [x,y,z], fov: 40 },   // RELATIVE to this scene's origin
    handoff: 'zoomOut',        // how the camera arrives from the previous scene: 'cut'|'zoomOut'|'zoomIn'|'push'
  },
  mount(ctx) {
    // build objects + ONE gsap timeline (unpaused, untriggered; the shell scrubs it)
    return {
      timeline,                // gsap.core.Timeline (required)
      dispose() {},            // remove meshes, dispose geometry/material/textures, unsubscribe hooks
      onActive(on) {},         // optional: scene came within a viewport of the screen / left it
      static() {},             // optional: hand-tune the static (Skip animation / reduced motion) layout
    };
  },
};
```

### `ctx`

| key | meaning |
|-----|---------|
| `THREE`, `gsap`, `ScrollTrigger` | libraries (do not import your own copies of gsap plugins; import extra three addons from `three/addons/...` if needed) |
| `scene` | a `THREE.Group` for this scene, already placed at the scene origin. Add everything here, in local coords. It is only visible while the scene is near the viewport. |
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
| `reducedMotion`, `isStatic` | if `isStatic`, the timeline is jumped to its end and the canvas is hidden |
| `goTo(sceneId, { progress })` | smooth-scroll to a scene, optionally part-way (0..1) through it. Plain `<a href="#sNN-id">` links anywhere are routed through it too |
| `id`, `index` | this scene's id and position |

### Timeline rules

1. Story beats = timeline steps. Scroll position is the playhead; it scrubs both ways. So every tween must be
   reversible: use `fromTo(..., { immediateRender: false })`, never `onComplete` side effects that are not undone.
   For DOM state toggles use `cursor.signal(fn)` (fires `fn(true)` forward, `fn(false)` backward).
2. Durations are relative units; the shell stretches the timeline over `length` viewports. The shell prepends a
   camera handoff taking the first 12% of the scroll, so your timeline starts once the camera has arrived.
3. Easing: `power2.inOut` (ease-in-out) for cursor travel and camera, `power2.out`/`expo.out` for panels
   opening, `power2.in` for exits.
4. The end state (progress 1) must be a complete, readable layout: that is what Skip animation, reduced motion
   and no-WebGL visitors see.
5. Do not create your own ScrollTriggers for scrubbing, do not pin (the stage is already sticky), do not add
   scroll listeners, do not touch Lenis.
6. Performance: one InstancedMesh for repeated items (500 tiles, 400 dots), no per-frame allocations, compressed
   textures/WebP in `public/scenes/sNN/`, dispose everything in `dispose()`.

### Camera director (`ctx.director`)

All shots are `{ position, target, fov }` relative to your scene origin. Each call tweens from the previous
shot in build order (starting at `camera.home`), returns a tween to add to your timeline.

- `director.to(shot, { duration, ease })`
- `director.path([shotA, shotB, ...], { duration, ease })`
- `director.shake(amount = .15, duration = .4)` – e.g. the s06 critical error
- `director.set(shot)` – snap (only in mount/static)
- `director.home()` – absolute home shot

Scene origins are `index * 160` world units apart on x; keep your content within ~60 units of your origin.
End your timeline near a shot that hands off cleanly (the next scene's handoff starts from YOUR `home`, so end
at or near home, or accept the jump being covered by the next handoff).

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

`npm run build` passes; the scene works scrolling down AND back up; Skip animation shows a full static layout;
375 px and 1440 px have no horizontal scroll; no console errors.

## Integration notes (shell)
- Camera handoffs start from the shot the previous scene's timeline ENDS on (`director.end()`), not its home, so consecutive scenes are continuous. `handoff: 'cut'` is only a hard cut for the first scene; between scenes it becomes a straight glide.
- `director.cut(shot)` hard-cuts (scrub-exact); `director.toHome(opts)` tweens back to the scene's home shot.
- Setting the pre-scroll start state with `gsap.set` in `mount()` behind `!isStatic` is the expected pattern. Play animation reloads the page, so `mount()` always runs again.
