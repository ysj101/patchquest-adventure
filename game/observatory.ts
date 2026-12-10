import { action, element, image } from './dom';
import { archiveSeal, letterSeal, matchesSealStart, sealSampleLength } from './seal';

const letters = [
  { name: '青い紐の便り', message: '霧が明けたら、川沿いの展望灯を消してください。' },
  { name: '琥珀の紐の便り', message: '霧が明けたら、川沿いの展望灯をともしてください。' },
  { name: '緑の紐の便り', message: '霧が晴れたら、川沿いの展望灯をともしてください。' },
];

export function mistObservatory(restore: () => void): HTMLElement {
  const scene = element('section', 'scene arrival-scene');
  const letter = element('article', 'letter');
  const feedback = element('p', 'reaction');
  feedback.setAttribute('role', 'status');
  const progress = element('p', 'instruction', '違う便りを仕分けてから、控えと同じ便りをリオに届けよう');
  const comparison = makeComparison(progress, feedback, restore);
  const choices = letters.map((sealed) => letterChoice(sealed, letter, feedback, comparison));
  scene.append(element('h1', 'place-title', '霧の観測所'),
    image('characters/explorer-back.png', 'traveller observatory-traveller'),
    element('div', 'observatory-desk',
      element('p', 'speech', '観測員のリオ「展望灯をともしたいけど便りが混ざっちゃった」'),
      element('p', 'instruction', '便りを開いて文面から作る目印「封印（ハッシュ）」を計算しよう'),
      progress, element('div', 'letters', ...choices), letter, feedback));
  return scene;
}

function letterChoice({ name, message }: typeof letters[number], letter: HTMLElement, feedback: HTMLElement, comparison: Comparison): HTMLButtonElement {
  const markSorted = () => { choice.textContent = `${name}（仕分け済み）`; };
  const choice = action(name, () => {
    feedback.textContent = '';
    showLetter(letter, name, message, feedback, (calculated, playerFoundMatch, controls) => {
      comparison(calculated, playerFoundMatch, controls, markSorted);
    });
  });
  return choice;
}

function makeComparison(progress: HTMLElement, feedback: HTMLElement, restore: () => void) {
  let sorted = false;
  return (calculated: string, playerFoundMatch: boolean, controls: HTMLElement, markSorted: () => void) => {
    const matches = calculated === archiveSeal;
    if (matches !== playerFoundMatch) {
      feedback.textContent = '判断が封印の並びと合わないので左からもう一度見比べよう';
    } else if (!matches) {
      sorted = true;
      markSorted();
      progress.textContent = '次は控えと同じ便りをリオに届けよう';
      feedback.textContent = '封印が控えと違う便りを仕分けたよ';
    } else if (!sorted) {
      feedback.textContent = '控えと同じ封印だね！ 違う封印の便りも仕分けてから届けよう';
    } else {
      feedback.textContent = '封印が最後まで同じだね';
      const deliver = action('リオに届ける', restore, 'gold');
      controls.replaceChildren(deliver);
      deliver.focus();
    }
  };
}

type Comparison = ReturnType<typeof makeComparison>;
type Compare = (calculated: string, playerFoundMatch: boolean, controls: HTMLElement) => void;

function showLetter(letter: HTMLElement, name: string, message: string, feedback: HTMLElement, compare: Compare): void {
  const calculate = action('封印を計算する', () => {
    void printSeals(calculate, letter, message, feedback, compare);
  }, 'gold');
  letter.replaceChildren(element('h2', '', name), element('p', '', message), calculate);
  calculate.focus();
}

async function printSeals(calculate: HTMLButtonElement, letter: HTMLElement, message: string, feedback: HTMLElement, compare: Compare): Promise<void> {
  if (calculate.disabled) return;
  calculate.disabled = true;
  try {
    const calculated = await letterSeal(message);
    if (calculate.parentElement !== letter) return;
    showComparison(calculate, calculated, feedback, compare);
  } catch {
    if (calculate.parentElement !== letter) return;
    feedback.textContent = '封印を計算できないので HTTPS または localhost で開いて試そう';
    calculate.disabled = false;
  }
}

function showComparison(calculate: HTMLButtonElement, calculated: string, feedback: HTMLElement, compare: Compare): void {
  const error = element('p', 'sample-error');
  error.id = 'seal-sample-error';
  const sample = sealSampleInput(error);
  const controls = element('div', 'letters');
  const record = (matches: boolean) => {
    if (matchesSealStart(sample.value, calculated)) {
      markSample(sample, error, '');
      compare(calculated, matches, controls);
    } else {
      markSample(sample, error, '便りの封印の太字を見て先頭の4文字を入れよう');
      feedback.textContent = '';
      sample.focus();
    }
  };
  controls.append(action('控えと違う', () => { record(false); }), action('控えと同じ', () => { record(true); }));
  calculate.replaceWith(sealPair(calculated), element('p', '', '二つの封印を左から見比べて同じか確かめよう'),
    element('label', 'seal-record', '便りの封印の先頭4文字', sample), error, controls);
  sample.focus();
}

function sealSampleInput(error: HTMLElement): HTMLInputElement {
  const sample = element('input', 'seal-sample');
  sample.type = 'text';
  sample.maxLength = sealSampleLength;
  sample.spellcheck = false;
  sample.autocapitalize = 'off';
  sample.autocomplete = 'off';
  sample.setAttribute('aria-describedby', error.id);
  return sample;
}

function markSample(sample: HTMLInputElement, error: HTMLElement, message: string): void {
  error.textContent = message;
  if (message) sample.setAttribute('aria-invalid', 'true');
  else sample.removeAttribute('aria-invalid');
}

function sealPair(calculated: string): HTMLElement {
  return element('dl', 'archive',
    element('dt', '', '控えの封印'), printSeal(archiveSeal),
    element('dt', '', '便りの封印'), printSeal(calculated));
}

function printSeal(seal: string): HTMLElement {
  return element('dd', '', element('code', '',
    element('strong', '', seal.slice(0, sealSampleLength)), seal.slice(sealSampleLength)));
}
