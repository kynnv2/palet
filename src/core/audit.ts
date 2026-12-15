/**
 * Denetim: bir temadaki her kullanım çiftini ölçer ve en küçük düzeltmeyi önerir.
 *
 * Üç tür kural var:
 *   contrast – yazı zeminde okunuyor mu? (WCAG oranı ve APCA birlikte)
 *   meaning  – kırmızı hâlâ kırmızı mı? (renk açısı ve canlılık)
 *   separate – iki renk birbirinden ayırt ediliyor mu? (renk körlüğü dahil)
 */
import { clamp, difference, hexToOklch, hueDelta, oklchToHex, wrapHue } from './color';
import { apca, wcag } from './contrast';
import { simulate, type Vision } from './cvd';
import { modeOf, type Colors, type Mode, type Slot } from './theme';

export const HUES = ['red', 'green', 'yellow', 'blue', 'magenta', 'cyan'] as const;
export type Hue = (typeof HUES)[number];

/** Rengin adını hak ettiği OKLCH açı aralığı ve en tipik noktası. */
export const HUE_WINDOWS: Record<Hue, { min: number; max: number; ideal: number }> = {
  red: { min: 8, max: 42, ideal: 25 },
  yellow: { min: 70, max: 108, ideal: 86 },
  green: { min: 122, max: 165, ideal: 146 },
  cyan: { min: 175, max: 222, ideal: 194 },
  blue: { min: 230, max: 276, ideal: 254 },
  magenta: { min: 290, max: 350, ideal: 318 },
};

const BRIGHT: Record<Hue, Slot> = {
  red: 'brightRed',
  green: 'brightGreen',
  yellow: 'brightYellow',
  blue: 'brightBlue',
  magenta: 'brightMagenta',
  cyan: 'brightCyan',
};

const HUE_OF = new Map<Slot, Hue>(
  HUES.flatMap((hue) => [[hue, hue] as const, [BRIGHT[hue], hue] as const]),
);

export const hueOf = (slot: Slot): Hue | undefined => HUE_OF.get(slot);
export const brightOf = (hue: Hue): Slot => BRIGHT[hue];

const MIN_CHROMA = 0.035;
/** Kırmızı/yeşil ayrımı: silinen ve eklenen satırlar karışmasın. */
export const MIN_SEPARATION = 0.08;
export const MIN_SELECTION = 0.06;

interface BaseCheck {
  id: string;
  /** Düzeltme gerekirse değiştirilecek renk. */
  adjust: Slot;
  pass: boolean;
}

export interface ContrastCheck extends BaseCheck {
  kind: 'contrast';
  text: Slot;
  on: Slot;
  wcag: number;
  apca: number;
  minWcag: number;
  minApca: number;
}

export interface MeaningCheck extends BaseCheck {
  kind: 'meaning';
  hue: Hue;
}

export interface SeparationCheck extends BaseCheck {
  kind: 'separate';
  a: Slot;
  b: Slot;
  vision: Vision;
  value: number;
  min: number;
}

export type Check = ContrastCheck | MeaningCheck | SeparationCheck;

interface ContrastRule {
  text: Slot;
  on: Slot;
  minWcag: number;
  minApca: number;
  adjust: Slot;
}

const rule = (
  text: Slot,
  on: Slot,
  minWcag: number,
  minApca: number,
  adjust: Slot = text,
): ContrastRule => ({ text, on, minWcag, minApca, adjust });

const COLOR_SLOTS: readonly Slot[] = [...HUES, ...HUES.map(brightOf)];

const SHARED_RULES: readonly ContrastRule[] = [
  rule('foreground', 'background', 4.5, 75),
  ...COLOR_SLOTS.map((slot) => rule(slot, 'background', 4.5, 45)),
  rule('white', 'background', 4.5, 45),
  rule('brightWhite', 'background', 4.5, 45),
  rule('brightBlack', 'background', 3, 30),
  rule('cursor', 'background', 3, 30),
  rule('foreground', 'selection', 4.5, 60, 'selection'),
  ...COLOR_SLOTS.map((slot) => rule(slot, 'selection', 3, 30, 'selection')),
];

