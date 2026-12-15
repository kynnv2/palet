import { alacritty } from './alacritty';
import { claudeCode } from './claude-code';
import { claudeDesktop } from './claude-desktop';
import { codexApp, codexCli } from './codex';
import { css } from './css';
import { designMd } from './design-md';
import { ghostty } from './ghostty';
import { iterm2 } from './iterm2';
import { kitty } from './kitty';
import { statusline } from './statusline';
import type { Plugin } from './types';
import { cursor, vscode } from './vscode';
import { wezterm } from './wezterm';
import { windowsTerminal } from './windows-terminal';

/** Arayüzde görünme sırası. Yeni eklenti: içe aktar, listeye ekle. */
export const PLUGINS: readonly Plugin[] = [
  claudeCode,
  claudeDesktop,
  codexCli,
  codexApp,
  cursor,
  statusline,
  designMd,
  windowsTerminal,
  iterm2,
  vscode,
  ghostty,
  kitty,
  wezterm,
  alacritty,
  css,
];

export type { Category, Plugin, ExportFile, ExportPackage, Localized, Os } from './types';
