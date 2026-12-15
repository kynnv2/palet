---
kind: skill
title.tr: Açıklayıcı kayıt notu
title.en: Clear commit message
about.tr: Neyin değiştiğini değil, neden değiştiğini anlatan kayıt notu yazar.
about.en: Writes commit messages that explain why, not just what.
author: Sobremesa Digital
tags: git, belge
when: Use when the user asks to commit, write a commit message or describe a pull request.
---

# Clear commit message

1. Read the staged diff in full. If it holds two unrelated changes, suggest two commits.
2. Look at the last ten messages and match their language, tense and prefix style.
3. Check the diff for leftovers: debug output, commented-out code, unrelated formatting, credentials. Stop and report if you find any.

## Format

- Subject: up to about 60 characters, says the effect. "Keep the cart when the session expires", not "update cart.ts"
- Blank line, then why it was needed and anything surprising about how it was done
- Mention what was deliberately left out
- Skip the body when the subject says it all

Do not claim tests passed unless you ran them. Commit only what the user asked to commit, and do not push unless asked.
