# Apple motion: s10-built, s11-toolkit, s11b-trophies, s12-contact (item 56)
- These scenes now import SPRING/SPRING_SOFT/SPRING_POP/MOVE/EXIT/DUR/STAGGER from src/shell/motion.js.
- Entrances that only faded now also scale and slide in from their origin: s10 viewer/drive/folders/head, s11 chips/nerd button/rows, s11b banner, s12 message/actions.
- Exits use EXIT (power2.in). Camera and 3D moves use MOVE at DUR.camera. Opens (app window, terminal, viewer, stars) use SPRING_POP.
- Dock bounces use power2.out. CSS transitions use var(--ease-spring). Looping keyframes are unchanged.
- Beats, labels, steps/scrub, handoffs and reduced-motion/static paths are unchanged. npm run build passes. Nothing was checked visually.
