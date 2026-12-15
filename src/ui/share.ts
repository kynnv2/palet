import { slugify } from '../core/theme';
import { PNG_HEIGHT, PNG_WIDTH, renderPng } from '../preview/render-png';
import { themeOf, type Context } from './context';
import { copyText, h, icon, saveFile } from './dom';

export function openShare({ store, t, lang, toast }: Context): void {
  store.persist();
  const theme = themeOf(store.state, t);
  const link = h('input', {
    class: 'field mono',
    id: 'share-link',
    readOnly: true,
    value: location.href,
    onFocus: () => link.select(),
  });
  const image = h('img', { alt: t.imageAlt(theme.name), width: PNG_WIDTH, height: PNG_HEIGHT });
  let blob: Blob | null = null;
  const save = h(
    'button',
    {
      type: 'button',
      class: 'btn',
      disabled: true,
      onClick: () => blob && saveFile(`${slugify(theme.name)}-palet.png`, blob, 'image/png'),
    },
    t.downloadImage,
  );
  const dialog = h(
    'dialog',
    {
      'aria-labelledby': 'share-title',
      onClose: () => {
        URL.revokeObjectURL(image.src);
        dialog.remove();
      },
    },
    h(
      'div',
      { class: 'plugin-head' },
      h('h2', { id: 'share-title' }, t.shareTitle),
      h('button', { type: 'button', class: 'btn small square', 'aria-label': t.close, onClick: () => dialog.close() }, icon('close')),
    ),
    h('p', { class: 'hint' }, t.shareIntro),
    h('label', { class: 'stack', htmlFor: 'share-link' }, h('span', { class: 'label' }, t.link), link),
    h(
      'button',
      {
        type: 'button',
        class: 'btn primary',
        onClick: async () => {
          const ok = await copyText(link.value);
          if (!ok) link.select();
          toast(ok ? t.copied : t.copyFailed);
        },
      },
      t.copyLink,
    ),
    h('p', { class: 'label' }, t.image),
    image,
    save,
  );
  document.body.append(dialog);
  dialog.showModal();
  renderPng(theme, lang).then(
    (result) => {
      blob = result;
      image.src = URL.createObjectURL(result);
      save.disabled = false;
    },
    () => toast(t.imageFailed),
  );
}
