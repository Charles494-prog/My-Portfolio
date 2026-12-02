# s01-chat + s02-profile (feedback items 1, 7, 10)
Status: DONE (build passes; not viewed in a browser)
Done:
- s01: DOM app icon (own speech-bubble glyph on --machine) + red badge "1" pops; cursor clicks; messaging window
  (header photo/name/"Active now" <-> "is typing...", bubbles left w/ avatar + right visitor, timestamp, typing-dots bubble,
  composer). Beats c-h per item 10; "I teach machines..." line removed. Right-click on last avatar -> menu "View profile" -> click.
  3D bubble + particles removed. Real click on icon finishes the timeline.
- s02: chat echo + 3D rings removed; skeleton loading overlay -> profile; name now below banner beside photo (item 1).
Next (optional): web-design-guidelines review in a browser at 320-1440.
Files: src/scenes/s01-chat.{html,css,js}, src/scenes/s02-profile.{html,css,js}, docs/progress/s01-s02-chat-profile.md

## Round 3 item 15 (s02) – DONE (build passes; not viewed in a browser)
- Big serif quote replaced by a Facebook-like "Intro" panel: bio clamped to 2 lines + real "See more…" button.
- Timeline: intro rises in (expo.out blur settle) -> director.zoomIn + DOM scale -> director.panRight + matching DOM xPercent shift
  -> cursor enters, hovers (hand shape auto), clicks See more -> full bio typewrites (reversible counter tween) -> "— Charles" -> zoomOut.
- Full text is always in DOM as sr-only; visitor click on See more opens it instantly; static mode shows it open.

## Round 4 items 23, 24, 27 - DONE (build passes; not viewed in a browser)
- 23: s02 opening chat copies Part 1's final window (header + info icon, all messages, timestamp, composer); greeting
  and timestamp text now set the same way as s01.
- 24: s01 app icon is narrated-only (tabindex -1, data-narrated, no click handler); s02 See more has no visitor handler.
- 27: no typewriting; bio truncated with no signature until the cursor clicks See more, then the full text + "Charles"
  expand. All tweens power3.inOut, zoom/pan 0.7s.
