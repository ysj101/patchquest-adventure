import type { VulnerabilityCategory } from '../contract';
import { h } from './dom';
import type { MissionEntry } from './mission-table';

interface HomeCategory {
  label: string;
  icon: string;
  tone: string;
  categories: readonly VulnerabilityCategory[];
}

const CATEGORIES: readonly HomeCategory[] = [
  { label: 'アクセスを守る', icon: 'shield', tone: 'blue', categories: ['authentication', 'authorization'] },
  { label: 'データを守る', icon: 'folder', tone: 'green', categories: ['data-access', 'input-validation', 'output-encoding'] },
  { label: '設定を見直す', icon: 'settings', tone: 'purple', categories: ['misconfiguration'] },
];

export function showQuestList(table: HTMLElement): void {
  table.querySelector<HTMLElement>('#table-title')?.focus();
}

function filterRows(table: HTMLElement, category: HomeCategory | null): void {
  const categories: readonly string[] | undefined = category?.categories;
  for (const row of table.querySelectorAll<HTMLElement>('.mission-row')) {
    row.hidden = !!categories && !categories.includes(row.dataset.category ?? '');
  }
}

export function homeCategories(entries: MissionEntry[], table: HTMLElement): HTMLElement | null {
  const visible = new Set(entries.map(({ pack }) => pack.manifest.vulnerability?.category));
  const categories = CATEGORIES.filter(({ categories }) => categories.some((category) => visible.has(category)));
  if (categories.length === 0) return null;

  const reset = h('button', { type: 'button', class: 'button button-quiet', hidden: true, on: { click: () => select(null) } }, 'すべての課題を表示');
  const buttons = categories.map((category) => h('button', {
    type: 'button', class: `category-tile category-${category.tone}`, 'aria-pressed': 'false',
    on: { click: () => select(category) },
  }, h('img', { src: `./assets/adventure/icons/${category.icon}.svg`, alt: '' }), category.label,
  h('img', { src: './assets/adventure/icons/chevron-right.svg', alt: '' })));

  function select(category: HomeCategory | null): void {
    filterRows(table, category);
    buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(categories[index] === category)));
    reset.hidden = category === null;
    showQuestList(table);
  }

  table.querySelector('#table-title')?.after(reset);
  return h('nav', { class: 'category-grid', 'aria-label': '課題の分類' }, ...buttons);
}
