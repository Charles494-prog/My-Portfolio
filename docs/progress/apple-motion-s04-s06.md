# Apple motion (item 56): s04-hire, s05-reports, s06-tests
- Imported shared eases from src/shell/motion.js; replaced power3/power2.inOut with MOVE (camera/3D), SPRING/SPRING_SOFT/SPRING_POP (UI), EXIT (leaving).
- Camera moves 1.0-1.4s -> DUR.camera (.85); UI entrances .25-.9s -> DUR.micro..slow; s06 MORPH 1.1 -> DUR.cameraLong (1.0).
- Fade-only entrances (s04 mast/sides/reply/sub, s05 proof/cap/line, s06 rows/heading/count/meter/line) now scale+slide from origin.
- Untouched: timeline positions/labels, scrub-driven 'none' tweens, handoffs, reduced-motion paths. Not visually checked.
