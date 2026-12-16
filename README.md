# Palet

**A theme workshop and plugin community for AI agents.** [Türkçesi aşağıda](#turkce)

**[Open Palet](https://palet.sobremesadigital.com.tr/)** · **[Community](https://palet.sobremesadigital.com.tr/topluluk.html)**

Pick one color. Palet builds a readable 20-color theme from it and takes it to Claude, Codex, Cursor, your terminal and your editor. In the community you can install skills others wrote, remix them and share your own. It runs entirely in your browser: no server, no account, no tracking.

![Palet switching between themes: the whole page and the agent preview are repainted each time](docs/demo.gif)

## What it does

- **Colors that fit together.** Colors are generated in OKLCH, a perceptually even color space. Red stays red, green stays green.
- **Measured readability.** Every theme is checked on 48 points: WCAG and APCA contrast, color meaning, and red/green separation for protanopia and deuteranopia. A failing color gets the smallest possible fix.
- **Live preview.** A coding agent, a shell and an editor, with optional color blindness simulation.
- **Share by link.** The theme lives inside the address. You can also download a 1600×900 share image.

## Plugins

| Compatible with | What gets painted |
| --- | --- |
| Claude Code | Text, borders, diffs, status colors |
| Claude desktop | The whole look of coding sessions |
| Codex (terminal) | Code, diffs, headings, accent |
| Codex (app) | Background, text, accent, diff colors |
| Cursor | The editor (its agent window does not accept custom themes) |

Agents that run in a terminal take their window background from the terminal, so install the same theme there for a full match.

There are also plugins for Windows Terminal, iTerm2, Ghostty, Kitty, WezTerm, Alacritty, VS Code (installable `.vsix`) and CSS variables, plus an agent status line and a `DESIGN.md` generator. If your tool is missing, write a template: paste its settings file and put placeholders such as `{{background}}` where the colors go.

## Community

The community page shows the plugins in [`community/`](community). There are two kinds:

- **Skill:** text that teaches an agent how to do a job. The same `SKILL.md` is compatible with Claude, Codex and Cursor.
- **Template:** a settings file filled with the theme's colors.

Every plugin can be remixed, with credit to its source. Executable files are not accepted, and every submission goes through an automatic filter and human review. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Development

Requires Node.js 22 or newer.

```sh
npm install
npm run dev        # development server
npm test           # unit tests
npx playwright install chromium
npm run test:e2e   # browser tests (desktop + phone)
npm run build      # production build in dist/
```

`dist/` works on any static host, even in a subfolder.

---

<a id="turkce"></a>

## Türkçe

**Yapay zekâ ajanları için tema atölyesi ve eklenti topluluğu.**

Tek bir renk seç; Palet ondan 20 renklik, okunaklı bir tema kursun ve Claude, Codex, Cursor gibi araçlara, terminaline, editörüne götürsün. Toplulukta başkalarının yazdığı becerileri kur, değiştir, kendininkini paylaş. Tamamen tarayıcıda çalışır: sunucu, hesap, izleme yok.

![Granit teması: solda bir kodlama ajanı oturumu, sağda 16 renk](docs/granit.png)

### Ne yapar?

- **Otomatik uyum.** Renkler, göze göre eşit aralıklı OKLCH uzayında üretilir. Kırmızı kırmızı, yeşil yeşil kalır.
- **Ölçülmüş okunabilirlik.** Her tema 48 noktada denetlenir: WCAG ve APCA kontrastı, renklerin anlamı, protanopi ve deuteranopide kırmızı/yeşil ayrımı. Geçmeyen renk için en küçük düzeltme önerilir.
- **Canlı önizleme.** Kodlama ajanı, kabuk ve editör; istersen renk körlüğü simülasyonuyla.
- **Bağlantıyla paylaşım.** Tema adresin içinde saklanır. 1600×900 paylaşım görseli de indirilebilir.

### Eklentiler

| Uyumlu olduğu ajan | Ne boyanır? |
| --- | --- |
| Claude Code | Yazılar, çerçeveler, farklar, durum renkleri |
| Claude masaüstü | Kodlama oturumlarının bütün görünümü |
| Codex (terminal) | Kod, farklar, başlıklar, vurgu |
| Codex (uygulama) | Zemin, yazı, vurgu, fark renkleri |
| Cursor | Editör görünümü (ajan penceresi özel tema kabul etmiyor) |

Terminalde çalışan ajanlar pencere zeminini terminalden alır; tam uyum için aynı temayı terminaline de kur.

| Diğer | Eklentiler |
| --- | --- |
| Terminal | Windows Terminal, iTerm2, Ghostty, Kitty, WezTerm, Alacritty |
| Editör | VS Code (kurulabilir `.vsix` paketi) |
| Yapay zekâ ajanı | Ajan durum satırı (Claude Code ile uyumlu), `DESIGN.md` üreticisi |
| Web | CSS değişkenleri |

Aradığın araç yoksa **Eklenti ekle** ile kendi şablonunu yaz. Kod bilmen gerekmez: ayar dosyasını yapıştır, renklerin yerine `{{background}}` gibi yer tutucular koy.

### Topluluk

`topluluk.html` sayfası [`community/`](community) klasöründeki eklentileri gösterir. İki tür vardır:

- **Beceri:** ajana bir işi nasıl yapacağını anlatan metin. Aynı `SKILL.md` Claude, Codex ve Cursor ile uyumludur.
- **Şablon:** temanın renkleriyle dolan ayar dosyası.

Her eklenti türetilebilir; kaynağı belirtilir. Çalıştırılabilir program dosyası kabul edilmez, her gönderi otomatik süzgeçten ve insan incelemesinden geçer. Kataloğa eklenti katmak için [CONTRIBUTING.md](CONTRIBUTING.md).

### Geliştirme

Node.js 22 ya da üstü gerekir.

```sh
npm install
npm run dev        # geliştirme sunucusu
npm test           # birim testleri
npx playwright install chromium
npm run test:e2e   # tarayıcı testleri (masaüstü + telefon)
npm run build      # dist/ klasörüne yayın sürümü
```

`dist/` klasörü herhangi bir durağan barındırmada, alt klasörde bile çalışır.

---

## Lisans / License

[MIT](LICENSE) © Sobremesa Digital. Yazı tipleri / Fonts: Geologica, JetBrains Mono (SIL OFL 1.1, `public/licenses`).

Renk bilimi kaynakları / Color science: OKLab (Björn Ottosson), APCA (Andrew Somers, Myndex), Machado et al. 2009.

Adı geçen ürünler sahiplerinin markalarıdır; Palet onlarla yalnız uyumludur, bağlantılı değildir. / Product names are trademarks of their owners. Palet is compatible with them, not affiliated.
