import type { ViewChild } from '@future-standard-ui/view';
import { createRoot } from '@future-standard-ui/view/dom';
import { serialize } from '@future-standard-ui/view/testing';
import { fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { describeLoadingButton } from './describe';
import { LoadingButton } from './LoadingButton';
import { LOADING_BUTTON_CASES, type LoadingButtonCase } from './LoadingButton.cases';

/** Every case drawn by one renderer, as text: a heading per case, then its markup. */
const record = (draw: (item: LoadingButtonCase) => string[]) =>
  `${LOADING_BUTTON_CASES.map((item) => [`# ${item.name}`, ...draw(item)].join('\n')).join('\n\n')}\n`;

const drawPlain = (view: ViewChild) => {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  root.render(view);
  return { container, root, button: () => container.querySelector('button') as HTMLButtonElement };
};

afterEach(() => document.body.replaceChildren());

describe('LoadingButton', () => {
  // The baseline was recorded from the React component as it was before it drew a description.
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

  it('plain DOM draws every case exactly as React does', async () => {
    const output = record((item) => {
      const { container, root } = drawPlain(
        describeLoadingButton(
          { ...item.options, class: item.className, attrs: item.attrs },
          item.label
        )
      );
      const lines = serialize(container);
      root.destroy();
      return lines;
    });
    await expect(output).toMatchFileSnapshot('../baselines/loading-button.txt');
  });

  it('cannot be pressed while loading, in React', () => {
    const onClick = vi.fn();
    const { getByRole, rerender } = render(<LoadingButton onClick={onClick}>Submit</LoadingButton>);
    fireEvent.click(getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <LoadingButton loading onClick={onClick}>
        Submitting...
      </LoadingButton>
    );
    fireEvent.click(getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(getByRole('button')).toBeDisabled();
  });

  it('starts and stops loading in place on a plain page: same element, still focused', () => {
    const onClick = vi.fn();
    const { root, button } = drawPlain(describeLoadingButton({ onClick }, 'Submit'));
    const before = button();
    before.focus();
    before.click();
    expect(onClick).toHaveBeenCalledTimes(1);

    root.render(describeLoadingButton({ onClick, loading: true }, 'Submitting...'));
    expect(button()).toBe(before);
    expect(before.disabled).toBe(true);
    expect(before.querySelector('span')).not.toBeNull();
    expect(before.textContent).toBe('Submitting...');
    before.click();
    expect(onClick).toHaveBeenCalledTimes(1);

    root.render(describeLoadingButton({ onClick }, 'Submit'));
    expect(button()).toBe(before);
    expect(before.disabled).toBe(false);
    expect(before.querySelector('span')).toBeNull();
    expect(before.textContent).toBe('Submit');
  });
});
