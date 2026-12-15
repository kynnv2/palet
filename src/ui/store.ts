import { generate } from '../core/generate';
import { PRESETS, type Preset } from '../core/presets';
import { decodeTheme, encodeTheme, type Shared } from '../core/share';
import { cleanName, type Colors, type Recipe, type Slot } from '../core/theme';

export type State = Readonly<Shared>;

const LAST = 'palet:last';
const HASH = '#t=';
const LIMIT = 100;
/** Sürgü sürüklenirken her adım değil, hareketin tamamı tek "geri al" olur. */
const COALESCE_MS = 700;

export function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

const fromPreset = ({ name, colors, recipe }: Preset): State => ({ name, colors, recipe, locks: [] });

export class Store {
  #state: State;
  #past: State[] = [];
  #future: State[] = [];
  #listeners = new Set<(state: State) => void>();
  #lastKey = '';
  #lastTime = 0;
  #timer = 0;
  /** Açılışta bozuk bir bağlantı geldiyse kullanıcıya söylenir. */
  readonly badLink: boolean;

  constructor() {
    const code = Store.#codeFromUrl();
    const shared = code === null ? null : decodeTheme(code);
    this.badLink = code !== null && !shared;
    this.#state = shared ?? decodeTheme(readStorage(LAST) ?? '') ?? fromPreset(PRESETS[0]!);
  }

  static #codeFromUrl(): string | null {
    return location.hash.startsWith(HASH) ? location.hash.slice(HASH.length) : null;
  }

  get state(): State {
    return this.#state;
  }

  get canUndo(): boolean {
    return this.#past.length > 0;
  }

  get canRedo(): boolean {
    return this.#future.length > 0;
  }

  subscribe(listener: (state: State) => void): void {
    this.#listeners.add(listener);
  }

  clearListeners(): void {
    this.#listeners.clear();
  }

  #emit(): void {
    for (const listener of this.#listeners) listener(this.#state);
    clearTimeout(this.#timer);
    this.#timer = window.setTimeout(() => this.persist(), 300);
  }

  persist(): void {
    const code = encodeTheme(this.#state);
    writeStorage(LAST, code);
    history.replaceState(null, '', HASH + code);
  }

  /** key: aynı anahtarla art arda gelen değişiklikler tek adımda birleşir. */
  commit(next: Partial<State>, key = ''): void {
    const now = Date.now();
    if (!key || key !== this.#lastKey || now - this.#lastTime > COALESCE_MS) {
      this.#past.push(this.#state);
      if (this.#past.length > LIMIT) this.#past.shift();
    }
    this.#future = [];
    this.#lastKey = key;
    this.#lastTime = now;
    this.#state = { ...this.#state, ...next };
    this.#emit();
  }

  undo(): void {
    const previous = this.#past.pop();
    if (!previous) return;
    this.#future.push(this.#state);
    this.#state = previous;
    this.#lastKey = '';
    this.#emit();
  }

  redo(): void {
    const next = this.#future.pop();
    if (!next) return;
    this.#past.push(this.#state);
    this.#state = next;
    this.#lastKey = '';
    this.#emit();
  }

  #lockedColors(): Partial<Colors> {
    return Object.fromEntries(this.#state.locks.map((slot) => [slot, this.#state.colors[slot]]));
  }

  tune(patch: Partial<Recipe>, key: string): void {
    const recipe = { ...this.#state.recipe, ...patch };
    this.commit({ recipe, colors: generate(recipe, this.#lockedColors()) }, key);
  }

  randomize(name: string, recipe: Recipe): void {
    this.commit({ name, recipe, colors: generate(recipe, this.#lockedColors()) });
  }

  usePreset(preset: Preset): void {
    this.commit(fromPreset(preset));
  }

  setColors(patch: Partial<Colors>, key = ''): void {
    this.commit({ colors: { ...this.#state.colors, ...patch } }, key);
  }

  rename(name: string): void {
    this.commit({ name: cleanName(name) }, 'name');
  }

  toggleLock(slot: Slot): void {
    const { locks } = this.#state;
    this.commit({
      locks: locks.includes(slot) ? locks.filter((other) => other !== slot) : [...locks, slot],
    });
  }

  /** Açık sekmeye başka bir tema bağlantısı yapıştırılırsa. false: bağlantı bozuk. */
  loadFromUrl(): boolean {
    const code = Store.#codeFromUrl();
    if (code === null) return true;
    const shared = decodeTheme(code);
    if (!shared) return false;
    this.commit(shared);
    return true;
  }
}