/** Koyu temada ANSI siyahı zemin, açık temada yazı olarak kullanılır. */
const RULES: Record<Mode, readonly ContrastRule[]> = {
  dark: [...SHARED_RULES, rule('foreground', 'black', 4.5, 60, 'black')],
  light: [...SHARED_RULES, rule('black', 'background', 4.5, 45)],
};

function meaningHolds(hex: string, hue: Hue): boolean {
  const { c, h } = hexToOklch(hex);
  const { min, max } = HUE_WINDOWS[hue];
  // 1.5° pay: hex'e yuvarlama, sınırdaki rengi dışarı itmesin.
  return c >= MIN_CHROMA - 0.004 && h >= min - 1.5 && h <= max + 1.5;
}

const SEPARATIONS: readonly { a: Slot; b: Slot; vision: Vision }[] = (
  [
    ['red', 'green'],
    ['brightRed', 'brightGreen'],
  ] as const
).flatMap(([a, b]) =>
  (['protanopia', 'deuteranopia'] as const).map((vision) => ({ a, b, vision })),
);

/** only verilirse yalnız o rengi ilgilendiren kurallar ölçülür (çözücü için hızlı yol). */
function measure(colors: Colors, only?: Slot): Check[] {
  const checks: Check[] = [];
  for (const r of RULES[modeOf(colors)]) {
    if (only && r.adjust !== only) continue;
    const ratio = wcag(colors[r.text], colors[r.on]);
    const lc = apca(colors[r.text], colors[r.on]);
    checks.push({
      ...r,
      kind: 'contrast',
      id: `contrast:${r.text}:${r.on}`,
      wcag: ratio,
      apca: lc,
      pass: ratio >= r.minWcag && Math.abs(lc) >= r.minApca,
    });
  }
  for (const [slot, hue] of HUE_OF) {
    if (only && slot !== only) continue;
    checks.push({
      kind: 'meaning',
      id: `meaning:${slot}`,
      adjust: slot,
      hue,
      pass: meaningHolds(colors[slot], hue),
    });
  }
  for (const { a, b, vision } of SEPARATIONS) {
    if (only && only !== a && only !== b) continue;
    const value = difference(simulate(colors[a], vision), simulate(colors[b], vision));
    checks.push({
      kind: 'separate',
      id: `separate:${a}:${b}:${vision}`,
      adjust: b,
      a,
      b,
      vision,
      value,
      min: MIN_SEPARATION,
      pass: value >= MIN_SEPARATION,
    });
  }
  if (!only || only === 'selection') {
    const value = difference(colors.background, colors.selection);
    checks.push({
      kind: 'separate',
      id: 'separate:background:selection',
      adjust: 'selection',
      a: 'background',
      b: 'selection',
      vision: 'normal',
      value,
      min: MIN_SELECTION,
      pass: value >= MIN_SELECTION,
    });
  }
  return checks;
}

export const audit = (colors: Colors): Check[] => measure(colors);

export const failures = (colors: Colors): Check[] => audit(colors).filter((check) => !check.pass);

/**
 * relaxed: kırmızı için yeşille ayrım kuralını atlar. Ayrımı yeşilin açıklığı
 * sağlamalı; kırmızıdan beklenirse kırmızı pembeye döner.
 */
const settled = (colors: Colors, slot: Slot, relaxed = false): boolean =>
  measure(colors, slot).every(
    (check) => check.pass || (relaxed && check.kind === 'separate' && check.a === slot),
  );

/**
 * Tek bir rengi, tüm kurallarını sağlayacak şekilde EN AZ değiştirerek çözer.
 * Önce anlam (açı/canlılık) geri getirilir, sonra yalnız açıklık kaydırılır.
 * Çözüm yoksa null döner (ör. zemin orta gri ise hiçbir yazı okunmaz).
 */
