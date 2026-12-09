import { describe, expect, it } from 'vitest';
import { mountDom } from './mountDom';
import { runScenario } from './run';
import { scenarios } from './scenarios';

/**
 * The plain-DOM renderer against the SAME baseline files the React renderer is checked against.
 * Passing here means: with no framework at all, the table draws the same markup and reports the
 * same callbacks as the React table, before and after every scripted interaction.
 */
const PENDING: Record<string, string> = {
  'cells-gallery':
    'needs the 13 cell types that are still React components (Phase 5 moves them to descriptions)',
};

describe('plain-DOM renderer', () => {
  const ready = scenarios.filter((scenario) => !(scenario.id in PENDING));

  it.each(ready.map((scenario) => [scenario.id, scenario] as const))('%s', async (id, scenario) => {
    await expect(runScenario(scenario, mountDom)).toMatchFileSnapshot(`../baselines/${id}.txt`);
  });

  for (const [id, reason] of Object.entries(PENDING)) {
    it.todo(`${id}: ${reason}`);
  }
});
