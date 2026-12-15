import { hexToOklch, wrapHue } from './color';
import { luminance } from './contrast';

/** 16 ANSI rengi, standart sırayla (0–15). */
export const ANSI = [
  'black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white',
  'brightBlack', 'brightRed', 'brightGreen', 'brightYellow',
  'brightBlue', 'brightMagenta', 'brightCyan', 'brightWhite',
] as const;

export const SURFACE = ['background', 'foreground', 'cursor', 'selection'] as const;

/** Bağlantı biçimi bu sıraya dayanır: sırayı değiştirme, yalnız sona ekle. */
export const SLOTS = [...SURFACE, ...ANSI] as const;

export type AnsiSlot = (typeof ANSI)[number];
export type Slot = (typeof SLOTS)[number];
export type Colors = Record<Slot, string>;
export type Mode = 'dark' | 'light';

/** Üreticinin girdileri. Sayılar tam sayıdır; böylece bağlantıda kayıpsız saklanır. */
export interface Recipe {
  accent: string;
  mode: Mode;
  /** Zeminin renk açısı, 0–359. */
  tintHue: number;
  /** Zemindeki renk miktarı, 0–100. */
  tint: number;
  /** 0: en koyu (açık temada en parlak) zemin · 100: en yumuşak zemin. */
  depth: number;
  /** Renklerin canlılığı, 0–100. */
  vivid: number;
  /** ANSI renklerinin ana renge yakınlaşması, 0–100. */
  harmony: number;
  /** Yazı/zemin kontrastı, 0–100. */
  contrast: number;
}

export interface Theme {
  name: string;
  colors: Colors;
}

export const mapColors = (colors: Colors, fn: (hex: string, slot: Slot) => string): Colors =>
  Object.fromEntries(SLOTS.map((slot) => [slot, fn(colors[slot], slot)])) as Colors;

/** Siyah ve beyaz yazının eşit okunduğu parlaklık eşiği ≈ 0.18. */
export const modeOf = (colors: Colors): Mode =>
  luminance(colors.background) < 0.18 ? 'dark' : 'light';

export const MAX_NAME = 40;

/** Adı tek satıra indirir: denetim/yön karakterleri atılır, boşluklar toplanır. */
export function cleanName(name: string): string {
  const flat = name
    .replace(/[\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return [...flat].slice(0, MAX_NAME).join('').trim();
}

const TURKISH: Record<string, string> = { ı: 'i', ğ: 'g', ü: 'u', ş: 's', ö: 'o', ç: 'c' };

/** Dosya adı için güvenli kısaltma: "Van Gölü" → "van-golu". */
export function slugify(name: string): string {
  const slug = name
    .replace(/İ/g, 'i')
    .toLowerCase()
    .replace(/[ığüşöç]/g, (ch) => TURKISH[ch]!)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'palet';
}

const percent = (value: number, min: number, max: number): number =>
  Math.round(Math.min(1, Math.max(0, (value - min) / (max - min))) * 100);

/** Zemin açıklığı ve renk miktarı sınırları; üretici ile recipeFrom ortak kullanır. */
export const RANGES = {
  dark: { l0: 0.12, l1: 0.3, tint: 0.05 },
  light: { l0: 0.995, l1: 0.91, tint: 0.035 },
} as const;

/** Hazır bir temadan, ona en yakın üretici ayarlarını çıkarır. */
export function recipeFrom(colors: Colors): Recipe {
  const mode = modeOf(colors);
  const bg = hexToOklch(colors.background);
  const range = RANGES[mode];
  const hues = ['red', 'green', 'yellow', 'blue', 'magenta', 'cyan'] as const;
  const chroma = hues.reduce((sum, slot) => sum + hexToOklch(colors[slot]).c, 0) / hues.length;
  return {
    accent: colors.cursor,
    mode,
    tintHue: Math.round(wrapHue(bg.c < 0.002 ? hexToOklch(colors.cursor).h : bg.h)) % 360,
    tint: percent(bg.c, 0, range.tint),
    depth: percent(bg.l, range.l0, range.l1),
    vivid: percent(chroma, 0.05, 0.19),
    harmony: 40,
    contrast: 50,
  };
}
