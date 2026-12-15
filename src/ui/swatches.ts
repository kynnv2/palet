import { hexToOklch, oklchToHex } from '../core/color';
import { wcag } from '../core/contrast';
import { failures } from '../core/audit';
import { simulate } from '../core/cvd';
import { readable } from '../core/roles';
import { ANSI, SURFACE, type Slot } from '../core/theme';
import type { Context, Panel } from './context';
import { hexInput, slider } from './controls';
import { h, icon } from './dom';

const MAX_CHROMA = 0.3;
const STOPS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export function swatchPanel({ store, view, t }: Context): Panel {
  let open: Slot | null = null;
  /** Sürgüde açı, gri renkten geçerken kaybolmasın diye ayrıca tutulur. */
  let lch = { l: 0, c: 0, h: 0 };
  let written = '';

  const buttons = new Map<Slot, { el: HTMLButtonElement; hex: HTMLElement }>();
  const chip = (slot: Slot) => {
    const hex = h('span', { class: 'mono' });
    const el = h(
      'button',
      {
        type: 'button',
        class: 'chip',
        'aria-controls': 'color-editor',
        onClick: () => toggle(open === slot ? null : slot),
      },
      h('span', { class: 'chip-name' }, t.slots[slot]),
      hex,
      icon('lock'),
    );
    buttons.set(slot, { el, hex });
    return el;
  };

  const write = (hex: string, key: string) => {
    if (!open) return;
    written = hex;
    store.setColors({ [open]: hex }, `${key}:${open}`);
  };
  const channel = (key: 'l' | 'c' | 'h') => (value: number) => {
    lch = { ...lch, [key]: key === 'h' ? value : value / 1000 };
    write(oklchToHex(lch), 'lch');
  };
  const sliders = {
    l: slider(t.lightness, { min: 0, max: 1000 }, channel('l')),
    c: slider(t.chroma, { min: 0, max: MAX_CHROMA * 1000 }, channel('c')),
    h: slider(t.hue, { min: 0, max: 359 }, channel('h')),
  };
  const picker = h('input', {
    type: 'color',
    class: 'well',
    'aria-label': t.pick,
    onInput: () => {
      written = '';
      if (open) store.setColors({ [open]: picker.value.toUpperCase() }, `pick:${open}`);
    },
  });
  const hex = hexInput(t.hex, (value) => {
    written = '';
    if (open) store.setColors({ [open]: value }, `hex:${open}`);
  });
  const title = h('h3', { tabIndex: -1 });
  const lock = h('button', {
    type: 'button',
    class: 'btn small',
    onClick: () => open && store.toggleLock(open),
  });
  const editor = h(
    'div',
    { class: 'editor', id: 'color-editor', hidden: true },
    h(
      'div',
      { class: 'editor-head' },
      picker,
      h('div', { class: 'stack' }, title, hex.el),
      lock,
      h(
        'button',
        {
          type: 'button',
          class: 'btn small square',
          'aria-label': t.close,
          onClick: () => {
            const slot = open;
            toggle(null);
            if (slot) buttons.get(slot)?.el.focus();
          },
        },
        icon('close'),
      ),
    ),
    sliders.l.el,
    sliders.c.el,
    sliders.h.el,
  );

  const toggle = (slot: Slot | null) => {
    open = slot;
    written = '';
    editor.hidden = !slot;
    update(store.state);
  };

  const update = (state: typeof store.state) => {
    const troubled = new Set(failures(state.colors).map((check) => check.adjust));
    for (const [slot, { el, hex: code }] of buttons) {
      const color = simulate(state.colors[slot], view.vision);
      el.style.background = color;
      // Kutunun kendi yazısı her renkte okunmalı.
      el.style.color = readable(wcag('#FFFFFF', color) > wcag('#111111', color) ? '#FFFFFF' : '#111111', [color], 4.5);
      code.textContent = state.colors[slot];
      el.setAttribute('aria-expanded', String(open === slot));
      el.classList.toggle('is-locked', state.locks.includes(slot));
      el.classList.toggle('is-bad', troubled.has(slot));
      el.title = [
        t.slots[slot],
        state.locks.includes(slot) && t.locked,
        troubled.has(slot) && t.bad,
      ].filter(Boolean).join(' · ');
    }
    if (!open) return;
    const value = state.colors[open];
    if (value !== written) lch = hexToOklch(value);
    const isLocked = state.locks.includes(open);
    title.textContent = t.slots[open];
    picker.value = value.toLowerCase();
    hex.set(value);
    lock.replaceChildren(icon(isLocked ? 'lock' : 'unlock'), isLocked ? t.locked : t.lock);
    lock.setAttribute('aria-pressed', String(isLocked));
    sliders.l.set(Math.round(lch.l * 1000), `${Math.round(lch.l * 100)}%`);
    sliders.c.set(Math.round(lch.c * 1000), lch.c.toFixed(3));
    sliders.h.set(Math.round(lch.h) % 360, `${Math.round(lch.h) % 360}°`);
    const track = (at: (ratio: number) => string) =>
      `linear-gradient(90deg, ${STOPS.map((i) => at(i / 8)).join(', ')})`;
    sliders.l.input.style.setProperty('--track', track((x) => oklchToHex({ ...lch, l: x })));
    sliders.c.input.style.setProperty('--track', track((x) => oklchToHex({ ...lch, c: x * MAX_CHROMA })));
    sliders.h.input.style.setProperty('--track', track((x) => oklchToHex({ ...lch, h: x * 359 })));
  };

  return {
    el: h(
      'section',
      { class: 'colors', 'aria-labelledby': 'colors-title' },
      h('div', { class: 'title' }, h('h2', { id: 'colors-title' }, t.colors), h('p', { class: 'hint' }, t.colorsHint)),
      h('div', { class: 'chips surface' }, ...SURFACE.map(chip)),
      h('div', { class: 'chips' }, ...ANSI.map(chip)),
      editor,
    ),
    update,
  };
}
