import { h, type ViewChild } from '@future-standard-ui/view';
import { createRoot } from '@future-standard-ui/view/dom';
import { serialize } from '@future-standard-ui/view/testing';
import { fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { describeIconButton } from './describe';
import { IconButton } from './IconButton';
import { ICON, ICON_BUTTON_CASES, type IconButtonCase } from './IconButton.cases';

/** Every case drawn by one renderer, as text: a heading per case, then its markup. */
const record = (draw: (item: IconButtonCase) => string[]) =>
  `${ICON_BUTTON_CASES.map((item) => [`# ${item.name}`, ...draw(item)].join('\n')).join('\n\n')}\n`;

/** The test icon as a React element, and as a description for a page without React. */
const reactIcon = (
  <svg aria-hidden='true' {...ICON.svg}>
    <path d={ICON.path} />
  </svg>
);
const plainIcon: ViewChild = h(
  'svg',
  { attrs: { 'aria-hidden': 'true', ...ICON.svg } },
  h('path', { attrs: { d: ICON.path } })
);

const drawPlain = (view: ViewChild) => {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  root.render(view);
  return { container, root, button: () => container.querySelector('button') as HTMLButtonElement };
};

afterEach(() => document.body.replaceChildren());

describe('IconButton', () => {
  // The baseline was recorded from the React component as it was before it drew a description.
  it('React draws every case as recorded', async () => {
    const output = record((item) => {
      const { container, unmount } = render(
        <IconButton
          icon={reactIcon}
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

  it('plain DOM draws every case exactly as React does', async () => {
    const output = record((item) => {
      const { container, root } = drawPlain(
        describeIconButton(
          { ...item.options, label: item.label, class: item.className, attrs: item.attrs },
          plainIcon
        )
      );
      const lines = serialize(container);
      root.destroy();
      return lines;
    });
    await expect(output).toMatchFileSnapshot('../baselines/icon-button.txt');
  });

  it('is found by its accessible name and passes clicks through, in React', () => {
    const onClick = vi.fn();
    const { getByRole } = render(
      <IconButton icon={reactIcon} aria-label='Favourite' onClick={onClick} />
    );
    fireEvent.click(getByRole('button', { name: 'Favourite' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('has its accessible name and calls onClick, on a plain page', () => {
    const onClick = vi.fn();
    const { button } = drawPlain(describeIconButton({ label: 'Favourite', onClick }, plainIcon));
    expect(button().getAttribute('aria-label')).toBe('Favourite');
    button().click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
