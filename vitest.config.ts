import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    coverage: {
      include: ['game/bridge.ts', 'game/journey.ts', 'game/overlay-history.ts', 'game/incident.ts', 'game/receiver.ts', 'game/order-card.ts', 'game/port/routes.ts'],
      thresholds: { statements: 94, branches: 90, functions: 94, lines: 97 },
      reporter: ['text-summary'],
    },
  },
});
