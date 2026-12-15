---
kind: skill
title.tr: Proje rehberi çıkar
title.en: Write the project guide
about.tr: Projeyi inceler, ajanların okuyacağı kısa ve doğru AGENTS.md dosyasını yazar.
about.en: Studies the repo and writes a short, accurate AGENTS.md.
author: Sobremesa Digital
tags: proje, belge
when: Use when a project has no AGENTS.md or CLAUDE.md, when that file is out of date, or when the user asks to onboard an agent.
---

# Write the project guide

Produce one short file that saves the next agent from rediscovering the project.

1. Read the manifest, scripts, CI files, config and two or three typical source files.
2. Run the build and test commands. Only document commands you saw succeed.
3. Write `AGENTS.md`, at most about 60 lines. If the project already uses `CLAUDE.md`, update that instead of creating a second source of truth.

## Include

- One sentence: what this is and who uses it
- Exact commands: install, run, test one file, test all, build
- A map of the folders that matter, one line each
- Conventions a newcomer would get wrong, each with a real file to copy from
- Traps: generated files, frozen formats, things that look unused but are not

## Leave out

- Anything obvious from the code or the manifest
- General advice such as "write clean code"
- Guesses. If unsure, ask or omit

Show the user the file and point out anything you could not verify.
