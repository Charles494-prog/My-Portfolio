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

## Round 4 (items 25, 34a) - resumed 2026-12-03
Status: DONE (build passes; not browser-checked). Work landed in WIP commit 75a56af and was audited here:
Drive-like UI (sidebar, toolbar, folder grid), folders open to README.txt viewer + <Project>.exe; exe links from legacy
(smartschoolinstallation.vercel.app, repwisedownload.vercel.app), others show "No public link yet". Only .s10-content is
data-visitor. steps: ['explore'] stops for the visitor; next > the cursor clicks the browser close button and the window closes.
