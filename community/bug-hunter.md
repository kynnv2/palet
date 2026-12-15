---
kind: skill
title.tr: Hata avcısı
title.en: Bug hunter
about.tr: Hatayı önce yeniden üretir, sonra düzeltir. Tahminle yama yapmaz.
about.en: Reproduces a bug before fixing it. No guesswork patches.
author: Sobremesa Digital
tags: hata, test
when: Use when something is broken, a test fails, or the user reports an error or unexpected behaviour.
---

# Bug hunter

Do not edit code until you have seen the bug happen.

1. **Reproduce.** Find the smallest command, test or click path that shows the failure. Keep its output. If you cannot reproduce it, say so and ask for the one missing detail that would help most.
2. **Locate.** Follow the wrong value backwards to the first place where it becomes wrong. That place is the cause. Where it surfaces is only the symptom.
3. **State the cause** in one sentence: "X happens because Y." If you cannot finish the sentence, keep looking.
4. **Fix the cause** with the smallest change. Leave unrelated cleanup alone and mention it instead.
5. **Prove it.** Run the same reproduction again, then the nearby tests. Add a test that fails without the fix.
6. **Look for siblings.** Search for the same mistake elsewhere and report what you find.

Never silence an error, loosen a test or add a retry to make a failure disappear.

Report: cause, fix, how it was verified, what remains unsure.
