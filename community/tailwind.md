---
kind: template
title.tr: Tailwind CSS
title.en: Tailwind CSS
about.tr: Tailwind 4 için renk belirteçleri; bg-surface, text-danger gibi sınıflar verir.
about.en: Color tokens for Tailwind 4, giving you classes like bg-surface and text-danger.
author: Sobremesa Digital
tags: web, tasarim
file: {{slug}}.css
step: `@import "tailwindcss";`
step: `@import "./{{slug}}.css";`
---

/* {{name}} */
@theme {
  --color-page: {{background}};
  --color-surface: {{raised}};
  --color-overlay: {{overlay}};
  --color-line: {{border}};
  --color-ink: {{foreground}};
  --color-ink-muted: {{muted}};
  --color-brand: {{accent}};
  --color-on-brand: {{onAccent}};
  --color-success: {{green}};
  --color-warning: {{yellow}};
  --color-danger: {{red}};
  --color-info: {{blue}};
}
