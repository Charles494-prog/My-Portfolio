# Round 9 – s12-contact (item 58)

- Chat thread is now a Messenger run of four incoming bubbles, each preceded by the typing bubble:
  text intro, resume.pdf file attachment (file icon, "PDF · 120 KB", downloads), Gmail link-preview
  card (Gmail mark thumbnail, "Email Charles on Gmail", mail.google.com; whole bubble is the link),
  and a plain text bubble with the underlined mailto address plus a round Copy icon button (check state, no toast).
- Removed the "has sent his email address" system line, the big email chip and the action cards.
- Entrance: bubbles and typing indicator spring up from their tail (origin bottom-left) with SPRING_POP,
  full opacity, no fades; `ctx.sound.play('receive')` per message.
- Window open from the banner (item 53) and Part 12 handoff unchanged.
- Visitor controls: file link, Gmail link, mailto link, Copy button carry data-visitor; copy button 44px.
- `npm run build` passes. Not browser-verified (headless browser in use by another agent).
