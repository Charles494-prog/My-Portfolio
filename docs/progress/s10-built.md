# s10-built progress (feedback item 3)

Status: DONE (build passes; not checked in a browser).

Done:
- Removed the 3D receding outline panes (the stray hairline box behind the title). Scene has no 3D now.
- Address bar: single `.s10-typed` span (real DOM text = WhatIhaveBuilt.com). Timeline: cursor clicks bar (focus ring + caret),
  old URL charlesandreigalvan.com selected, deleted char by char, new URL typed letter by letter (reversible proxy tweens).
- Camera closes up (director z 10) + browser scale 1.03 while skeleton loads inside the window, then file manager + folders fade in.
- Cursor opens E-Skwela folder and its README.txt.
- Empty browser fix: `.s10-window` has a min-height, files hidden explicitly at start and revealed in beat 3; browser has shadow.

Files touched: src/scenes/s10-built.{js,css,html}.
Next (if any): visual check at 320-1440 in a browser.
