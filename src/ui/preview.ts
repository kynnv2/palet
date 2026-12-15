import { simulateColors, VISIONS, type Vision } from '../core/cvd';
import { rolesOf } from '../core/roles';
import { SLOTS } from '../core/theme';
import { agentScene } from '../preview/agent';
import { editorScene } from '../preview/editor';
import { renderLines } from '../preview/render-dom';
import type { SceneId } from '../preview/scene';
import { shellScene } from '../preview/shell';
import type { Context, Panel } from './context';
import { h, segmented } from './dom';

export function previewPanel({ store, view, lang, t }: Context): Panel {
  const screen = h('div', { class: 'screen mono', tabIndex: 0, role: 'region' });
  const note = h('p', { class: 'hint', role: 'status' });
  const frame = h('div', { class: 'window' }, screen);

  const draw = () => {
    screen.setAttribute('aria-label', `${t.preview}: ${t.scenes[view.scene]}`);
    frame.dataset['scene'] = view.scene;
    const scene = { agent: agentScene, shell: shellScene, editor: editorScene }[view.scene](lang);
    const lines = renderLines(scene);
    if (view.scene === 'editor') {
      const files = lang === 'tr' ? ['sepet.ts', 'urun.ts', 'sepet.test.ts'] : ['cart.ts', 'item.ts', 'cart.test.ts'];
      screen.replaceChildren(
        h('div', { class: 'ed-tabs' }, ...files.map((file, i) => h('span', i === 0 ? { class: 'on' } : {}, file))),
        h(
          'div',
          { class: 'ed-body' },
          h(
            'div',
            { class: 'ed-tree' },
            h('b', {}, 'src'),
            ...files.map((file, i) => h('span', { class: ['on', '', 'new'][i]! }, file)),
            h('span', {}, 'README.md'),
          ),
          h('div', { class: 'ed-code' }, ...lines),
        ),
        h('div', { class: 'ed-status' }, h('b', {}, 'main'), h('span', {}, 'TypeScript'), h('span', {}, 'UTF-8')),
      );
    } else {
      screen.replaceChildren(...lines);
    }
    screen.scrollTop = 0;
  };

  const paint = () => {
    const colors = simulateColors(store.state.colors, view.vision);
    const roles = rolesOf(store.state.colors);
    for (const slot of SLOTS) frame.style.setProperty(`--t-${slot}`, colors[slot]);
    const shown = view.vision === 'normal' ? roles : rolesOf(colors);
    for (const [key, hex] of Object.entries(shown)) frame.style.setProperty(`--t-${key}`, hex);
  };

  const scenes = segmented<SceneId>(
    t.preview,
    (['agent', 'shell', 'editor'] as const).map((value) => ({ value, label: t.scenes[value] })),
    view.scene,
    (value) => {
      view.scene = value;
      draw();
    },
  );
  const vision = h(
    'select',
    {
      class: 'field',
      'aria-label': t.vision,
      onChange: () => {
        view.vision = vision.value as Vision;
        note.textContent = view.vision === 'normal' ? '' : t.visionNote;
        // Renk örnekleri de aynı görmeyle gösterilsin diye herkes yenilenir.
        document.dispatchEvent(new Event('palet:vision'));
      },
    },
    ...VISIONS.map((value) => h('option', { value }, t.visions[value])),
  );
  vision.value = view.vision;
  note.textContent = view.vision === 'normal' ? '' : t.visionNote;

  draw();
  return {
    el: h(
      'section',
      { class: 'preview', 'aria-labelledby': 'preview-title' },
      h('h2', { id: 'preview-title', class: 'sr' }, t.preview),
      h('div', { class: 'bar' }, scenes.el, vision),
      frame,
      note,
    ),
    update: paint,
  };
}
