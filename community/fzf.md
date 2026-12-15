---
kind: template
title.tr: fzf
title.en: fzf
about.tr: fzf arama listesinin renkleri.
about.en: Colors for the fzf finder.
author: Sobremesa Digital
tags: terminal
file: {{slug}}.fzf.sh
step: `{{slug}}.fzf.sh` → `~/.config/fzf/`
step: `~/.bashrc` / `~/.zshrc`: `source ~/.config/fzf/{{slug}}.fzf.sh`
---

# {{name}}
export FZF_DEFAULT_OPTS="$FZF_DEFAULT_OPTS \
--color=bg:{{background}},fg:{{foreground}},hl:{{yellow}} \
--color=bg+:{{selection}},fg+:{{foreground}},hl+:{{brightYellow}} \
--color=info:{{muted}},prompt:{{accent}},pointer:{{accent}},marker:{{green}} \
--color=spinner:{{magenta}},header:{{blue}},border:{{border}}"
