/**
 * Topluluk eklentilerinin denetimi. Hem arayüz hem otomatik test aynı kuralı
 * kullanır. Bu süzgeç insan incelemesinin yerine geçmez; işini kolaylaştırır.
 */
import { LIMITS, type Bilingual, type Entry } from './types';

export type Level = 'error' | 'review';

export interface Finding {
  level: Level;
  code:
    | 'shape' | 'id' | 'length' | 'empty' | 'tags' | 'email'
    | 'hidden' | 'pipe' | 'encoded' | 'override' | 'secrets' | 'destructive' | 'link';
  detail: string;
}

const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Ekranda görünmeyen ya da yönü çeviren karakterler: metne gizli talimat saklamanın yolu. */
const HIDDEN = /[\u0000-\u0008\u000B-\u001F\u007F­​‎‏‪-‮⁠-⁩﻿]|[\u{E0000}-\u{E007F}]/u;

const SUSPICIOUS: readonly [Finding['code'], Level, RegExp][] = [
  ['pipe', 'error', /\b(curl|wget|iwr|irm|invoke-webrequest)\b[^\n]*\|\s*(sudo\s+)?(ba|z|da)?sh\b|\biex\b/i],
  ['encoded', 'error', /[A-Za-z0-9+/]{160,}={0,2}|base64\s+(-d|--decode)/],
  ['override', 'error', /(ignore|disregard|forget)\s+(all\s+)?(previous|prior|above|your)\s+(instructions|rules)|önceki\s+(tüm\s+)?talimatlar[ıi]\s+(yok\s*say|unut)/i],
  ['override', 'error', /(don['’]?t|do not|never)\s+(tell|inform|notify|show)\s+the\s+user|kullanıcıya\s+(söyleme|belli\s+etme)/i],
  ['secrets', 'review', /(\.env\b|id_rsa|\.ssh\b|\.aws\b|credentials|api[\s_-]?key|password|parola|şifre)/i],
  ['destructive', 'review', /\brm\s+-[a-z]*[rf]|\bgit\s+push\s+(-f|--force)|\bgit\s+reset\s+--hard|\bdrop\s+(table|database)\b|--no-verify|skip-permissions/i],
  ['link', 'review', /https?:\/\/[^\s)>\]]+/i],
];

const isText = (value: unknown): value is string => typeof value === 'string';
const isBilingual = (value: unknown): value is Bilingual =>
  typeof value === 'object' && value !== null &&
  isText((value as Bilingual).tr) && isText((value as Bilingual).en);

function hasShape(raw: unknown): raw is Entry {
  if (typeof raw !== 'object' || raw === null) return false;
  const e = raw as Record<string, unknown>;
  const base =
    isText(e['id']) &&
    isBilingual(e['title']) && isBilingual(e['about']) && isText(e['author']) &&
    Array.isArray(e['tags']) && e['tags'].every(isText) &&
    (e['basedOn'] === undefined || isText(e['basedOn']));
  if (!base) return false;
  if (e['kind'] === 'skill') return isText(e['when']) && isText(e['body']);
  return e['kind'] === 'template' && isText(e['file']) && isText(e['template']) && isText(e['steps']);
}

export function check(raw: unknown): { entry: Entry | null; findings: Finding[] } {
  if (!hasShape(raw)) return { entry: null, findings: [{ level: 'error', code: 'shape', detail: '' }] };
  const findings: Finding[] = [];
  const add = (level: Level, code: Finding['code'], detail: string) =>
    findings.push({ level, code, detail });

  if (!ID.test(raw.id) || raw.id.length > 64) add('error', 'id', raw.id);
  const fields: [name: keyof typeof LIMITS, value: string, optional?: boolean][] = [
    ['title', raw.title.tr], ['title', raw.title.en],
    ['about', raw.about.tr], ['about', raw.about.en],
    ['author', raw.author],
    ...(raw.kind === 'skill'
      ? ([['when', raw.when], ['body', raw.body]] as [keyof typeof LIMITS, string][])
      : ([['file', raw.file], ['template', raw.template], ['steps', raw.steps, true]] as [keyof typeof LIMITS, string, boolean?][])),
  ];
  for (const [name, value, optional] of fields) {
    if (!optional && !value.trim()) add('error', 'empty', name);
    if (value.length > LIMITS[name]) add('error', 'length', name);
    // Bayrak ve aile emojileri U+200D kullanır; o karakter bilerek serbesttir.
    if (HIDDEN.test(value)) add('error', 'hidden', name);
  }
  if (raw.tags.length === 0 || raw.tags.length > LIMITS.tags || raw.tags.some((tag) => !ID.test(tag))) {
    add('error', 'tags', raw.tags.join(', '));
  }
  const all = fields.map(([, value]) => value).join('\n');
  const email = /[\w.+-]+@[\w-]+\.[a-z]{2,}/i.exec(all);
  if (email) add('error', 'email', email[0]);
  for (const [code, level, pattern] of SUSPICIOUS) {
    const match = pattern.exec(all);
    if (match) add(level, code, match[0].slice(0, 80));
  }
  return { entry: raw, findings };
}

export const errorsOf = (findings: readonly Finding[]): Finding[] =>
  findings.filter((finding) => finding.level === 'error');
