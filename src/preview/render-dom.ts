import { SYMBOLS, type Line } from './scene';

/** Renkler CSS değişkenidir (--t-red …): tema değişince sahne yeniden kurulmaz. */
export function renderLines(lines: readonly Line[]): HTMLElement[] {
  return lines.map((item) => {
    const row = document.createElement('div');
    row.className = item.prompt ? 'ln ln-prompt' : 'ln';
    if (item.bg) row.style.background = `var(--t-${item.bg})`;
    for (const span of item.spans) {
      for (const piece of span.text.split(SYMBOLS)) {
        if (!piece) continue;
        const el = document.createElement('span');
        el.textContent = piece;
        if (SYMBOLS.test(piece)) el.className = 'sym';
        if (span.ink) el.style.color = `var(--t-${span.ink})`;
        if (span.bg) el.style.background = `var(--t-${span.bg})`;
        if (span.bold) el.style.fontWeight = '700';
        if (span.italic) el.style.fontStyle = 'italic';
        row.append(el);
      }
    }
    if (item.spans.length === 0) row.textContent = ' ';
    return row;
  });
}
