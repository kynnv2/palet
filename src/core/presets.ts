import { generate } from './generate';
import { recipeFrom, SLOTS, type Colors, type Recipe } from './theme';

export interface Preset {
  id: string;
  name: string;
  about: { tr: string; en: string };
  colors: Colors;
  recipe: Recipe;
}

/** Renkler SLOTS sırasıyla: zemin, yazı, imleç, seçim, sonra 16 ANSI. */
function handmade(id: string, name: string, about: Preset['about'], hexes: string): Preset {
  const list = hexes.trim().split(/\s+/);
  const colors = Object.fromEntries(SLOTS.map((slot, i) => [slot, list[i]!])) as Colors;
  return { id, name, about, colors, recipe: recipeFrom(colors) };
}

function generated(id: string, name: string, about: Preset['about'], recipe: Recipe): Preset {
  return { id, name, about, colors: generate(recipe), recipe };
}

export const PRESETS: readonly Preset[] = [
  handmade(
    'granit',
    'Granit',
    { tr: 'Koyu granit, kırık beyaz, altın', en: 'Dark granite, off-white, gold' },
    `#16181B #E7E5E0 #C9A24A #2E3238
     #1F2226 #E87373 #91C994 #C9A24A #7EA8D8 #B79AD8 #76C1C1 #C9C7C2
     #737981 #F08A8A #A8D9AA #E2BE6A #9DC0E8 #CDB6E8 #96D6D6 #FAF9F6`,
  ),
  handmade(
    'gece-kahvesi',
    'Gece Kahvesi',
    { tr: 'Espresso, krem, bakır', en: 'Espresso, cream, copper' },
    `#17120E #EDE3D4 #E0A458 #3A2C21
     #241C16 #E07965 #A3C180 #E8C27E #86A9CF #C095C9 #7DBFB2 #D8CCBA
     #867564 #EE8E78 #B6D393 #F5D69A #A2C1E2 #D4AEDB #99D4C8 #FAF4EA`,
  ),
  handmade(
    'van-golu',
    'Van Gölü',
    { tr: 'Derin göl, buz beyazı, turkuaz', en: 'Deep lake, ice white, turquoise' },
    `#0C1820 #DCE8EF #4FD1C5 #1C3442
     #132430 #EF7A7A #7FD69B #F2CF7A #6FB3F2 #B49CF0 #4FD1C5 #C3D3DD
     #617C8C #FF9A9A #A1EDB8 #FFE29E #93C9FA #CBB8FA #7EE6DC #F4FAFD`,
  ),
  generated(
    'erguvan',
    'Erguvan',
    { tr: 'Boğaz’da bahar akşamı', en: 'Judas trees at dusk' },
    {
      accent: '#E58BC0', mode: 'dark', tintHue: 318, tint: 52, depth: 34,
      vivid: 55, harmony: 70, contrast: 50,
    },
  ),
  generated(
    'pamukkale',
    'Pamukkale',
    { tr: 'Traverten beyazı, termal mavi', en: 'Travertine white, thermal blue' },
    {
      accent: '#0E7C9B', mode: 'light', tintHue: 215, tint: 22, depth: 22,
      vivid: 55, harmony: 50, contrast: 55,
    },
  ),
  generated(
    'kehribar',
    'Kehribar',
    { tr: 'Sıcak kâğıt, yanık turuncu', en: 'Warm paper, burnt orange' },
    {
      accent: '#B5541C', mode: 'light', tintHue: 75, tint: 62, depth: 48,
      vivid: 60, harmony: 60, contrast: 60,
    },
  ),
];
