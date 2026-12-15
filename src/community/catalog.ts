import { check, errorsOf } from './check';
import { parseEntry } from './file';
import type { Entry } from './types';

/** community/ klasöründeki her dosya derleme sırasında kataloğa girer. */
const sources = import.meta.glob<string>('../../community/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export const idOf = (path: string): string => path.split('/').pop()!.replace(/\.md$/, '');

/** Kurallara uymayan dosya siteye çıkmaz; test de ayrıca hata verir. */
export const CATALOG: readonly Entry[] = Object.entries(sources)
  .flatMap(([path, source]) => {
    const { entry, findings } = check(parseEntry(source, idOf(path)));
    return entry && errorsOf(findings).length === 0 ? [entry] : [];
  })
  .sort((a, b) => a.kind.localeCompare(b.kind) || a.title.tr.localeCompare(b.title.tr, 'tr'));
