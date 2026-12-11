import { diffLines, serialize } from '@future-standard-ui/view/testing';
import type { Mount, Scenario } from './scenario';

/**
 * Mount a scenario, perform its steps, and return the transcript: the full markup once, then for
 * every step the callbacks fired and the lines of markup that changed.
 */
export const runScenario = (scenario: Scenario, mount: Mount): string => {
  const events: string[] = [];
  const mounted = mount(scenario, (event) => events.push(event));
  const out: string[] = [`# ${scenario.id}`, `# ${scenario.covers}`, '', '## initial'];

  let current = serialize(mounted.container);
  out.push(...current);

  for (const step of scenario.steps ?? []) {
    events.length = 0;
    if ('click' in step) {
      const matches = mounted.container.querySelectorAll<HTMLElement>(step.click);
      const target = matches[step.nth ?? 0];
      if (!target) {
        throw new Error(
          `${scenario.id}: step "${step.label}" found no element for ${step.click} [${step.nth ?? 0}]`
        );
      }
      mounted.act(() => target.click());
    } else {
      mounted.act(() => mounted.update(step.update));
    }
    const next = serialize(mounted.container);
    const changes = diffLines(current, next);
    out.push('', `## ${step.label}`);
    out.push(...events.map((event) => `! ${event}`));
    out.push(...(changes.length > 0 ? changes : ['(markup unchanged)']));
    current = next;
  }

  mounted.unmount();
  return `${out.join('\n')}\n`;
};
