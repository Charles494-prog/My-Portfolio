# Round 6 – s12 (item 46)
- Replaced the "Copy email" card with a system line "Charles Andrei Galvan has sent his email address" plus an email chip (address as real text, selectable) and a "Copy email address" pill button beside it (44px, inside data-visitor).
- Click copies to clipboard, button flips to a check + "Copied" (good token) for 2.5s, polite status line announces it; fallback selects the address and asks for Ctrl/Cmd+C.
- Wraps to a full-width button under 400px. Resume and Gmail cards, timeline, continuesFrom handoff unchanged. npm run build passes. Not visually checked (no browser).
