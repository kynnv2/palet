/**
 * Topluluk eklentisi: `community/` klasöründe tek bir Markdown dosyası (<id>.md).
 * Çalıştırılabilir kod taşımaz; ya bir beceri metnidir ya da renk şablonu.
 */
import type { CustomPlugin } from '../plugins/custom';

export interface Bilingual {
  tr: string;
  en: string;
}

interface Base {
  /** Dosya adıyla aynı; küçük harf, rakam, tire. */
  id: string;
  title: Bilingual;
  about: Bilingual;
  /** Görünen ad ya da takma ad; e-posta olmaz. */
  author: string;
  tags: string[];
  /** Türetildiği eklentinin kimliği. */
  basedOn?: string;
}

/** Yapay zekâ ajanına bir işi nasıl yapacağını anlatan metin. */
export interface SkillEntry extends Base {
  kind: 'skill';
  /** Ajanın beceriyi ne zaman kullanacağını anladığı cümle. */
  when: string;
  body: string;
}

/** Temayla dolan ayar dosyası şablonu. */
export interface TemplateEntry extends Base {
  kind: 'template';
  file: CustomPlugin['file'];
  template: CustomPlugin['template'];
  steps: CustomPlugin['steps'];
}

export type Entry = SkillEntry | TemplateEntry;

export const LIMITS = {
  title: 60, about: 200, author: 40, when: 200, body: 20_000, file: 80, template: 60_000, steps: 2_000, tags: 5,
} as const;
