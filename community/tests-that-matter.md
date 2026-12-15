---
kind: skill
title.tr: İşe yarayan testler
title.en: Tests that matter
about.tr: Satır sayısı değil, gerçekten yakalayacağı hata için test yazar.
about.en: Writes tests for the bugs they would catch, not for coverage.
author: Sobremesa Digital
tags: test
when: Use when adding tests, when a feature lacks tests, or when the user asks to raise coverage.
---

# Tests that matter

Before each test, name the bug it would catch. No answer, no test.

## Choose what to test

1. Behaviour users would notice if it broke
2. Edges: empty, one, many, zero, negative, very long, non-English text, time zones
3. Failure paths: what happens when the network, file or input is bad
4. Rules that must always hold, checked over many generated inputs with a fixed seed

## Write it

- Test through the public interface, so refactoring does not break it
- One reason to fail per test. The name states the expected behaviour
- Use real collaborators where they are fast. Fake only network, clock and randomness
- No sleeping. Wait for a condition

## Prove it

Break the code on purpose and watch the test fail, then restore it. A test that has never failed has not been tested.

Never change an assertion just to make it pass. If a test looks wrong, explain why first.
