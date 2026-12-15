import { action, element, image } from '../dom';
import { doors, rooms, type Door, type Finding, type Layout, type Lock, type Room } from './routes';
import { places, settings, thresholds } from './story';

export function portArt(name: string, className = ''): HTMLImageElement {
  if (name.startsWith('kai-')) return image(`world/narrative/portraits/${name}.png`, className);
  return image(`world/port/${name}.png`, className);
}

export function keyTag(key: Lock): HTMLElement {
  const tag = element('span', `pq-tag pq-${key}`, settings[key]);
  if (key === 'red' || key === 'both') tag.prepend(portArt('red-key'));
  if (key === 'blue' || key === 'both') tag.prepend(portArt('blue-key'));
  return tag;
}

function trail(mark: Door, finding?: Finding): HTMLElement {
  const line = element('i', `pq-track pq-${mark}`);
  if (finding?.steps.includes(mark)) line.classList.add('pq-traced', `pq-step-${finding.steps.indexOf(mark)}`);
  return line;
}

function mapBase(finding?: Finding): HTMLElement {
  const map = element('div', 'pq-plan', ...doors.map((door) => trail(door, finding)));
  map.setAttribute('role', 'group');
  map.setAttribute('aria-label', '川港の見取り図');
  return map;
}

function location(room: Room): [HTMLImageElement, HTMLElement] {
  return [portArt(room, 'pq-house'), element('strong', '', places[room])];
}

export function searchMap(selected: Room | undefined, look: (room: Room) => void): HTMLElement {
  const map = mapBase();
  for (const room of rooms) {
    const place = action('', () => { look(room); }, `pq-place pq-${room}`);
    place.append(...location(room));
    place.dataset.room = room;
    place.setAttribute('aria-pressed', String(selected === room));
    map.append(place);
  }
  return map;
}

export function gateMap(layout: Layout, edit: (door: Door) => void, finding?: Finding): HTMLElement {
  const map = mapBase(finding);
  for (const room of rooms) {
    const town = element('div', `pq-place pq-${room}`, ...location(room));
    if (finding?.stops.includes(room)) town.classList.add('pq-visited');
    if (room === finding?.target) town.classList.add('pq-target');
    map.append(town);
  }
  for (const door of doors) {
    const value = layout.locks[door];
    const gate = action('', () => { edit(door); }, `pq-gate pq-${door}`);
    gate.dataset.door = door;
    gate.append(element('span', '', thresholds[door]), keyTag(value));
    const blocked = finding?.blocked.includes(door);
    if (blocked) gate.classList.add('pq-blocked');
    if (finding?.steps.includes(door)) gate.classList.add('pq-walked');
    gate.setAttribute('aria-label', `${thresholds[door]}・${settings[value]}${blocked ? '・足止め' : ''}`);
    map.append(gate);
  }
  return map;
}
