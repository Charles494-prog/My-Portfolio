# s11/s11b/s12 Round 4 (items 24, 34, 35) - DONE (build passes; not browser-checked)
- s11: macOS-like desktop (.mac-* shared CSS in s11-toolkit.css: menu bar, wallpaper, windows, Dock), cursor closes the
  browser, Dock rises, cursor clicks the isometric 3D toolbox tile (CSS turn), MyTools opens. three.js box removed.
- s11b: transition 'seamless'; cursor closes MyTools, opens Terminal from Dock, types ssh / sudo pacman -S mytrophycase
  (install output + bar) / mytrophycase (achievements printed as formatted DOM). Banner (.mac-banner) slides in; ctx.sound?.play('notify').
- s12: transition 'seamless'; clones s11b's desk (inert) as backdrop, banner is the real button the cursor clicks, chat opens
  over the dimmed terminal. Actions ul has data-visitor. Fixed duplicate .s12-chat__status (live region now .s12-chat__toast).
