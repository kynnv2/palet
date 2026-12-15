import type { Plugin, ExportFile, Localized } from './types';
import { mix } from '../core/color';
import { rolesOf } from '../core/roles';
import { modeOf, slugify, type Theme } from '../core/theme';
import { CREDIT, escapeXml, json } from './format';
import { zip } from './zip';

const PUBLISHER = 'sobremesa-digital';
const VERSION = '1.0.0';

function workbench({ colors: c }: Theme): Record<string, string> {
  const r = rolesOf(c);
  return {
    focusBorder: r.accent,
    foreground: c.foreground,
    descriptionForeground: r.muted,
    errorForeground: c.red,
    'icon.foreground': r.muted,
    'selection.background': c.selection,
    'widget.border': r.border,
    'widget.shadow': `${r.sunken}99`,
    'textLink.foreground': c.blue,
    'textLink.activeForeground': c.brightBlue,
    'textPreformat.foreground': c.yellow,
    'button.background': r.accent,
    'button.foreground': r.onAccent,
    'button.hoverBackground': mix(r.accent, c.foreground, 0.15),
    'button.secondaryBackground': c.selection,
    'button.secondaryForeground': c.foreground,
    'badge.background': r.accent,
    'badge.foreground': r.onAccent,
    'progressBar.background': r.accent,
    'input.background': r.raised,
    'input.foreground': c.foreground,
    'input.border': r.border,
    'input.placeholderForeground': c.brightBlack,
    'inputOption.activeBorder': r.accent,
    'dropdown.background': r.raised,
    'dropdown.foreground': c.foreground,
    'dropdown.border': r.border,
    'list.activeSelectionBackground': c.selection,
    'list.activeSelectionForeground': c.foreground,
    'list.inactiveSelectionBackground': r.overlay,
    'list.hoverBackground': r.raised,
    'list.focusOutline': r.accent,
    'list.highlightForeground': c.cyan,
    'list.errorForeground': c.red,
    'list.warningForeground': c.yellow,
    'activityBar.background': r.sunken,
    'activityBar.foreground': c.foreground,
    'activityBar.inactiveForeground': c.brightBlack,
    'activityBar.activeBorder': r.accent,
    'activityBar.border': r.border,
    'activityBarBadge.background': r.accent,
    'activityBarBadge.foreground': r.onAccent,
    'sideBar.background': r.sunken,
    'sideBar.foreground': r.muted,
    'sideBar.border': r.border,
    'sideBarTitle.foreground': c.foreground,
    'sideBarSectionHeader.background': r.sunken,
    'sideBarSectionHeader.foreground': c.foreground,
    'titleBar.activeBackground': r.sunken,
    'titleBar.activeForeground': c.foreground,
    'titleBar.inactiveBackground': r.sunken,
    'titleBar.inactiveForeground': r.muted,
    'titleBar.border': r.border,
    'statusBar.background': r.sunken,
    'statusBar.foreground': r.muted,
    'statusBar.border': r.border,
    'statusBar.noFolderBackground': r.sunken,
    'statusBar.debuggingBackground': c.yellow,
    'statusBar.debuggingForeground': c.background,
    'statusBarItem.remoteBackground': r.accent,
    'statusBarItem.remoteForeground': r.onAccent,
    'editorGroupHeader.tabsBackground': r.sunken,
    'editorGroup.border': r.border,
    'tab.activeBackground': c.background,
    'tab.activeForeground': c.foreground,
    'tab.activeBorderTop': r.accent,
    'tab.inactiveBackground': r.sunken,
    'tab.inactiveForeground': r.muted,
    'tab.border': r.border,
    'editor.background': c.background,
    'editor.foreground': c.foreground,
    'editorCursor.foreground': c.cursor,
    'editor.selectionBackground': c.selection,
    'editor.inactiveSelectionBackground': `${c.selection}99`,
    'editor.selectionHighlightBackground': `${c.selection}80`,
    'editor.wordHighlightBackground': `${c.selection}80`,
    'editor.findMatchBackground': `${c.yellow}55`,
    'editor.findMatchHighlightBackground': `${c.yellow}2E`,
    'editor.lineHighlightBackground': r.lineHighlight,
    'editorLineNumber.foreground': c.brightBlack,
    'editorLineNumber.activeForeground': c.foreground,
    'editorIndentGuide.background1': r.border,
    'editorIndentGuide.activeBackground1': c.brightBlack,
    'editorWhitespace.foreground': r.border,
    'editorBracketMatch.background': `${c.selection}99`,
    'editorBracketMatch.border': r.accent,
    'editorBracketHighlight.foreground1': c.yellow,
    'editorBracketHighlight.foreground2': c.magenta,
    'editorBracketHighlight.foreground3': c.cyan,
    'editorError.foreground': c.red,
    'editorWarning.foreground': c.yellow,
    'editorInfo.foreground': c.blue,
    'editorGutter.addedBackground': c.green,
    'editorGutter.modifiedBackground': c.blue,
    'editorGutter.deletedBackground': c.red,
    'editorWidget.background': r.raised,
    'editorWidget.border': r.border,
    'editorSuggestWidget.background': r.raised,
    'editorSuggestWidget.border': r.border,
    'editorSuggestWidget.selectedBackground': c.selection,
    'editorHoverWidget.background': r.raised,
    'editorHoverWidget.border': r.border,
    'diffEditor.insertedTextBackground': `${c.green}33`,
    'diffEditor.removedTextBackground': `${c.red}33`,
    'diffEditor.insertedLineBackground': `${c.green}1A`,
    'diffEditor.removedLineBackground': `${c.red}1A`,
    'gitDecoration.addedResourceForeground': c.green,
    'gitDecoration.modifiedResourceForeground': c.yellow,
    'gitDecoration.deletedResourceForeground': c.red,
    'gitDecoration.untrackedResourceForeground': c.cyan,
    'gitDecoration.ignoredResourceForeground': c.brightBlack,
    'gitDecoration.conflictingResourceForeground': c.magenta,
    'peekView.border': r.accent,
    'peekViewEditor.background': r.sunken,
    'peekViewResult.background': r.sunken,
    'panel.background': c.background,
    'panel.border': r.border,
    'panelTitle.activeBorder': r.accent,
    'panelTitle.activeForeground': c.foreground,
    'panelTitle.inactiveForeground': r.muted,
    'quickInput.background': r.raised,
    'menu.background': r.raised,
    'menu.foreground': c.foreground,
    'menu.selectionBackground': c.selection,
    'menu.separatorBackground': r.border,
    'notifications.background': r.raised,
    'notifications.foreground': c.foreground,
    'scrollbarSlider.background': `${c.brightBlack}40`,
    'scrollbarSlider.hoverBackground': `${c.brightBlack}66`,
    'scrollbarSlider.activeBackground': `${c.brightBlack}99`,
    'terminal.background': c.background,
    'terminal.foreground': c.foreground,
    'terminal.selectionBackground': c.selection,
    'terminalCursor.foreground': c.cursor,
    'terminalCursor.background': c.background,
    'terminal.ansiBlack': c.black,
    'terminal.ansiRed': c.red,
    'terminal.ansiGreen': c.green,
    'terminal.ansiYellow': c.yellow,
    'terminal.ansiBlue': c.blue,
    'terminal.ansiMagenta': c.magenta,
    'terminal.ansiCyan': c.cyan,
    'terminal.ansiWhite': c.white,
    'terminal.ansiBrightBlack': c.brightBlack,
    'terminal.ansiBrightRed': c.brightRed,
    'terminal.ansiBrightGreen': c.brightGreen,
    'terminal.ansiBrightYellow': c.brightYellow,
    'terminal.ansiBrightBlue': c.brightBlue,
    'terminal.ansiBrightMagenta': c.brightMagenta,
    'terminal.ansiBrightCyan': c.brightCyan,
    'terminal.ansiBrightWhite': c.brightWhite,
  };
}

