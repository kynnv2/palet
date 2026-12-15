import type { Lang } from '../core/random';
import { blank, filled, ink, line, type Line } from './scene';

/** Bir yapay zekâ kodlama ajanı oturumu: istem, araç çağrıları, hata, fark, başarı. */
export function agentScene(lang: Lang): Line[] {
  const t = (tr: string, en: string) => (lang === 'tr' ? tr : en);
  const dot = (color: 'green' | 'red' | 'foreground') => ink('● ', color);
  const tool = (name: string, arg: string, status: 'green' | 'red' = 'green') =>
    line(dot(status), ink(name, 'foreground', { bold: true }), ink(`(${arg})`, 'white'));
  const result = (...parts: Parameters<typeof line>) => line(ink('  └ ', 'brightBlack'), ...parts);
  const file = t('src/sepet.ts', 'src/cart.ts');

  return [
    line(ink('◆ ', 'accent'), ink(t('ajan', 'agent'), 'accent', { bold: true }), ink(t('  ~/projeler/kahve-dukkani', '  ~/projects/coffee-shop'), 'brightBlack')),
    blank,
    filled('raised', ink('❯ ', 'accent'), t('İndirimli sepette toplam yanlış çıkıyor, düzeltir misin?', 'The cart total is wrong when a discount applies. Can you fix it?')),
    blank,
    line(dot('foreground'), t('Önce hesabı okuyup testleri çalıştırıyorum.', 'I’ll read the calculation and run the tests first.')),
    blank,
    tool(t('Oku', 'Read'), file),
    result(ink(t('48 satır okundu', 'Read 48 lines'), 'white')),
    tool(t('Çalıştır', 'Run'), 'npm test', 'red'),
    result(ink('✗ ', 'red'), ink(t('sepet › indirimli toplam', 'cart › discounted total'), 'red')),
    line('    ', ink(t('beklenen ', 'expected '), 'brightBlack'), ink('110', 'green'), ink(t('  gelen ', '  received '), 'brightBlack'), ink('108', 'red')),
    blank,
    line(dot('foreground'), t('İndirim kargoya da uygulanıyor. Yalnız ürünlere uygulayacağım.', 'The discount also hits shipping. I’ll apply it to items only.')),
    blank,
    tool(t('Düzenle', 'Edit'), file),
    result(ink(t('2 satır eklendi, 1 satır silindi', 'Added 2 lines, removed 1 line'), 'white')),
    line(ink('    12   ', 'brightBlack'), ink('const', 'magenta'), t(' ara = ', ' subtotal = '), ink(t('topla', 'sum'), 'blue'), t('(urunler);', '(items);')),
    filled('removedBg', ink('    13 - ', 'red'), ink('return', 'magenta'), t(' (ara + kargo) * (', ' (subtotal + shipping) * ('), ink('1', 'yellow'), t(' - oran);', ' - rate);')),
    filled('addedBg', ink('    13 + ', 'green'), ink('const', 'magenta'), t(' indirim = ara * oran;', ' discount = subtotal * rate;')),
    filled('addedBg', ink('    14 + ', 'green'), ink('return', 'magenta'), t(' ara - indirim + kargo;', ' subtotal - discount + shipping;')),
    blank,
    tool(t('Çalıştır', 'Run'), 'npm test'),
    result(ink('✓ ', 'green'), ink(t('24 test geçti', '24 tests passed'), 'green'), ink(t('  1,8 sn', '  1.8 s'), 'brightBlack')),
    blank,
    line(dot('foreground'), t('Düzeldi. İndirim artık ', 'Fixed. The discount now applies '), ink(t('kargodan önce', 'before shipping'), 'foreground', { bold: true }), t(' uygulanıyor:', ':')),
    line('    ', ink(t('toplam', 'total'), 'blue'), '({ ', ink(t('ara', 'subtotal'), 'brightBlue'), ': ', ink('100', 'yellow'), ', ', ink(t('oran', 'rate'), 'brightBlue'), ': ', ink('0.1', 'yellow'), ', ', ink(t('kargo', 'shipping'), 'brightBlue'), ': ', ink('20', 'yellow'), ' })'),
    line('    ', ink('// → 110', 'brightBlack', { italic: true })),
    blank,
    { ...line(ink('❯ ', 'accent'), ink('▌', 'cursor')), prompt: true },
    line(ink(t('  düzenlemeler: onaylı', '  edits: approved'), 'yellow'), ink(t('  ·  bağlam %34', '  ·  context 34%'), 'brightBlack')),
  ];
}
