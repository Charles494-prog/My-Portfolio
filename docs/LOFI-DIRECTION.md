# Lo-Fi direction: counted blocks

Chosen 2026-12-25 and approved by the user the same day, with one limit: "show only what recruiters would like to see and make it like a good UI where everything is emphasized at the same time its not hard to observe due to lots of information available in a single page".

**Idea.** The credentials are a physical model and every block stands for something real: one month in a job, one day of typing, one automated test, one person in the audience, one tool. The 3D is the evidence, not decoration. The page is the floor the blocks stand on.

**One point per screen.** Each screenful has one thing that stands out, with space around it. No legend: the words next to a model say what a block is. Lo-Fi stays under 420 words before anything is opened (`npm run check:data` checks this).

**Look.** Flat neutral grey floor, black type, three solid block colours: red for software, black (white in dark mode) for networks and systems, yellow for video and broadcast. No gradients, glass, cards, pills or small labels above headings.

**Type.** Mona Sans only, using its width axis: wide and heavy for headings, normal for text. Hosted in `src/lofi/fonts/`.

**Motion.** Blocks drop into place once. The view tips from above to an angle as a model scrolls to the middle, follows the mouse slightly, and can be turned by dragging. Opening a skill group lifts its stack. Reduced motion: everything stands still. Without WebGL the same models are drawn flat as SVG.

**Order.** Name, role, availability, location, resume and email; experience, one line per job; three results; four projects; skills in groups; degree, certifications and awards; contact.

**Closed until opened.** The other projects, the full tool list and rating of each skill group, WhatsApp, Viber and Facebook.

**Left out of Lo-Fi (still in Hi-Fi).** The belief quote and the machine and human lists, the interview question, the list of test failures, the milestones, the development steps, chapter names and numbers, the photo, counts of projects and tools.

**Considered and not chosen.**
- The resume as a folding sheet of paper in 3D: close to the paper strip already used in Hi-Fi, and it hides text.
- The name as large 3D letters: striking, but it tells a recruiter nothing.

**Hover and scroll (added 2026-12-25 at the user's request).** Buttons rise like a block with a solid side on hover or keyboard focus, and sink when pressed. Link arrows and plus signs move slightly. Mouse-wheel and keyboard scrolling glide, and text rises into place once. Touch scrolling is the phone's own. Reduced motion turns all of this off.