function tokens({ colors: c }: Theme): object[] {
  const token = (name: string, scope: string[], foreground?: string, fontStyle?: string) => ({
    name,
    scope,
    settings: { ...(foreground && { foreground }), ...(fontStyle && { fontStyle }) },
  });
  return [
    token('Yorum', ['comment', 'punctuation.definition.comment'], c.brightBlack, 'italic'),
    token('Anahtar sözcük', ['keyword', 'storage', 'storage.type', 'keyword.control'], c.magenta),
    token('İşleç', ['keyword.operator', 'punctuation.accessor'], c.cyan),
    token('Dizge', ['string', 'punctuation.definition.string', 'markup.inline.raw'], c.green),
    token('Kaçış ve düzenli ifade', ['constant.character.escape', 'string.regexp'], c.brightCyan),
    token('Sabit', ['constant', 'constant.numeric', 'constant.language'], c.yellow),
    token('İşlev', ['entity.name.function', 'support.function', 'meta.function-call.generic'], c.blue),
    token('Tür', ['entity.name.type', 'entity.name.class', 'support.type', 'support.class'], c.cyan),
    token('Değişken', ['variable', 'meta.definition.variable'], c.foreground),
    token('Parametre', ['variable.parameter'], c.brightYellow),
    token('Dil değişkeni', ['variable.language'], c.red, 'italic'),
    token(
      'Özellik',
      ['variable.other.property', 'support.type.property-name', 'meta.object-literal.key'],
      c.brightBlue,
    ),
    token('Etiket', ['entity.name.tag'], c.red),
    token('Öznitelik', ['entity.other.attribute-name'], c.yellow),
    token('Noktalama', ['punctuation'], c.white),
    token('Başlık', ['markup.heading', 'entity.name.section'], c.blue, 'bold'),
    token('Kalın', ['markup.bold'], undefined, 'bold'),
    token('Eğik', ['markup.italic'], undefined, 'italic'),
    token('Bağlantı', ['markup.underline.link'], c.cyan),
    token('Eklenen', ['markup.inserted'], c.green),
    token('Silinen', ['markup.deleted'], c.red),
    token('Değişen', ['markup.changed'], c.yellow),
    token('Geçersiz', ['invalid'], c.brightRed),
  ];
}

