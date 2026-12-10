export function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  node.append(...children);
  return node;
}

export function image(path: string, className = '', alt = ''): HTMLImageElement {
  const artwork = element('img', className);
  artwork.src = `./assets/adventure/${path}`;
  artwork.alt = alt;
  return artwork;
}

export function action(label: string, click: () => void, className = 'secondary'): HTMLButtonElement {
  const button = element('button', className, label);
  button.type = 'button';
  button.addEventListener('click', click);
  return button;
}

export function focusHeading(heading: HTMLElement): void {
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}
