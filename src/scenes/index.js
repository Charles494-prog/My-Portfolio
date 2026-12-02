// Scene registry (OWNED BY THE SHELL). Order here = order on the page = order of the story.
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
import s12 from './s12-contact.js';

export const SCENES = [s01, s02, s03, s04, s05, s06, s07, s08, s09, s10, s11, s12];

// Dock chapters. `from` = first scene id of the chapter; a chapter runs until the next chapter starts.
export const CHAPTERS = [
    { key: 'start', label: 'Start', from: 's01-chat', icon: 'M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5' },
    { key: 'belief', label: 'Belief', from: 's03-belief', icon: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z' },
    { key: 'proof', label: 'Proof', from: 's04-hire', icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
    { key: 'journey', label: 'Journey', from: 's07-journey', icon: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2ZM9 4v14M15 6v14' },
    { key: 'process', label: 'Process', from: 's09-sdlc', icon: 'M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5' },
    { key: 'work', label: 'Work', from: 's10-built', icon: 'M3 7h18v13H3zM9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2' },
    { key: 'toolkit', label: 'Toolkit', from: 's11-toolkit', icon: 'M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3 1.3-1.3a4 4 0 0 0-5-5L5 13l-2-2 6-6 2 2 1.3-1.3a4 4 0 0 0 2.4-1.4Z' },
    { key: 'contact', label: 'Contact', from: 's12-contact', icon: 'M3 5h18v14H3zM3 7l9 6 9-6' },
];
