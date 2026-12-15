import type { Lang } from '../core/random';
import { ANSI, type Slot } from '../core/theme';
import { blank, ink, line, type Line } from './scene';

/** Sade kabuk: ls, git status, git log ve 16 rengin tamamı. */
export function shellScene(lang: Lang): Line[] {
  const t = (tr: string, en: string) => (lang === 'tr' ? tr : en);
  const prompt = (command: string, failed = false) =>
    line(
      ink(t('~/kahve-dukkani', '~/coffee-shop'), 'blue', { bold: true }),
      ink(' main', 'magenta'),
      ink(' ❯ ', failed ? 'red' : 'green'),
      command,
    );
  const row = (mode: string, size: string, name: string, color: Slot, bold = false) =>
    line(ink(`${mode}  `, 'brightBlack'), ink(size.padStart(5), 'white'), '  ', ink(name, color, { bold }));
  const blocks = (slots: readonly Slot[]) =>
    line(...slots.flatMap((slot) => [{ text: '     ', bg: slot }, ' ']));

  return [
    prompt('ls -lh'),
    row('drwxr-xr-x', '-', 'src', 'blue', true),
    row('drwxr-xr-x', '-', t('testler', 'tests'), 'blue', true),
    row('-rwxr-xr-x', '1.2K', t('yayinla.sh', 'release.sh'), 'green', true),
    row('-rw-r--r--', '84K', 'logo.png', 'magenta'),
    row('-rw-r--r--', '2.1M', t('yedek.tar.gz', 'backup.tar.gz'), 'red'),
    line(ink('lrwxrwxrwx  ', 'brightBlack'), ink('    9', 'white'), '  ', ink('docs', 'cyan'), ink(' -> ', 'brightBlack'), ink('../docs', 'blue', { bold: true })),
    row('-rw-r--r--', '3.4K', 'README.md', 'foreground'),
    blank,
    prompt('git status'),
    line('On branch main'),
    line('Changes to be committed:'),
    line(ink(t('        modified:   src/sepet.ts', '        modified:   src/cart.ts'), 'green')),
    line('Changes not staged for commit:'),
    line(ink('        modified:   README.md', 'red')),
    line('Untracked files:'),
    line(ink(t('        testler/sepet.test.ts', '        tests/cart.test.ts'), 'red')),
    blank,
    prompt('git log --oneline -3'),
    line(ink('a41f9c2 ', 'yellow'), ink('(', 'yellow'), ink('HEAD -> ', 'brightCyan', { bold: true }), ink('main', 'brightGreen', { bold: true }), ink(') ', 'yellow'), t('İndirim hesabını düzelt', 'Fix discount calculation')),
    line(ink('7be20d1 ', 'yellow'), ink('(', 'yellow'), ink('origin/main', 'brightRed', { bold: true }), ink(') ', 'yellow'), t('Kargo seçeneklerini ekle', 'Add shipping options')),
    line(ink('c93a5e8 ', 'yellow'), ink('(', 'yellow'), ink('tag: v1.0', 'brightYellow', { bold: true }), ink(') ', 'yellow'), t('İlk sürüm', 'First release')),
    blank,
    prompt(t('palet --renkler', 'palet --colors')),
    blocks(ANSI.slice(0, 8)),
    blocks(ANSI.slice(8)),
    blank,
    line(ink(t('~/kahve-dukkani', '~/coffee-shop'), 'blue', { bold: true }), ink(' main', 'magenta'), ink(' ❯ ', 'green'), ink('▌', 'cursor')),
  ];
}
