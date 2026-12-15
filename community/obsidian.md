---
kind: template
title.tr: Obsidian
title.en: Obsidian
about.tr: Obsidian notlarını temanla boyayan CSS parçası.
about.en: A CSS snippet that colors your Obsidian notes.
author: Sobremesa Digital
tags: notlar, web
file: {{slug}}.css
step: `{{slug}}.css` → `.obsidian/snippets/`
step: Obsidian: Settings → Appearance → CSS snippets
---

/* {{name}} */
body.theme-{{mode}} {
  --background-primary: {{background}};
  --background-primary-alt: {{raised}};
  --background-secondary: {{sunken}};
  --background-secondary-alt: {{raised}};
  --background-modifier-border: {{border}};
  --text-normal: {{foreground}};
  --text-muted: {{muted}};
  --text-faint: {{brightBlack}};
  --text-on-accent: {{onAccent}};
  --text-selection: {{selection}};
  --interactive-accent: {{accent}};
  --link-color: {{blue}};
  --link-external-color: {{cyan}};
  --tag-color: {{magenta}};
  --h1-color: {{accent}};
  --code-normal: {{green}};
  --code-background: {{raised}};
}
