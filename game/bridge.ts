export interface Signals {
  power: boolean;
  keeper: boolean;
}

export function bridgeState({ power, keeper }: Signals) {
  if (!power && !keeper) return 'off';
  if (!power) return 'needsPower';
  if (!keeper) return 'needsPermission';
  return 'down';
}
