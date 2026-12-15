import type { Lang } from '../core/random';
import { readable, rolesOf } from '../core/roles';
import { ANSI, type Theme } from '../core/theme';
import { agentScene } from './agent';
import type { Ink } from './scene';

export const PNG_WIDTH = 1600;
export const PNG_HEIGHT = 900;

const MONO = '"JetBrains Mono Variable", monospace';
const SANS = '"Geologica Variable", sans-serif';

function fitText(ctx: CanvasRenderingContext2D, text: string, max: number, size: number): number {
  let current = size;
  do {
    ctx.font = `600 ${current}px ${SANS}`;
    if (ctx.measureText(text).width <= max) break;
    current -= 2;
  } while (current > 26);
  return current;
}

/** Paylaşım görseli: solda gerçek ajan oturumu, sağda ad ve renkler. */
export async function renderPng(theme: Theme, lang: Lang): Promise<Blob> {
  const sample = 'Aağşİ0';
  await Promise.all(
    [`400 20px ${MONO}`, `700 20px ${MONO}`, `400 20px ${SANS}`, `600 20px ${SANS}`].map((font) =>
      document.fonts.load(font, sample),
    ),
  );
  const { colors } = theme;
  const roles = rolesOf(colors);
  const palette: Record<Ink, string> = { ...colors, ...roles };
  const canvas = document.createElement('canvas');
  canvas.width = PNG_WIDTH;
  canvas.height = PNG_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');

  const page = roles.sunken;
  ctx.fillStyle = page;
  ctx.fillRect(0, 0, PNG_WIDTH, PNG_HEIGHT);

  // Terminal penceresi
  const box = { x: 56, y: 56, w: 980, h: 788 };
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 14);
  ctx.fillStyle = colors.background;
  ctx.fill();
  ctx.strokeStyle = roles.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(box.x + 1, box.y + 1, box.w - 2, box.h - 2, 13);
  ctx.clip();
  const size = 20;
  const row = 31;
  const left = box.x + 34;
  ctx.textBaseline = 'middle';
  ctx.font = `400 ${size}px ${MONO}`;
  const cell = ctx.measureText('0').width;
  const lines = agentScene(lang).slice(0, 23);
  lines.forEach((item, i) => {
    const y = box.y + 36 + i * row;
    if (item.bg) {
      ctx.fillStyle = palette[item.bg];
      ctx.fillRect(left - 14, y - row / 2, box.w - 40, row);
    }
    let column = 0;
    for (const span of item.spans) {
      ctx.font = `${span.italic ? 'italic ' : ''}${span.bold ? 700 : 400} ${size}px ${MONO}`;
      ctx.fillStyle = palette[span.ink ?? 'foreground'];
      for (const ch of span.text) {
        if (ch !== ' ') ctx.fillText(ch, left + column * cell, y + 1);
        column += 1;
      }
    }
  });
  ctx.restore();

  // Sağ sütun
  const x = 1092;
  const width = PNG_WIDTH - x - 56;
  const text = readable(colors.foreground, [page], 7);
  const muted = readable(roles.muted, [page], 4.5);
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = text;
  const nameSize = fitText(ctx, theme.name, width, 68);
  ctx.font = `600 ${nameSize}px ${SANS}`;
  ctx.fillText(theme.name, x, 56 + nameSize, width);

  const gap = 10;
  const chip = (width - gap * 3) / 4;
  const top = 190;
  const height = 116;
  ANSI.forEach((slot, i) => {
    // Her sütunda bir renk ailesi: üstte normal, altta parlak.
    const column = i % 4;
    const r = Math.floor((i % 8) / 4) * 2 + Math.floor(i / 8);
    ctx.beginPath();
    ctx.roundRect(x + column * (chip + gap), top + r * (height + gap), chip, height, 8);
    ctx.fillStyle = colors[slot];
    ctx.fill();
    ctx.strokeStyle = roles.border;
    ctx.lineWidth = 1;
    ctx.stroke();
  });
  const bottom = top + 4 * (height + gap);
  ctx.beginPath();
  ctx.roundRect(x, bottom, width, 12, 6);
  ctx.fillStyle = colors.cursor;
  ctx.fill();

  ctx.fillStyle = text;
  ctx.font = `600 26px ${SANS}`;
  ctx.fillText('Palet', x, PNG_HEIGHT - 84);
  ctx.fillStyle = muted;
  ctx.font = `400 20px ${SANS}`;
  ctx.fillText('Sobremesa Digital', x, PNG_HEIGHT - 56);

  // toBlob işi tarayıcının boş vaktine bırakır; yoğun anda 7 saniye sürebiliyor.
  const [, data = ''] = canvas.toDataURL('image/png').split(',');
  if (!data) throw new Error('png');
  return new Blob([Uint8Array.from(atob(data), (ch) => ch.charCodeAt(0))], { type: 'image/png' });
}
