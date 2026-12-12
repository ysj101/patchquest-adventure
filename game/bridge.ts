export interface Signals {
  power: boolean;
  keeper: boolean;
}

export type Relay = ReadonlySet<keyof Signals>;

export function bridgeDown(relay: Relay, signals: Signals): boolean {
  return relay.size > 0 && [...relay].every((key) => signals[key]);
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
