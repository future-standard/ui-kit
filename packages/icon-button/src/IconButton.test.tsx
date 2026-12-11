import { serialize } from '@future-standard-ui/view/testing';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { IconButton } from './IconButton';
import { ICON, ICON_BUTTON_CASES, type IconButtonCase } from './IconButton.cases';

/** Every case drawn by one renderer, as text: a heading per case, then its markup. */
const record = (draw: (item: IconButtonCase) => string[]) =>
  `${ICON_BUTTON_CASES.map((item) => [`# ${item.name}`, ...draw(item)].join('\n')).join('\n\n')}\n`;

describe('IconButton', () => {
  it('React draws every case as recorded', async () => {
    const output = record((item) => {
      const { container, unmount } = render(
        <IconButton
          icon={
            <svg aria-hidden='true' {...ICON.svg}>
              <path d={ICON.path} />
            </svg>
          }
          aria-label={item.label}
          {...item.options}
          className={item.className}
          {...item.attrs}
        />
      );
      const lines = serialize(container);
      unmount();
      return lines;
    });
    await expect(output).toMatchFileSnapshot('../baselines/icon-button.txt');
  });
});
