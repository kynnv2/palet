import { alacritty } from './alacritty';
import { css } from './css';
import { designMd } from './design-md';
import { ghostty } from './ghostty';
import { iterm2 } from './iterm2';
import { kitty } from './kitty';
import { statusline } from './statusline';
import type { Plugin } from './types';
import { vscode } from './vscode';
import { wezterm } from './wezterm';
import { windowsTerminal } from './windows-terminal';

/** Arayüzde görünme sırası. Yeni eklenti: içe aktar, listeye ekle. */
export const PLUGINS: readonly Plugin[] = [
  windowsTerminal,
  iterm2,
  vscode,
  ghostty,
  kitty,
  wezterm,
  alacritty,
  statusline,
  designMd,
  css,
];

export type { Category, Plugin, ExportFile, ExportPackage, Localized, Os } from './types';
