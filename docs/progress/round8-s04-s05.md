# Round 8: s04 + s05 (item 50)

- s04: the front-page turn now reveals page 2 of The Hiring Times, a full-bleed editorial page (folio, kicker,
  headline "I'm glad you asked!", byline "By Charles Andrei Galvan", drop-cap lede, pull quote, Fig. 1 inset).
  The social post (.s04-post) is gone; end state is `.s04-article`.
- s05: begins on a replica of that page (clone of `.s04-hire` minus the front page, at `.s04-article`'s rect). The
  page pushes in on Fig. 1, then drops back and away; the chart lifts into its own layer and FLIPs onto `.s05-meter`,
  which takes over. The compact post and "monthly-reports.pdf" attachment are removed. Bar/Automate story unchanged.
- All easing power3.inOut / sine.inOut; palette tokens only; real DOM text. Not checked in a browser.
