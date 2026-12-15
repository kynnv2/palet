---
kind: template
title.tr: tmux
title.en: tmux
about.tr: tmux durum çubuğu ve pencere kenarları.
about.en: tmux status bar and pane borders.
author: Sobremesa Digital
tags: terminal
file: {{slug}}.tmux.conf
step: `{{slug}}.tmux.conf` → `~/.config/tmux/`
step: `~/.tmux.conf`: `source-file ~/.config/tmux/{{slug}}.tmux.conf`
---

# {{name}}
set -g status-style "bg={{raised}},fg={{foreground}}"
set -g status-left-style "fg={{accent}},bold"
set -g window-status-style "fg={{muted}}"
set -g window-status-current-style "bg={{accent}},fg={{onAccent}},bold"
set -g pane-border-style "fg={{border}}"
set -g pane-active-border-style "fg={{accent}}"
set -g message-style "bg={{selection}},fg={{foreground}}"
set -g mode-style "bg={{selection}},fg={{foreground}}"
