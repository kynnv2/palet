---
kind: skill
title.tr: Devir notu
title.en: Handoff note
about.tr: Yarım kalan işi başka bir oturum ya da kişi devralabilsin diye özetler.
about.en: Leaves a note so another session or person can pick up the work.
author: Sobremesa Digital
tags: iletisim, proje
when: Use when the user is stopping for now, switching tools or agents, or asks to save progress.
---

# Handoff note

Write for someone who has the repository and none of this conversation.

Use this structure, under 40 lines:

1. **Goal**: what we are trying to achieve and how we will know it is done
2. **State**: done and verified, done but unverified, not started
3. **Next step**: the single next action, concrete enough to start immediately
4. **Decisions**: what was chosen, why, and what was rejected so it is not retried
5. **Traps**: what failed and the real reason
6. **Open questions**: only the ones the user has to answer

Check the state against the repository before writing: run the status and the tests, do not rely on memory. Keep file paths exact. Leave out credentials and personal data.

Ask where to save it if the project has no obvious place. Offer to paste it into the chat instead.
