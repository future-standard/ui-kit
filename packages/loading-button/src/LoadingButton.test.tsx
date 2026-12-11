import { serialize } from '@future-standard-ui/view/testing';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LoadingButton } from './LoadingButton';
import { LOADING_BUTTON_CASES, type LoadingButtonCase } from './LoadingButton.cases';

/** Every case drawn by one renderer, as text: a heading per case, then its markup. */
const record = (draw: (item: LoadingButtonCase) => string[]) =>
  `${LOADING_BUTTON_CASES.map((item) => [`# ${item.name}`, ...draw(item)].join('\n')).join('\n\n')}\n`;

describe('LoadingButton', () => {
  it('React draws every case as recorded', async () => {
    const output = record((item) => {
      const { container, unmount } = render(
        <LoadingButton {...item.options} className={item.className} {...item.attrs}>
          {item.label}
        </LoadingButton>
      );
      const lines = serialize(container);
      unmount();
      return lines;
    });
    await expect(output).toMatchFileSnapshot('../baselines/loading-button.txt');
  });
});