const themePath = (name: string): string => `themes/${slugify(name)}-color-theme.json`;

function build(theme: Theme): ExportFile[] {
  const type = modeOf(theme.colors);
  return [
    {
      path: themePath(theme.name),
      content: json({
        $schema: 'vscode://schemas/color-theme',
        name: theme.name,
        type,
        semanticHighlighting: true,
        colors: workbench(theme),
        tokenColors: tokens(theme),
      }),
    },
    {
      path: 'package.json',
      content: json({
        name: `palet-${slugify(theme.name)}`,
        displayName: `${theme.name} (Palet)`,
        description: CREDIT,
        version: VERSION,
        publisher: PUBLISHER,
        license: 'MIT',
        engines: { vscode: '^1.70.0' },
        categories: ['Themes'],
        contributes: {
          themes: [
            {
              label: theme.name,
              uiTheme: type === 'dark' ? 'vs-dark' : 'vs',
              path: `./${themePath(theme.name)}`,
            },
          ],
        },
      }),
    },
  ];
}

const manifest = (theme: Theme): string => `<?xml version="1.0" encoding="utf-8"?>
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011" xmlns:d="http://schemas.microsoft.com/developer/vsx-schema-design/2011">
  <Metadata>
    <Identity Language="en-US" Id="palet-${slugify(theme.name)}" Version="${VERSION}" Publisher="${PUBLISHER}" />
    <DisplayName>${escapeXml(theme.name)} (Palet)</DisplayName>
    <Description xml:space="preserve">${CREDIT}</Description>
    <Tags>theme,color-theme</Tags>
    <Categories>Themes</Categories>
    <Properties>
      <Property Id="Microsoft.VisualStudio.Code.Engine" Value="^1.70.0" />
    </Properties>
  </Metadata>
  <Installation>
    <InstallationTarget Id="Microsoft.VisualStudio.Code" />
  </Installation>
  <Dependencies />
  <Assets>
    <Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true" />
  </Assets>
</PackageManifest>
`;

const CONTENT_TYPES = `<?xml version="1.0" encoding="utf-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="json" ContentType="application/json" /><Default Extension="vsixmanifest" ContentType="text/xml" /></Types>
`;

const install = (app: string): Plugin['install'] => (theme) => {
  const file = `palet-${slugify(theme.name)}.vsix`;
  const steps = (keys: string): Localized<string[]> => ({
    tr: [
      `\`${file}\` eklenti paketini indir.`,
      `${app} içinde ${keys} ile komut paletini aç, \`Install from VSIX\` yaz, çıkan komutu seç ve dosyayı göster.`,
      `Komut paletinde bu kez \`Color Theme\` yaz ve “${theme.name}” seç.`,
    ],
    en: [
      `Download the \`${file}\` extension package.`,
      `In ${app}, open the Command Palette with ${keys}, type \`Install from VSIX\`, choose the command and pick the file.`,
      `Open the Command Palette again, type \`Color Theme\` and choose “${theme.name}”.`,
    ],
  });
  const pc = steps('`Ctrl` + `Shift` + `P`');
  return { windows: pc, mac: steps('`Cmd` + `Shift` + `P`'), linux: pc };
};

export const vscode: Plugin = {
  id: 'vscode',
  label: 'VS Code',
  category: 'editor',
  note: {
    tr: 'Aynı paket, VS Code tabanlı diğer editörlerle de uyumludur.',
    en: 'The same package is compatible with other VS Code–based editors.',
  },
  build,
  pack: (theme) => ({
    filename: `palet-${slugify(theme.name)}.vsix`,
    bytes: zip([
      { path: 'extension.vsixmanifest', content: manifest(theme) },
      { path: '[Content_Types].xml', content: CONTENT_TYPES },
      ...build(theme).map((file) => ({ ...file, path: `extension/${file.path}` })),
    ]),
  }),
  install: install('VS Code'),
};

export const cursor: Plugin = {
  ...vscode,
  id: 'cursor',
  label: 'Cursor',
  category: 'agent',
  about: {
    tr: 'Cursor editörünün bütün arayüzünü ve kodunu boyar.',
    en: 'Colors the whole Cursor editor and its code.',
  },
  note: {
    tr: 'Yeni adı Grok Build. Tema yalnız editör görünümünde çalışır; ajan penceresi ve terminal sürümü şimdilik özel tema kabul etmiyor.',
    en: 'Now named Grok Build. The theme applies to the editor view; the agents window and terminal version don’t accept custom themes yet.',
  },
  install: install('Cursor'),
};
