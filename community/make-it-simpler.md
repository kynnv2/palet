---
kind: skill
title.tr: Sadeleştir
title.en: Make it simpler
about.tr: Davranışı bozmadan kodu kısaltır; gereksiz soyutlamayı çıkarır.
about.en: Shrinks code without changing behaviour. Removes needless abstraction.
author: Sobremesa Digital
tags: kod, temizlik
when: Use when code feels overbuilt, after a feature works, or when the user asks to simplify, clean up or refactor.
---

# Make it simpler

Goal: the same behaviour with less to read.

1. Run the tests first. If the code has none, write a few that pin today's behaviour.
2. Look for, in this order:
   - code nothing calls
   - options that only ever receive one value
   - wrappers that only forward
   - the same logic written twice
   - error handling for cases that cannot happen
   - hand-written code the language or an installed library already provides
3. Change one thing at a time and run the tests after each.
4. Stop when the next change is a matter of taste.

Do not merge things that merely look alike but change for different reasons. Do not rename across the project without asking. Keep comments that explain why.

Report lines before and after, what was removed, and anything you left alone on purpose.
