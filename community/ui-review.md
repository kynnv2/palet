---
kind: skill
title.tr: Arayüz denetimi
title.en: Interface review
about.tr: Ekranı gerçek kullanıcı gözüyle gezer; boş, hata ve telefon hâllerini unutmaz.
about.en: Walks a screen like a real user, including empty, error and phone states.
author: Sobremesa Digital
tags: tasarim, arayuz
when: Use after building or changing a web page, screen or component, and before calling UI work finished.
---

# Interface review

Open the interface in a browser and look at it. Reading the code is not a review.

## Walk through it

- What is the one thing a person came here to do? Can they find it within five seconds?
- After each action, is the next step obvious?
- Check 360px, 768px and 1440px wide. Nothing overlaps, clips or scrolls sideways.

## States people forget

- Empty: first use, no data. Does it say what to do?
- Loading longer than a second
- Error: what happened and how to recover, in plain words
- Very long names, very large numbers, 0 and 1 items
- Disabled, hover, focus and pressed

## Craft

- One primary button per view
- Spacing follows a scale, edges line up
- Body text is at least 16px on phones, contrast at least 4.5:1
- Button labels say what happens: "Delete project", not "OK"

Report findings as a short list, worst first, each with where it is and the fix. Fix what is clearly broken. Ask before changing the design's direction.
