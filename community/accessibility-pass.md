---
kind: skill
title.tr: Erişilebilirlik turu
title.en: Accessibility pass
about.tr: Klavye, ekran okuyucu ve kontrast için uygulanabilir bir kontrol turu.
about.en: A practical pass over keyboard, screen reader and contrast.
author: Sobremesa Digital
tags: erisilebilirlik, arayuz
when: Use when building forms, dialogs, menus or pages, or when the user mentions accessibility, keyboard use or screen readers.
---

# Accessibility pass

Work through the list in this order. The first items block people completely.

1. **Keyboard.** Put the mouse away. Reach and use every control with Tab, Enter, Space, arrows and Escape. Focus is always visible and follows reading order.
2. **Dialogs.** Focus moves in on open, stays inside, and returns to the opener on close.
3. **Names.** Every input has a label, every icon button has a text name, every meaningful image has alt text. Decorative images have empty alt.
4. **Native first.** Use button, a, label, dialog, details and select before adding roles. A div with a click handler is a bug.
5. **Contrast.** Text 4.5:1, large text and control edges 3:1. Measure it.
6. **Not only color.** Errors and states also carry a word or an icon.
7. **Zoom.** At 200% nothing is lost.
8. **Motion.** Respect prefers-reduced-motion.
9. **Announcements.** Results that appear without a page change sit in a polite live region.

Run an automated checker if the project has one, and remember it finds well under half of real problems. Say which items you tested by hand and which you did not.
