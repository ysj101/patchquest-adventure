import { adventure, catalog } from '@catalog';
import { nextExerciseState } from '../contract';
import type { ExerciseSnapshot } from '../orchestrator/types';

type Location = (typeof adventure)[number];
export interface Quest {
  place: Location;
  pack: (typeof catalog.packs)[number];
}

export const quests: readonly Quest[] = adventure.map((place) => {
  const pack = catalog.packs.find(({ manifest }) => manifest.id === place.id);
  if (!pack) throw new Error(`クエストの教材が見つかりません: ${place.id}`);
  return { place, pack };
});

export const questKey = ({ pack }: Quest): string => `${pack.manifest.id}@${pack.manifest.version}`;

export interface Journey {
  active: string | null;
  cleared: string[];
  previews: boolean;
}

const JOURNEY_KEY = 'patchquest-adventure-journey-v1';

export function loadJourney(): Journey {
  const empty = { active: null, cleared: [], previews: false };
  try {
    const raw = localStorage.getItem(JOURNEY_KEY);
    const saved: unknown = raw === null ? null : JSON.parse(raw);
    if (!saved || typeof saved !== 'object' || !('active' in saved) || !('cleared' in saved)) return empty;
    return {
      active: typeof saved.active === 'string' ? saved.active : null,
      cleared: Array.isArray(saved.cleared) ? saved.cleared.filter((key: unknown): key is string => typeof key === 'string') : [],
      previews: 'previews' in saved && saved.previews === true,
    };
  } catch {
    return empty;
  }
}

export function saveJourney(journey: Journey): boolean {
  try {
    localStorage.setItem(JOURNEY_KEY, JSON.stringify(journey));
    return true;
  } catch {
    return false;
  }
}

export function recommend(journey: Journey, after?: Quest): Quest | undefined {
  const remaining = availableQuests(journey).filter((quest) => !journey.cleared.includes(questKey(quest)));
  const active = remaining.find((quest) => quest.place.id === journey.active);
  if (!after && active) return active;
  return remaining.find((quest) => quest !== after);
}

export function availableQuests(journey: Journey): readonly Quest[] {
  return quests.filter(({ pack }) => journey.previews || pack.manifest.release === 'stable');
}

export function verified({ attempt, defenseCurrent }: ExerciseSnapshot): boolean {
  return defenseCurrent && attempt.lastVerification?.passed === true && attempt.lastVerification.configHash === attempt.configHash;
}

export const canVerify = (snapshot: ExerciseSnapshot): boolean =>
  nextExerciseState(snapshot.attempt.state, 'verification-started') !== undefined;
