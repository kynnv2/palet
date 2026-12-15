import type { Vision } from '../core/cvd';
import type { Theme } from '../core/theme';
import type { Dictionary, Lang } from '../i18n';
import type { SceneId } from '../preview/scene';
import type { Os } from '../plugins';
import type { State, Store } from './store';

/** Temadan bağımsız görünüm seçimleri; dil değişince de korunur. */
export interface View {
  scene: SceneId;
  vision: Vision;
  pluginId: string;
  os: Os;
}

export interface Context {
  store: Store;
  view: View;
  lang: Lang;
  t: Dictionary;
  toast(message: string): void;
}

export interface Panel {
  el: HTMLElement;
  update(state: State): void;
}

/** Adsız temada dosyaların ve başlıkların yine de bir adı olur. */
export const themeOf = (state: State, t: Dictionary): Theme => ({
  name: state.name || t.untitled,
  colors: state.colors,
});
