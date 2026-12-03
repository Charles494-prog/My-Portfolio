# Round 13 - typing sound

- `src/shell/sound.js`: added `'typing'` clip (public/sounds/typing.mp3, leading silence trimmed) and
  `sound.typing(on)`: loops the clip while on, fades out (~0.15s) when off. Respects mute, tab visibility
  and the first-interaction unlock; retries for ~2s if the clip is still decoding.
- Documented under "Sounds" in docs/SCENE-CONTRACT.md. Scenes must call `ctx.sound.typing(false)` on teardown.
