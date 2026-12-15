import type { Lang } from '../core/random';
import { filled, ink, line, type Line, type Span } from './scene';

/** Kod editörü: VS Code dışa aktarımıyla aynı renk eşlemesini kullanır. */
export function editorScene(lang: Lang): Line[] {
  const t = (tr: string, en: string) => (lang === 'tr' ? tr : en);
  const kw = (text: string) => ink(text, 'magenta');
  const fn = (text: string) => ink(text, 'blue');
  const type = (text: string) => ink(text, 'cyan');
  const str = (text: string) => ink(text, 'green');
  const num = (text: string) => ink(text, 'yellow');
  const prop = (text: string) => ink(text, 'brightBlue');
  const param = (text: string) => ink(text, 'brightYellow');
  const note = (text: string) => ink(text, 'brightBlack', { italic: true });
  const picked = (text: string): Span => ({ text, bg: 'selection' });

  const cart = t('Sepet', 'Cart');
  const items = t('urunler', 'items');
  const rate = t('oran', 'rate');
  const shipping = t('kargo', 'shipping');
  const sub = t('ara', 'subtotal');

  const code: Line[] = [
    line(kw('import'), ' { ', type(t('Urun', 'Item')), ' } ', kw('from'), ' ', str(t("'./urun'", "'./item'")), ';'),
    line(),
    line(note(t('/** İndirim yalnız ürünlere uygulanır, kargoya değil. */', '/** The discount applies to items, never to shipping. */'))),
    line(kw('export interface'), ' ', type(cart), ' {'),
    line('  ', prop(items), ': ', type(t('Urun', 'Item')), '[];'),
    line('  ', prop(rate), ': ', type('number'), ';'),
    line('  ', prop(shipping), ': ', type('number'), ';'),
    line('}'),
    line(),
    line(kw('export function'), ' ', fn(t('toplam', 'total')), '(', param(t('sepet', 'cart')), ': ', type(cart), '): ', type('number'), ' {'),
    line('  ', kw('const'), ` { ${items}, ${rate}, ${shipping} } = `, param(t('sepet', 'cart')), ';'),
    line('  ', kw('if'), ` (${items}.`, prop('length'), ' === ', num('0'), ') ', kw('return'), ' ', num('0'), ';'),
    line(),
    line('  ', kw('const'), ' ', picked(sub), ` = ${items}.`, fn('reduce'), '((', param('n'), ', ', param('u'), ') => n + u.', prop(t('fiyat', 'price')), ', ', num('0'), ');'),
    line('  ', kw('const'), t(' indirim = ', ' discount = '), picked(sub), ` * ${rate};`),
    filled('lineHighlight', '  ', kw('return'), ' ', picked(sub), t(' - indirim + ', ' - discount + '), shipping, ';', ink('▌', 'cursor')),
    line('}'),
    line(),
    line(kw('const'), t(' etiket = ', ' label = '), str('`'), ink('${', 'brightCyan'), fn(t('toplam', 'total')), t('(sepet)', '(cart)'), ink('}', 'brightCyan'), str(' TL`'), ';'),
  ];

  return code.map((entry, i) => ({
    ...entry,
    spans: [
      ink(`${String(i + 1).padStart(3)}  `, entry.bg ? 'foreground' : 'brightBlack'),
      ...entry.spans,
    ],
  }));
}
