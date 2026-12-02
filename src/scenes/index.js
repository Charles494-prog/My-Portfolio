// Scene registry (OWNED BY THE SHELL). Order here = step order of the story (Next/Back).
// The HTML is inlined from src/scenes/sNN-name.html by vite.config.js in file-name order; keep both in sync.
import s01 from './s01-chat.js';
import s02 from './s02-profile.js';
import s03 from './s03-belief.js';
import s04 from './s04-hire.js';
import s05 from './s05-reports.js';
import s06 from './s06-tests.js';
import s07 from './s07-journey.js';
import s08 from './s08-credits.js';
import s09 from './s09-sdlc.js';
import s10 from './s10-built.js';
import s11 from './s11-toolkit.js';
import s11b from './s11b-trophies.js';
import s12 from './s12-contact.js';

export const SCENES = [s01, s02, s03, s04, s05, s06, s07, s08, s09, s10, s11, s11b, s12];
