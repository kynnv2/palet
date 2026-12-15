# Palet

**Yapay zekâ ajanları için tema atölyesi ve eklenti topluluğu.** [English below](#english)

**[Palet'i aç / Open Palet](https://palet.sobremesadigital.com.tr/)** · **[Topluluk / Community](https://palet.sobremesadigital.com.tr/topluluk.html)**

Tek bir renk seç; Palet ondan 20 renklik, okunaklı bir tema kursun ve Claude, Codex, Cursor gibi araçlara, terminaline, editörüne götürsün. Toplulukta başkalarının yazdığı becerileri kur, değiştir, kendininkini paylaş. Tamamen tarayıcıda çalışır: sunucu, hesap, izleme yok.

![Granit teması: solda bir kodlama ajanı oturumu, sağda 16 renk](docs/granit.png)

## Ne yapar?

- **Otomatik uyum.** Renkler, göze göre eşit aralıklı OKLCH uzayında üretilir. Kırmızı kırmızı, yeşil yeşil kalır.
- **Ölçülmüş okunabilirlik.** Her tema 48 noktada denetlenir: WCAG ve APCA kontrastı, renklerin anlamı, protanopi ve deuteranopide kırmızı/yeşil ayrımı. Geçmeyen renk için en küçük düzeltme önerilir.
- **Canlı önizleme.** Kodlama ajanı, kabuk ve editör; istersen renk körlüğü simülasyonuyla.
- **Bağlantıyla paylaşım.** Tema adresin içinde saklanır. 1600×900 paylaşım görseli de indirilebilir.

## Eklentiler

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

## Topluluk

`topluluk.html` sayfası [`community/`](community) klasöründeki eklentileri gösterir. İki tür vardır:

- **Beceri:** ajana bir işi nasıl yapacağını anlatan metin. Aynı `SKILL.md` Claude, Codex ve Cursor ile uyumludur.
- **Şablon:** temanın renkleriyle dolan ayar dosyası.

Her eklenti türetilebilir; kaynağı belirtilir. Çalıştırılabilir program dosyası kabul edilmez, her gönderi otomatik süzgeçten ve insan incelemesinden geçer. Kataloğa eklenti katmak için [CONTRIBUTING.md](CONTRIBUTING.md).

## Geliştirme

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

## Yol haritası

- **1.2** Fotoğraftan palet, JetBrains, Neovim, Zed, Sublime, Starship, macOS Terminal, GNOME/KDE, Slack, tasarım belirteçleri, Figma
- **1.3** Proje türüne göre ajan talimat şablonları, yeni durum satırları, kontrast denetleyen komut satırı aracı

---

<a id="english"></a>

## English

**A theme workshop and plugin community for AI agents.** Pick one color; Palet builds a readable 20-color theme and takes it to Claude, Codex, Cursor, your terminal and your editor. Install skills others wrote, remix them, share your own. It runs entirely in your browser: no server, no account, no tracking.

- Colors are generated in OKLCH, and red stays red.
- Every theme is measured on 48 points: WCAG and APCA contrast, color meaning, and red/green separation for protanopia and deuteranopia. Failing colors get the smallest possible fix.
- Live preview of a coding agent, a shell and an editor.
- Themes live inside the link. Nothing is uploaded.
- Themes for Claude Code, the Claude desktop app, Codex (terminal and app) and the Cursor editor.
- A community gallery of agent skills and color templates, one readable text file each, in `community/`.
- Plugins for Windows Terminal, iTerm2, Ghostty, Kitty, WezTerm, Alacritty, VS Code and CSS, plus a themed agent status line and a `DESIGN.md` generator for AI agents. Write your own with a simple template.

## Lisans / License

[MIT](LICENSE) © Sobremesa Digital. Yazı tipleri / Fonts: Geologica, JetBrains Mono (SIL OFL 1.1, `public/licenses`).

Renk bilimi kaynakları / Color science: OKLab (Björn Ottosson), APCA (Andrew Somers, Myndex), Machado et al. 2009.

Adı geçen ürünler sahiplerinin markalarıdır; Palet onlarla yalnız uyumludur, bağlantılı değildir. / Product names are trademarks of their owners. Palet is compatible with them, not affiliated.