export function solveSlot(colors: Colors, slot: Slot, relaxed = false): string | null {
  if (settled(colors, slot, relaxed)) return colors[slot];
  const base = hexToOklch(colors[slot]);
  const hue = hueOf(slot);
  if (hue && !meaningHolds(colors[slot], hue)) {
    const { min, max, ideal } = HUE_WINDOWS[hue];
    if (base.c < 0.01) {
      base.h = ideal;
    } else if (base.h < min || base.h > max) {
      const toMin = Math.abs(hueDelta(base.h, min));
      const toMax = Math.abs(hueDelta(base.h, max));
      base.h = toMin < toMax ? min : max;
    }
    base.c = Math.max(base.c, MIN_CHROMA * 2);
  }
  const step = 0.004;
  for (let i = 0; i <= 1 / step; i++) {
    for (const sign of i === 0 ? [1] : [1, -1]) {
      const l = base.l + sign * i * step;
      if (l < 0 || l > 1) continue;
      const hex = oklchToHex({ l, c: base.c, h: wrapHue(base.h) });
      if (settled({ ...colors, [slot]: hex }, slot, relaxed)) return hex;
    }
  }
  return null;
}

export type Patch = Partial<Colors>;

/** Sıra önemli: yazı ve renkler önce, onlara bağlı olan seçim zemini sonra. */
const SOLVE_ORDER: readonly Slot[] = [
  'foreground', 'black', 'white', 'brightBlack', 'brightWhite', 'cursor',
  ...COLOR_SLOTS, 'selection',
];

/** bail: çözülemeyen ilk renkte vazgeçer (zemin denenirken gereksiz aramayı önler). */
function solveAll(
  colors: Colors,
  locks: ReadonlySet<Slot>,
  bail = false,
): { colors: Colors; solved: boolean } {
  const next = { ...colors };
  let solved = true;
  for (const slot of SOLVE_ORDER) {
    if (settled(next, slot, true)) continue;
    let hex = locks.has(slot) ? null : solveSlot(next, slot, true);
    // Yeşil çözülemiyorsa (kilitliyse) ayrımı kırmızıdan sağlamayı dene.
    const partner = slot === 'green' ? 'red' : slot === 'brightGreen' ? 'brightRed' : null;
    if (hex === null && partner && !locks.has(partner)) {
      const other = solveSlot(next, partner);
      if (other) {
        next[partner] = other;
        if (settled(next, slot)) hex = next[slot];
      }
    }
    if (hex !== null) {
      next[slot] = hex;
      continue;
    }
    solved = false;
    if (bail) break;
  }
  return { colors: next, solved };
}

/**
 * Bütün sorunları giderir. Renklerle çözülemiyorsa zemini de
 * (koyu temada koyuya, açık temada açığa doğru) adım adım kaydırır.
 */
export function fixAll(colors: Colors, locks: ReadonlySet<Slot> = new Set()): Colors {
  const first = solveAll(colors, locks);
  if (first.solved || locks.has('background')) return first.colors;
  const bg = hexToOklch(colors.background);
  const direction = modeOf(colors) === 'dark' ? -1 : 1;
  let best = first.colors;
  let bestCount = failures(best).length;
  for (let i = 1; i <= 50; i++) {
    const l = clamp(bg.l + direction * i * 0.01);
    const attempt = solveAll({ ...colors, background: oklchToHex({ ...bg, l }) }, locks, locks.size === 0);
    if (attempt.solved) return attempt.colors;
    const count = failures(attempt.colors).length;
    if (count < bestCount) {
      best = attempt.colors;
      bestCount = count;
    }
    if (l === 0 || l === 1) break;
  }
  return best;
}

/** Tek bir sorun için öneri; tek renkle çözülemiyorsa null. */
export function suggestFix(
  colors: Colors,
  check: Check,
  locks: ReadonlySet<Slot> = new Set(),
): Patch | null {
  const candidates: Slot[] = [check.adjust];
  if (check.kind === 'contrast') candidates.push(check.text);
  if (check.kind === 'separate' && check.a !== 'background') candidates.push(check.a);
  for (const slot of candidates) {
    if (locks.has(slot)) continue;
    const hex = solveSlot(colors, slot, check.kind !== 'separate');
    if (!hex || hex === colors[slot]) continue;
    const next = { ...colors, [slot]: hex };
    if (audit(next).find((c) => c.id === check.id)?.pass) return { [slot]: hex };
  }
  return null;
}
