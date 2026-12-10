import { action, element, image } from './dom';
import { archiveSeal, letterSeal } from './seal';

const letters = [
  { name: '青い紐の便り', message: '霧が明けたら、川沿いの展望灯を消してください。' },
  { name: '琥珀の紐の便り', message: '霧が明けたら、川沿いの展望灯をともしてください。' },
  { name: '緑の紐の便り', message: '霧が深くなったら、川沿いの展望灯をともしてください。' },
];

export function mistObservatory(restore: () => void): HTMLElement {
  const scene = element('section', 'scene arrival-scene');
  const letter = element('article', 'letter');
  const feedback = element('p', 'reaction');
  feedback.setAttribute('role', 'status');
  const choices = letters.map(({ name, message }) => action(name, () => {
    feedback.textContent = '';
    letter.replaceChildren(element('h2', '', name), element('p', '', message),
      action('封印を照らし合わせる', () => { void compare(message, letter, feedback, restore); }, 'gold'));
  }));
  const archive = element('details', 'archive', element('summary', '', '控えの封印を見る'), element('code', '', archiveSeal));
  scene.append(element('h1', 'place-title', '霧の観測所'),
    image('characters/explorer-back.png', 'traveller observatory-traveller'),
    element('div', 'observatory-desk',
      element('p', 'speech', '観測員のリオ「便りが混ざっちゃった。控えの封印と合う一通を探してくれる？」'),
      element('p', 'instruction', '紐を選んで便りを開こう。文面から作った封印を、控えと見比べられるよ。'),
      element('div', 'letters', ...choices),
      archive, letter, feedback));
  return scene;
}

async function compare(message: string, letter: HTMLElement, feedback: HTMLElement, restore: () => void): Promise<void> {
  const check = letter.querySelector('button');
  if (!check || check.disabled) return;
  check.disabled = true;
  try {
    const calculated = await letterSeal(message);
    if (check.parentElement !== letter) return;
    letter.append(element('details', 'archive', element('summary', '', 'この便りの封印を見る'), element('code', '', calculated)));
    if (calculated === archiveSeal) {
      check.replaceWith(action('観測員に届ける', restore, 'gold'));
      feedback.textContent = '封印が合った。リオに届けよう。';
    } else {
      check.remove();
      feedback.textContent = '封印が合わない。別の便りを開いてみよう。';
    }
  } catch {
    if (check.parentElement !== letter) return;
    feedback.textContent = '封印を計算できなかった。HTTPSかlocalhostで開いて、もう一度試そう。';
    check.disabled = false;
  }
}
