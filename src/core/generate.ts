/** Üretici: ana renk + zemin tonundan 20 renklik uyumlu palet. */
import { clamp, hexToOklch, hueDelta, oklchToHex, wrapHue } from './color';
import { apca, wcag } from './contrast';
import { brightOf, fixAll, HUE_WINDOWS, HUES, type Hue } from './audit';
import { RANGES, type Colors, type Mode, type Recipe, type Slot } from './theme';

/**
 * Sarı doğası gereği açık, mavi koyudur; eşit açıklık verilirse sarı çamurlaşır.
 * Yeşil her iki kipte de kırmızıdan açıktır: renk körlüğünde ayrımı bu fark taşır
 * (yeşil o gözlerde zaten daha açık göründüğü için tersi, onu siyaha iterdi).
 */
const LIGHTNESS: Record<Mode, Record<Hue, number>> = {
  dark: { red: 0.69, green: 0.79, yellow: 0.83, blue: 0.73, magenta: 0.74, cyan: 0.79 },
  light: { red: 0.43, green: 0.54, yellow: 0.54, blue: 0.5, magenta: 0.5, cyan: 0.52 },
};

/** Açık zeminde protanopi/deuteranopi ayrımı için ölçülen en küçük açıklık farkı. */
const RED_BELOW_GREEN = 0.11;

/** Aynı canlılık değeri her açıda eşit "bağırmaz"; göz için dengelenir. */
const CHROMA: Record<Hue, number> = {
  red: 1.12, green: 0.98, yellow: 0.96, blue: 0.94, magenta: 1, cyan: 0.8,
};

/** Ana renk bu açı aralığına düşüyorsa o ANSI rengi ana rengin kendisi olur. */
function hostOf(accentHue: number, accentChroma: number): Hue | null {
  if (accentChroma < 0.04) return null;
  return (
    HUES.find((hue) => accentHue >= HUE_WINDOWS[hue].min && accentHue <= HUE_WINDOWS[hue].max) ??
    null
  );
}

/** Renk, ana renge doğru kayar ama adını koruyan aralıktan çıkamaz. */
function leanHue(hue: Hue, towards: number, amount: number): number {
  const { min, max, ideal } = HUE_WINDOWS[hue];
  const pull = clamp(hueDelta(ideal, towards) / 60, -1, 1) * 16 * amount;
  return clamp(ideal + pull, min + 2, max - 2);
}

export function generate(
  recipe: Recipe,
  locked: Partial<Colors> = {},
): Colors {
  const { mode } = recipe;
  const dark = mode === 'dark';
  const sign = dark ? 1 : -1;
  const accent = hexToOklch(recipe.accent);
  const range = RANGES[mode];
  const strength = recipe.contrast / 100;
  const chroma = 0.05 + (recipe.vivid / 100) * 0.14;
  const tint = (recipe.tint / 100) * range.tint;
  const bgL = range.l0 + (range.l1 - range.l0) * (recipe.depth / 100);
  const hue = recipe.tintHue;

  const background = oklchToHex({ l: bgL, c: tint, h: hue });
  const neutral = (l: number, c: number) => oklchToHex({ l, c, h: hue });
  const soft = Math.min(0.03, 0.006 + tint * 0.6);

  // Yazı: istenen orana ulaşan en yumuşak ton; saf beyaz/siyah göz yorar.
  const targetRatio = 9 + strength * 7;
  let fgL = dark ? 0.8 : 0.42;
  while (fgL > 0.08 && fgL < 0.985 && wcag(neutral(fgL, soft), background) < targetRatio) {
    fgL += sign * 0.005;
  }

  const colors: Partial<Colors> = {
    background,
    foreground: neutral(fgL, soft),
    cursor: recipe.accent,
    selection: oklchToHex({
      l: bgL + sign * 0.11,
      c: Math.min(0.06, tint + accent.c * 0.18),
      h: accent.c < 0.02 ? hue : wrapHue(hue + hueDelta(hue, accent.h) * 0.5),
    }),
    black: dark ? neutral(bgL + 0.045, tint * 1.2) : neutral(0.3, soft),
    brightBlack: neutral(dark ? 0.56 + strength * 0.1 : 0.6 - strength * 0.1, soft * 1.4),
    white: neutral(dark ? Math.min(fgL - 0.07, 0.88) : 0.48, soft),
    brightWhite: neutral(dark ? 0.978 : 0.4, soft * 0.5),
  };

  const host = hostOf(accent.h, accent.c);
  const lean = accent.c < 0.04 ? 0 : recipe.harmony / 100;
  const shift = dark ? (strength - 0.5) * 0.1 : strength * -0.05;
  const lightness: Record<Hue, number> = { ...LIGHTNESS[mode] };
  if (!dark) {
    // Açık zeminde yeşil, okunabildiği en açık tonda durur; kırmızı onun altına iner.
    const legible = (l: number) => {
      const hex = oklchToHex({ l: l + shift, c: chroma, h: HUE_WINDOWS.green.ideal });
      return wcag(hex, background) >= 4.7 && Math.abs(apca(hex, background)) >= 47;
    };
    while (lightness.green > 0.3 && !legible(lightness.green)) lightness.green -= 0.005;
    const green = host === 'green' ? accent.l - shift : lightness.green;
    lightness.red = Math.min(lightness.red, green - RED_BELOW_GREEN);
  }
  for (const name of HUES) {
    const isHost = name === host;
    const h = isHost ? accent.h : leanHue(name, accent.h, lean);
    // Açık temada kırmızı ana renk yalnız açısını verir; kendisi imleçte yaşar.
    const exact = isHost && (dark || name !== 'red');
    const l = exact ? accent.l : lightness[name] + shift;
    const c = isHost ? accent.c : chroma * CHROMA[name];
    colors[name] = exact ? recipe.accent : oklchToHex({ l, c, h });
    colors[brightOf(name)] = oklchToHex({ l: clamp(l + (dark ? 0.075 : -0.04), 0, 0.95), c: c * 0.92, h });
  }

  // Son söz denetimin: geçmeyen renkler en az değişiklikle düzeltilir.
  const locks = new Set(Object.keys(locked) as Slot[]);
  return fixAll({ ...(colors as Colors), ...locked }, locks);
}
