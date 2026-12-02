# Round 5 item 40: s06/s07/s08 (done)
- Shared helper src/scenes/s06-tests.replica.js: plate = sync copy of the 3D canvas + DOM clone of the previous stage (end state, same scroll), built in onEnter(from); hidden on Back/deep link/static.
- s06 continuesFrom: s05's end frame shrinks/turns back in 3D into the test rig as the boot screen rises (1.1s).
- s07 continuesFrom: s06's wall frame tips back on its bottom edge into the road (1.3s).
- s08 continuesFrom: s07's stage frame shrinks into a film frame and rolls up over the curtain (1.2s).
- Timelines shifted with tl.shiftChildren(MORPH, true). Not checked in a browser.
