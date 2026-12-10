import { h } from './dom';

const ASSETS = './assets/adventure';

export function art(file: string, className?: string): HTMLImageElement {
  return h('img', { src: `${ASSETS}/${file}`, class: className, alt: '', draggable: false });
}

export const icon = (name: string): HTMLImageElement => art(`icons/${name}.svg`, 'game-icon');

export function button(label: string, run: () => void, options: { primary?: boolean; image?: string; disabled?: boolean } = {}): HTMLButtonElement {
  const { primary, image, disabled } = options;
  return h('button', { type: 'button', class: primary ? 'game-button game-gold' : 'game-button', disabled, on: { click: run } },
    image ? icon(image) : null, label);
}

export function questLandscape(pose: 'idle' | 'back', landscape: 'cave' | 'overworld'): HTMLElement {
  return h('div', { class: 'game-cave', 'data-landscape': landscape, 'aria-hidden': true },
    art('objects/chest-closed.svg', 'game-chest'),
    art(`characters/explorer-${pose}.png`, 'game-explorer'),
  );
}

export function progress(label: string, steps: readonly { name: string; state: 'done' | 'current' | 'next' }[]): HTMLElement {
  return h('ol', { class: 'game-progress', 'aria-label': label }, ...steps.map(({ name, state }) =>
    h('li', { 'data-status': state, 'aria-current': state === 'current' ? 'step' : undefined },
      state === 'done' ? icon('check') : null, h('span', { class: 'visually-hidden' }, name))));
}
