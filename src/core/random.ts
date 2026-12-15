/** "Rastgele ama güzel": zar değil, denenmiş uyum kalıpları arasından seçim. */
import { oklchToHex, wrapHue } from './color';
import type { Mode, Recipe } from './theme';

export type Rng = () => number;
export type Lang = 'tr' | 'en';

/** Renk açısına göre adlar; her dilim 30°. */
const NAMES: Record<Lang, readonly (readonly string[])[]> = {
  tr: [
    ['Gül Kurusu', 'Pembe Granit', 'Hatmi'],
    ['Nar', 'Kiremit', 'Gelincik'],
    ['Bakır Cezve', 'Kayısı', 'Kapadokya'],
    ['Ayva', 'Hasat', 'Safran'],
    ['Zeytinlik', 'Limon Bahçesi', 'Fıstık'],
    ['Uludağ', 'Çam Gölgesi', 'Asma Yaprağı'],
    ['Çay Bahçesi', 'Nane', 'Yayla'],
    ['Turkuaz Çini', 'Ölüdeniz', 'Su Yeşili'],
    ['İznik', 'Boğaz', 'Buzul'],
    ['Çivit', 'Gece Vapuru', 'Poyraz'],
    ['Lavanta', 'Mor Salkım', 'Akşamüstü'],
    ['Erguvan', 'Mürdüm', 'Böğürtlen'],
  ],
  en: [
    ['Dried Rose', 'Pink Granite', 'Hollyhock'],
    ['Pomegranate', 'Brick', 'Poppy'],
    ['Copper Pot', 'Apricot', 'Cappadocia'],
    ['Quince', 'Harvest', 'Saffron'],
    ['Olive Grove', 'Lemon Yard', 'Pistachio'],
    ['Uludag', 'Pine Shade', 'Vine Leaf'],
    ['Tea Garden', 'Mint', 'Highland'],
    ['Turquoise Tile', 'Blue Lagoon', 'Water Green'],
    ['Iznik', 'Bosphorus', 'Glacier'],
    ['Indigo', 'Night Ferry', 'North Wind'],
    ['Lavender', 'Wisteria', 'Late Afternoon'],
    ['Judas Tree', 'Damson', 'Blackberry'],
  ],
};

/** Ana renk ile zemin arasındaki açı: aynı aile, komşu, karşıt. */
const HARMONIES = [0, 0, 25, -25, 150, 180, 210] as const;

export function randomRecipe(
  rng: Rng = Math.random,
  lang: Lang = 'tr',
  mode?: Mode,
): { name: string; recipe: Recipe } {
  const pick = <T>(list: readonly T[]): T => list[Math.floor(rng() * list.length)]!;
  const between = (min: number, max: number) => min + rng() * (max - min);
  const int = (min: number, max: number) => Math.round(between(min, max));

  const chosen: Mode = mode ?? (rng() < 0.78 ? 'dark' : 'light');
  const hue = between(0, 360);
  const accent = oklchToHex({
    l: chosen === 'dark' ? between(0.72, 0.84) : between(0.48, 0.58),
    c: between(0.09, 0.16),
    h: hue,
  });
  return {
    name: pick(NAMES[lang][Math.floor(hue / 30) % 12]!),
    recipe: {
      accent,
      mode: chosen,
      tintHue: Math.round(wrapHue(hue + pick(HARMONIES))) % 360,
      tint: int(12, 75),
      depth: int(15, 65),
      vivid: int(25, 75),
      harmony: int(30, 90),
      contrast: int(35, 75),
    },
  };
}
