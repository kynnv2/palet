---
kind: skill
title.tr: Riskli planı önceden gör
title.en: Plan with risks
about.tr: Kod yazmadan önce kısa plan, varsayımlar ve en riskli adımı ortaya koyar.
about.en: A short plan with assumptions and the riskiest step, before any code.
author: Sobremesa Digital
tags: planlama
when: Use before large, unclear or hard-to-reverse work, or when the user asks how something should be done.
---

# Plan with risks

Read the relevant code before planning. A plan made from memory is a guess.

Write, in under a page:

1. **Goal** in one sentence, in the user's words, and what is out of scope
2. **Approach**: the one you recommend and why. Mention an alternative only if it is a real contender
3. **Steps**: each leaves the project working and can be checked on its own
4. **Riskiest assumption**: what would sink the plan if wrong, and the quickest way to test it. Do that first
5. **Cannot undo**: deletions, migrations, messages sent, money spent. Each needs an explicit yes
6. **Questions**: only those whose answer changes the plan

Scale it to the work. A small change needs three lines, not six headings.

If reality disagrees with the plan midway, say so and update it instead of forcing it through.
