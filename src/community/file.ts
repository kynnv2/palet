/**
 * Eklenti dosyası ↔ Entry. Dosya, başında kısa bir bilgi bölümü olan düz
 * metindir; böylece bir gönderiyi yazılımcı olmayan biri de okuyup onaylayabilir.
 *
 *   ---
 *   kind: skill
 *   title.tr: Başlık
 *   …
 *   ---
 *   Gövde
 */
import type { Entry } from './types';

const oneLine = (value: string): string => value.replace(/\s+/g, ' ').trim();

export function serializeEntry(entry: Entry): string {
  const lines: [string, string][] = [
    ['kind', entry.kind],
    ['title.tr', entry.title.tr], ['title.en', entry.title.en],
    ['about.tr', entry.about.tr], ['about.en', entry.about.en],
    ['author', entry.author], ['tags', entry.tags.join(', ')],
  ];
  if (entry.basedOn) lines.push(['based-on', entry.basedOn]);
  if (entry.kind === 'skill') lines.push(['when', entry.when]);
  else {
    lines.push(['file', entry.file]);
    for (const step of entry.steps.split('\n')) if (step.trim()) lines.push(['step', step]);
  }
  const body = entry.kind === 'skill' ? entry.body : entry.template;
  return `---\n${lines.map(([key, value]) => `${key}: ${oneLine(value)}`).join('\n')}\n---\n\n${body.trim()}\n`;
}

/** Yalnız ayrıştırır; kuralları check.ts uygular. Biçim bozuksa null. */
export function parseEntry(source: string, id: string): unknown {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source.replace(/\r\n/g, '\n'));
  if (!match) return null;
  const fields = new Map<string, string[]>();
  for (const line of match[1]!.split('\n')) {
    const at = line.indexOf(':');
    if (at < 1) return null;
    const key = line.slice(0, at).trim();
    fields.set(key, [...(fields.get(key) ?? []), line.slice(at + 1).trim()]);
  }
  const one = (key: string) => fields.get(key)?.[0];
  const body = match[2]!.trim();
  const kind = one('kind');
  const basedOn = one('based-on');
  return {
    id,
    kind,
    title: { tr: one('title.tr'), en: one('title.en') },
    about: { tr: one('about.tr'), en: one('about.en') },
    author: one('author'),
    tags: (one('tags') ?? '').split(',').map((tag) => tag.trim()).filter(Boolean),
    ...(basedOn && { basedOn }),
    ...(kind === 'skill'
      ? { when: one('when'), body }
      : { file: one('file'), template: `${body}\n`, steps: (fields.get('step') ?? []).join('\n') }),
  };
}
