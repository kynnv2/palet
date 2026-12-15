import { audit, fixAll, suggestFix, type Check } from '../core/audit';
import { wcag } from '../core/contrast';
import { simulate } from '../core/cvd';
import { ANSI, type Colors, type Slot } from '../core/theme';
import type { Context, Panel } from './context';
import { h, icon } from './dom';
import type { State } from './store';

/** Yuvarlama, geçmeyen bir oranı geçmiş göstermesin diye aşağı yuvarlanır. */
const ratio = (value: number): string => (Math.floor(value * 100) / 100).toFixed(2);

export function auditPanel({ store, t }: Context): Panel {
  const status = h('p', { class: 'verdict', role: 'status' });
  const fix = h(
    'button',
    {
      type: 'button',
      class: 'btn primary',
      onClick: () => store.setColors(fixAll(store.state.colors, new Set(store.state.locks))),
    },
    t.fixAll,
  );
  const list = h('ul', { class: 'issues' });
  const table = h('tbody');
  const matrix = h('table', { class: 'matrix mono' });
  const all = h(
    'details',
    { onToggle: () => all.open && drawTable(store.state) },
    h('summary', {}, t.allChecks),
    h(
      'div',
      { class: 'scroll', tabIndex: 0, role: 'region', 'aria-label': t.allChecks },
      h(
        'table',
        { class: 'checks' },
        h('thead', {}, h('tr', {}, ...['Aa', t.pair, 'WCAG', 'APCA', t.status].map((text) => h('th', { scope: 'col' }, text)))),
        table,
      ),
    ),
  );
  const grid = h(
    'details',
    { onToggle: () => grid.open && drawMatrix(store.state.colors) },
    h('summary', {}, t.matrix),
    h('p', { class: 'hint' }, t.matrixHint),
    h('div', { class: 'scroll', tabIndex: 0, role: 'region', 'aria-label': t.matrix }, matrix),
  );

  const sample = (colors: Colors, check: Check): HTMLElement => {
    const el = h('span', { class: 'sample mono', 'aria-hidden': 'true' });
    if (check.kind === 'separate') {
      for (const slot of [check.a, check.b]) {
        const half = h('i');
        half.style.background = simulate(colors[slot], check.vision);
        el.append(half);
      }
    } else {
      el.textContent = 'Aa';
      el.style.color = colors[check.kind === 'contrast' ? check.text : check.adjust];
      el.style.background = colors[check.kind === 'contrast' ? check.on : 'background'];
    }
    return el;
  };

  const describe = (check: Check): [title: string, detail: string] => {
    const name = (slot: Slot) => t.slots[slot];
    if (check.kind === 'contrast') {
      return [
        t.on(name(check.text), name(check.on)),
        `${ratio(check.wcag)}:1 · Lc ${Math.floor(Math.abs(check.apca))}; ${t.contrastFail(check.minWcag, check.minApca)}`,
      ];
    }
    if (check.kind === 'meaning') return [name(check.adjust), t.meaningFail(name(check.adjust))];
    return [
      [`${name(check.a)} / ${name(check.b)}`, t.inVision[check.vision]].filter(Boolean).join(' · '),
      t.separateFail(name(check.a), name(check.b)),
    ];
  };

  const issue = (state: State, check: Check): HTMLElement => {
    const locks = new Set(state.locks);
    const patch = suggestFix(state.colors, check, locks);
    const [title, detail] = describe(check);
    let action: HTMLElement;
    if (patch) {
      const [slot, hex] = Object.entries(patch)[0]! as [Slot, string];
      const before = h('i');
      const after = h('i');
      before.style.background = state.colors[slot];
      after.style.background = hex;
      action = h(
        'button',
        {
          type: 'button',
          class: 'btn small',
          'aria-label': `${t.fix}: ${t.slots[slot]} ${state.colors[slot]} → ${hex}`,
          onClick: () => {
            store.setColors(patch);
            // Düğme listeden kalkınca klavye odağı boşa düşmesin.
            (list.querySelector('button') ?? all.querySelector('summary'))?.focus();
          },
        },
        h('span', { class: 'swap', 'aria-hidden': 'true' }, before, icon('arrow'), after),
        t.fix,
      );
    } else {
      action = h('p', { class: 'hint' }, locks.has(check.adjust) ? t.noFixLocked : t.noFix);
    }
    return h('li', {}, sample(state.colors, check), h('div', {}, h('strong', {}, title), h('p', { class: 'hint' }, detail)), action);
  };

  const drawTable = (state: State) => {
    table.replaceChildren(
      ...audit(state.colors).map((check) => {
        const mark = h('td', { class: check.pass ? 'is-ok' : 'is-bad' }, icon(check.pass ? 'check' : 'warn'), check.pass ? t.ok : t.bad);
        const contrast = check.kind === 'contrast';
        const value = check.kind === 'separate' ? `ΔE ${check.value.toFixed(2)}` : '–';
        return h(
          'tr',
          {},
          h('td', {}, sample(state.colors, check)),
          h('th', { scope: 'row' }, describe(check)[0]),
          h('td', { class: 'mono' }, contrast ? ratio(check.wcag) : value),
          h('td', { class: 'mono' }, contrast ? `Lc ${Math.floor(Math.abs(check.apca))}` : '–'),
          mark,
        );
      }),
    );
  };

  const drawMatrix = (colors: Colors) => {
    const grounds: Slot[] = ['background', 'selection', ...ANSI];
    const texts: Slot[] = ['foreground', 'background', ...ANSI];
    matrix.replaceChildren(
      h('thead', {}, h('tr', {}, h('td'), ...grounds.map((slot) => h('th', { scope: 'col' }, t.slots[slot])))),
      h(
        'tbody',
        {},
        ...texts.map((text) =>
          h(
            'tr',
            {},
            h('th', { scope: 'row' }, t.slots[text]),
            ...grounds.map((ground) => {
              const value = wcag(colors[text], colors[ground]);
              const cell = h('td', { class: value < 3 ? 'low' : '' }, value.toFixed(1));
              cell.style.background = colors[ground];
              cell.style.color = colors[text];
              return cell;
            }),
          ),
        ),
      ),
    );
  };

  return {
    el: h(
      'section',
      { class: 'audit', 'aria-labelledby': 'audit-title' },
      h('div', { class: 'title' }, h('h2', { id: 'audit-title', tabIndex: -1 }, t.audit), h('p', { class: 'hint' }, t.auditIntro)),
      h('div', { class: 'verdict-row' }, status, fix),
      list,
      all,
      grid,
    ),
    update(state) {
      const checks = audit(state.colors);
      const bad = checks.filter((check) => !check.pass);
      const text = bad.length ? t.failed(bad.length, checks.length) : t.passed(checks.length);
      status.className = `verdict ${bad.length ? 'is-bad' : 'is-ok'}`;
      // Ekran okuyucu her sürgü adımında aynı cümleyi tekrarlamasın.
      if (status.textContent !== text) status.replaceChildren(icon(bad.length ? 'warn' : 'check'), text);
      fix.hidden = bad.length === 0;
      list.replaceChildren(...bad.map((check) => issue(state, check)));
      if (all.open) drawTable(state);
      if (grid.open) drawMatrix(state.colors);
    },
  };
}
