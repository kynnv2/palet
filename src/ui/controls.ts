import { audit } from '../core/audit';
import { normalizeHex } from '../core/color';
import { PRESETS } from '../core/presets';
import { randomRecipe } from '../core/random';
import { MAX_NAME, type Recipe } from '../core/theme';
import type { Context, Panel } from './context';
import { h, icon, segmented } from './dom';

/** Hex kutusu: yazarken yalnız geçerli değer uygulanır, çıkınca düzeltilir. */
export function hexInput(label: string, onHex: (hex: string) => void) {
  let current = '';
  const el = h('input', {
    type: 'text',
    class: 'field mono hex',
    'aria-label': label,
    spellcheck: false,
    autocomplete: 'off',
    maxLength: 7,
    onInput: () => {
      // 3 haneli kısa yazım, 6 haneyi yazarken araya girmesin: yalnız çıkışta uygulanır.
      const hex = el.value.replace('#', '').length === 6 ? normalizeHex(el.value) : null;
      el.setAttribute('aria-invalid', String(!normalizeHex(el.value)));
      if (hex) onHex(hex);
    },
    onChange: () => {
      const hex = normalizeHex(el.value);
      // Değer zaten uygulandıysa tekrar çizdirme: kutudan çıkaran tıklama boşa gider.
      if (hex && hex !== current) onHex(hex);
      el.value = hex ?? current;
      el.setAttribute('aria-invalid', 'false');
    },
  });
  return {
    el,
    set(hex: string) {
      current = hex;
      if (document.activeElement !== el) el.value = hex;
    },
  };
}

let sliderCount = 0;

export function slider(
  label: string,
  range: { min: number; max: number; step?: number },
  onInput: (value: number) => void,
) {
  const id = `slider-${++sliderCount}`;
  const output = h('output', { class: 'mono', 'aria-hidden': 'true' });
  const input = h('input', {
    type: 'range',
    id,
    min: String(range.min),
    max: String(range.max),
    step: String(range.step ?? 1),
    onInput: () => onInput(Number(input.value)),
  });
  return {
    el: h('div', { class: 'slider' }, h('label', { htmlFor: id }, label), output, input),
    input,
    set(value: number, shown = String(value)) {
      input.value = String(value);
      output.textContent = shown;
      input.setAttribute('aria-valuetext', shown);
      const ratio = (Number(input.value) - range.min) / (range.max - range.min);
      input.style.setProperty('--fill', `${ratio * 100}%`);
    },
  };
}

export function startPanel({ store, t, lang }: Context): Panel {
  const color = h('input', {
    type: 'color',
    class: 'well',
    'aria-label': t.accent,
    onInput: () => store.tune({ accent: color.value.toUpperCase() }, 'accent'),
  });
  const hex = hexInput(t.accentHex, (value) => store.tune({ accent: value }, 'accent'));
  const name = h('input', {
    type: 'text',
    id: 'theme-name',
    class: 'field',
    maxLength: MAX_NAME,
    placeholder: t.untitled,
    autocomplete: 'off',
    onInput: () => store.rename(name.value),
  });

  const cards = PRESETS.map((preset) => {
    const c = preset.colors;
    const dots = [c.cursor, c.red, c.green, c.yellow, c.blue, c.magenta].map((hexColor) => {
      const dot = h('i');
      dot.style.background = hexColor;
      return dot;
    });
    const el = h(
      'button',
      { type: 'button', class: 'preset', title: preset.about[lang], onClick: () => store.usePreset(preset) },
      h('span', {}, preset.name),
      h('span', { class: 'dots', 'aria-hidden': 'true' }, ...dots),
    );
    el.style.background = c.background;
    el.style.color = c.foreground;
    return { el, preset };
  });

  return {
    el: h(
      'section',
      { class: 'group', 'aria-labelledby': 'start-title' },
      h('h2', { id: 'start-title' }, t.start),
      h(
        'div',
        { class: 'accent-row' },
        color,
        h('div', { class: 'stack' }, h('span', { class: 'label', 'aria-hidden': 'true' }, t.accent), hex.el),
      ),
      h(
        'button',
        {
          type: 'button',
          class: 'btn wide',
          onClick: () => {
            const next = randomRecipe(Math.random, lang);
            store.randomize(next.name, next.recipe);
          },
        },
        t.random,
      ),
      h('h3', {}, t.presets),
      h('div', { class: 'presets' }, ...cards.map((card) => card.el)),
      h('label', { class: 'stack', htmlFor: 'theme-name' }, h('span', { class: 'label' }, t.themeName), name),
    ),
    update(state) {
      color.value = state.recipe.accent.toLowerCase();
      hex.set(state.recipe.accent);
      if (document.activeElement !== name) name.value = state.name;
      for (const { el, preset } of cards) {
        const same = Object.entries(preset.colors).every(
          ([slot, value]) => state.colors[slot as keyof typeof state.colors] === value,
        );
        el.setAttribute('aria-pressed', String(same));
      }
    },
  };
}

export function tunePanel({ store, t }: Context): Panel {
  type NumberKey = { [K in keyof Recipe]: Recipe[K] extends number ? K : never }[keyof Recipe];
  const make = (key: NumberKey, max = 100) => ({
    key,
    ...slider(t[key], { min: 0, max }, (value) => store.tune({ [key]: value }, `tune:${key}`)),
  });
  const sliders = [
    make('contrast'), make('vivid'), make('harmony'), make('tintHue', 359), make('tint'), make('depth'),
  ];
  sliders.find((s) => s.key === 'tintHue')!.el.classList.add('hue');
  const mode = segmented(
    t.mode,
    [
      { value: 'dark', label: t.dark },
      { value: 'light', label: t.light },
    ],
    store.state.recipe.mode,
    (value) => store.tune({ mode: value }, ''),
  );
  // Denetim bölümü aşağıda kaldığı için sonucun özeti sürgülerin yanında da durur.
  const verdict = h('button', {
    type: 'button',
    class: 'verdict compact',
    onClick: () => {
      const target = document.getElementById('audit-title');
      target?.scrollIntoView({ block: 'start' });
      target?.focus({ preventScroll: true });
    },
  });
  return {
    el: h(
      'section',
      { class: 'group', 'aria-labelledby': 'tune-title' },
      h('h2', { id: 'tune-title' }, t.tune),
      h('p', { class: 'hint' }, t.tuneHint),
      mode.el,
      ...sliders.map((s) => s.el),
      verdict,
    ),
    update({ recipe, colors }) {
      const checks = audit(colors);
      const bad = checks.filter((check) => !check.pass).length;
      verdict.className = `verdict compact ${bad ? 'is-bad' : 'is-ok'}`;
      verdict.replaceChildren(icon(bad ? 'warn' : 'check'), bad ? t.failed(bad, checks.length) : t.passed(checks.length));
      mode.set(recipe.mode);
      for (const s of sliders) {
        s.set(recipe[s.key], s.key === 'tintHue' ? `${recipe.tintHue}°` : String(recipe[s.key]));
      }
    },
  };
}
