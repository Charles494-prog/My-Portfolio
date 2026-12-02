# Apple motion: s07-journey, s08-credits, s09-sdlc (item 56)

- All three import SPRING / SPRING_POP / SPRING_SOFT / MOVE / EXIT / DUR from `src/shell/motion.js`.
- Camera moves: MOVE at DUR.camera (0.85s); s07 multi-shot 1.8s and orbit 1.4s (were 2.2 / 1.8).
- UI entrances scale+slide from origin (labels/desk from bottom, s08 "fin" pops, s09 stages/halos SPRING_POP); exits use EXIT.
- Unchanged: storylines, beats, labels/steps, linear scrub tweens (`ease: 'none'`), MORPH handoff lengths, reduced-motion/static branches.
- `npm run build` passes; not checked visually.
