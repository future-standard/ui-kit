import { describe, expect, it } from 'vitest';
import { mountReact } from './mountReact';
import { runScenario } from './run';
import { scenarios } from './scenarios';

/**
 * The React renderer against the recorded baselines. The same scenarios and the same baseline
 * files are used for every renderer, so "matches the baseline" is what parity means.
 *
 * Re-record deliberately with `pnpm --filter @future-standard-ui/table-testkit exec vitest run -u` and
 * review the diff: a changed baseline is a change to what consumers get.
 */
describe('React renderer', () => {
  it.each(
    scenarios.map((scenario) => [scenario.id, scenario] as const)
  )('%s', async (id, scenario) => {
    await expect(runScenario(scenario, mountReact)).toMatchFileSnapshot(`../baselines/${id}.txt`);
  });
});
