/** Topluluk kuralları. CODE_OF_CONDUCT.md aynı metni taşır; test ikisini karşılaştırır. */
import type { Lang } from '../core/random';

interface Rules {
  title: string;
  intro: string;
  rules: readonly (readonly [name: string, text: string])[];
  resultTitle: string;
  results: readonly string[];
  reportTitle: string;
  report: readonly string[];
}

export const RULES: Record<Lang, Rules> = {
  tr: {
    title: 'Topluluk kuralları',
    intro: 'Burası birbirine yardım eden insanların yeri. Yazan herkes bu kuralları kabul etmiş sayılır.',
    rules: [
      ['Saygılı ol.', 'Hakaret, aşağılama, tehdit ve ayrımcılık yasak. Şaka diye yapılması sonucu değiştirmez.'],
      ['Fikri eleştir, kişiyi değil.', '“Bu adım şu yüzden çalışmıyor” de. “Sen anlamıyorsun” deme.'],
      ['Kimseyi rahatsız etme.', 'Yanıt vermeyene ısrar etme. Flört, cinsel içerik ve istenmeyen özel mesaj yasak.'],
      ['Kişisel bilgi paylaşma.', 'Telefon, adres, şifre, özel yazışma: ne kendininkini ne başkasınınkini yaz. Burada yazılanları herkes görür.'],
      ['Reklam ve spam yapma.', 'Kendi yaptığın işi ilgili bölümde bir kez tanıtabilirsin. Toplu ya da tekrarlı tanıtım silinir.'],
      ['Zararlı içerik getirme.', 'Zararlı kod, gizli talimat, çalıntı ya da yasa dışı içerik yasak.'],
      ['Emeğe saygı göster.', 'Başkasından aldığını kaynağıyla yaz. Türettiğin eklentide aslını belirt.'],
    ],
    resultTitle: 'Uyulmazsa ne olur?',
    results: [
      'İlk ihlalde ileti kaldırılır ve uyarı yapılır.',
      'İkincide 7 gün uzaklaştırılır.',
      'Üçüncüde kalıcı olarak engellenir.',
      'Tehdit, taciz, kişisel bilgi ifşası ve bilerek zararlı kod paylaşmak doğrudan kalıcı engel sebebidir.',
    ],
    reportTitle: 'Bir sorun görürsen',
    report: [
      'Tartışmaya girme. İletinin “…” menüsünden “Report content” ile GitHub’a bildir.',
      'Kararlar kişiye göre değişmez; kurallar projeyi yönetenler için de geçerlidir.',
    ],
  },
  en: {
    title: 'Community rules',
    intro: 'This is a place for people who help each other. By posting, you accept these rules.',
    rules: [
      ['Be respectful.', 'No insults, humiliation, threats or discrimination. Calling it a joke changes nothing.'],
      ['Criticize ideas, not people.', 'Say “this step fails because…”, not “you don’t get it”.'],
      ['Don’t bother anyone.', 'Don’t press people who don’t reply. No flirting, sexual content or unwanted private messages.'],
      ['Don’t share personal information.', 'Phone numbers, addresses, passwords, private chats: not yours, not anyone else’s. Everything here is public.'],
      ['No ads or spam.', 'You may introduce your own work once, in the right section. Bulk or repeated promotion is removed.'],
      ['No harmful content.', 'No malicious code, hidden instructions, stolen or illegal content.'],
      ['Respect people’s work.', 'Credit what you take from others. Name the original when you remix a plugin.'],
    ],
    resultTitle: 'What happens if you break them?',
    results: [
      'First time: the post is removed and you get a warning.',
      'Second time: a 7-day ban.',
      'Third time: a permanent ban.',
      'Threats, harassment, exposing personal information and knowingly sharing malicious code mean an immediate permanent ban.',
    ],
    reportTitle: 'If you see a problem',
    report: [
      'Don’t join the argument. Open the post’s “…” menu and use “Report content” to tell GitHub.',
      'Decisions don’t depend on who you are; the rules also apply to the people running the project.',
    ],
  },
};

export function rulesMarkdown(lang: Lang): string {
  const r = RULES[lang];
  const numbered = r.rules.map(([name, text], i) => `${i + 1}. **${name}** ${text}`);
  const bullets = (items: readonly string[]) => items.map((item) => `- ${item}`).join('\n');
  return [
    `# ${r.title}`, r.intro, numbered.join('\n'),
    `## ${r.resultTitle}`, bullets(r.results),
    `## ${r.reportTitle}`, bullets(r.report),
  ].join('\n\n');
}
