# Round 13 – Job A: shared news post (s02) + controllable story / scroll-to-post (s03)

Items 72 and the Part 3 half of 73. Build passes. Not checked in a browser (none opened).

## s02-profile
- New `.s02-share` article below the bio post: Charles "shared a link.", note line, link-preview card
  (`.s02-share__link`, newspaper thumbnail with real text "The Hiring Times" / "Why Should We Hire You?",
  source THEHIRINGTIMES.NEWS), stats "You and 12 others", action bar with Like already active (blue, `.s02-act--liked`).
- Positioned absolutely under `.s02-profile` (top: 100% + gap), so Part 2's centred layout is unchanged; it only adds
  stage scroll height. Hidden at start, springs in during the final zoom-out. End-state flags: none (default CSS = end state).
- Not a `.s02-post` and no `.s02-act--like`, so s02's `$('.s02-post')` / like selectors and s03's flag cleanup are untouched.

## s03-belief
- Stories 2.5s each (was 5.2), faster line stagger, speed 1.
- `steps: ['human', 'humanEnd']`: the viewer waits after each story; `>` = next story.
- Tap halves `.s03-belief__tap--prev/--next` (`data-visitor`, real buttons with aria-labels, hover chevrons).
  Next = clicks the shell's `#nextScene`; Previous = `tl.seek('machine')` and plays on.
- After close: label `scroll` – the copied `.s02-profile` translates up (y, DUR.cameraLong, MOVE) until the shared
  post is centred above the controls, cursor enters, hovers and clicks `.s02-share__link`.
- End state (for Part 4's `from.clone('.s03-belief')`): `.s02-share.is-pressed` (scaled .98, accent ring) in view; the
  scroll is an inline `transform` on the cloned `.s02-profile`, so the clone keeps it.

## Notes for Job B (s04)
- Replica source is still `.s03-belief`; the shared card to zoom from is `.s02-share__link` inside it
  (`from.rectOf('.s03-belief .s02-share__link')`).
