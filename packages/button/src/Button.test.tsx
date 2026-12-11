import { serialize } from '@future-standard-ui/view/testing';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button } from './Button';
import { BUTTON_CASES, type ButtonCase } from './Button.cases';

/** Every case drawn by one renderer, as text: a heading per case, then its markup. */
const record = (draw: (item: ButtonCase) => string[]) =>
  `${BUTTON_CASES.map((item) => [`# ${item.name}`, ...draw(item)].join('\n')).join('\n\n')}\n`;

describe('Button', () => {
  it('React draws every case as recorded', async () => {
    const output = record((item) => {
      const { container, unmount } = render(
        <Button {...item.options} className={item.className} {...item.attrs}>
          {item.label}
        </Button>
      );
      const lines = serialize(container);
      unmount();
      return lines;
    });
    await expect(output).toMatchFileSnapshot('../baselines/button.txt');
  });
});
