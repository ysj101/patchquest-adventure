export type Relay = 'disconnected' | 'either' | 'both';

export interface Signals {
  power: boolean;
  keeper: boolean;
}

export function bridgeDown(relay: Relay, { power, keeper }: Signals): boolean {
  switch (relay) {
    case 'disconnected': return false;
    case 'either': return power || keeper;
    case 'both': return power && keeper;
  }
}

const trials = [
  { power: false, keeper: false },
  { power: true, keeper: false },
  { power: false, keeper: true },
  { power: true, keeper: true },
];

export function inspectBridge(relay: Relay): Signals | undefined {
  return trials.find((signals) => bridgeDown(relay, signals) !== (signals.power && signals.keeper));
}
