import { action, image } from './dom';

export function prop(name: string): HTMLImageElement {
  return image(`world/narrative/props/${name}.png`, 'prop');
}

export function trialButton(run: () => void): HTMLButtonElement {
  const button = action('試運転する', run, 'gold trial');
  button.prepend(prop('signal-bell'));
  return button;
}
