# Round 9 – item 60 (contact popup)

- `src/scenes/contact-links.js` is the single source: email, Gmail compose, phone (Call/WhatsApp/Viber), LinkedIn, GitHub,
  Facebook (hidden if FACEBOOK_URL empty), resume. New exports: `linksBubbleHTML()`, `openContactPopup()`,
  `closeContactPopup()`, `bindContactPopup(root)`.
- Popup is appended to `document.body` (outside `.scene-stage` and `#story`), root carries `data-visitor`. Springs out of the
  clicked bubble with BEZIER.springPop (WAAPI), blurred dim backdrop, close button / Escape / backdrop click, focus trap,
  focus returns to the bubble, keydown stops propagation so story keys don't page behind it. Reduced motion: no animation.
- s12 chat now: intro text, resume.pdf, one "Charles's links & contact" bubble. Gmail/email/socials/contact-card rows removed.
- s11 Messages window: same bubble appended (opens the same popup).
- Build passes; not browser-verified.
