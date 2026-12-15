type Child = Node | string | null | undefined | false;
type Props = Record<string, unknown>;

/**
 * Küçük öğe kurucu. onX → olay, class/data-/aria- → öznitelik, kalanı özellik.
 * Metinler her zaman textNode'dur; HTML olarak yorumlanmaz.
 */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Props = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null) continue;
    if (key.startsWith('on')) {
      el.addEventListener(key.slice(2).toLowerCase(), value as EventListener);
    } else if (key in el && !key.includes('-') && key !== 'list' && key !== 'form') {
      (el as unknown as Props)[key] = value;
    } else if (value !== false || key.startsWith('aria-')) {
      el.setAttribute(key, value === true && !key.startsWith('aria-') ? '' : String(value));
    }
  }
  el.append(...children.filter((child): child is Node | string => Boolean(child)));
  return el;
}

const PATHS = {
  undo: 'M4 8h9a5 5 0 0 1 0 10H8M4 8l4-4M4 8l4 4',
  redo: 'M20 8h-9a5 5 0 0 0 0 10h5M20 8l-4-4M20 8l-4 4',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  unlock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 6.8-1.2',
  close: 'M6 6l12 12M18 6L6 18',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  warn: 'M12 4l9 16H3zM12 10v4.5M12 17.2v.3',
  plus: 'M12 5v14M5 12h14',
  arrow: 'M5 12h14M13 6l6 6-6 6',
} as const;

export function icon(name: keyof typeof PATHS): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', PATHS[name]);
  svg.append(path);
  return svg;
}

/** `ters tırnak` içini <code> yapar, satır sonlarını korur. */
export function rich(text: string): (Node | string)[] {
  return text.split(/`([^`]+)`/).map((part, i) => (i % 2 ? h('code', {}, part) : part));
}

export function saveFile(name: string, content: BlobPart, type = 'application/octet-stream'): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = h('a', { href: url, download: name });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export interface Segment<T extends string> {
  el: HTMLElement;
  set(value: T): void;
}

/** Yerel radyo düğmeleriyle bölmeli seçici: ok tuşları kendiliğinden çalışır. */
export function segmented<T extends string>(
  label: string,
  options: readonly { value: T; label: string }[],
  value: T,
  onChange: (value: T) => void,
): Segment<T> {
  const group = `seg-${Math.random().toString(36).slice(2)}`;
  const inputs = options.map((option) =>
    h('input', {
      type: 'radio',
      name: group,
      value: option.value,
      checked: option.value === value,
      onChange: () => onChange(option.value),
    }),
  );
  const el = h(
    'div',
    { class: 'seg', role: 'radiogroup', 'aria-label': label },
    ...options.map((option, i) => h('label', {}, inputs[i]!, h('span', {}, option.label))),
  );
  return {
    el,
    set: (next) => inputs.forEach((input) => (input.checked = input.value === next)),
  };
}
