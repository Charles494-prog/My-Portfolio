# apple-motion: shell
- Added src/shell/motion.js (CustomEase SPRING/SPRING_SOFT/SPRING_POP/MOVE, DUR, STAGGER, fromOrigin), exposed as ctx.motion.
- Retimed: section transitions (shorter, SPRING, scale/slide entrances), handoff 1.4s -> 0.85s (MOVE), intro scale-in, scrub tween, director defaults, cursor moveTo/enter/exit, CSS button/hint transitions.
- Build passes. Storylines, handoffs, steps/scrub and reduced motion untouched.
