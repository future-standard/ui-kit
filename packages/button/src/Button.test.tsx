import type { ViewChild } from '@future-standard-ui/view';
import { createRoot } from '@future-standard-ui/view/dom';
import { serialize } from '@future-standard-ui/view/testing';
import { fireEvent, render } from '@testing-library/react';
import { createRef, type MouseEvent } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button } from './Button';
import { BUTTON_CASES, type ButtonCase } from './Button.cases';
import { describeButton, splitButtonOptions } from './describe';

/** Every case drawn by one renderer, as text: a heading per case, then its markup. */
const record = (draw: (item: ButtonCase) => string[]) =>
  `${BUTTON_CASES.map((item) => [`# ${item.name}`, ...draw(item)].join('\n')).join('\n\n')}\n`;

/** Draw a description on a plain page: no React anywhere in this path. */
const drawPlain = (view: ViewChild) => {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  root.render(view);
  return { container, root, button: () => container.querySelector('button') as HTMLButtonElement };
};

afterEach(() => document.body.replaceChildren());

describe('Button', () => {
  // The baseline was recorded from the React component as it was before it drew a description.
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

  it('plain DOM draws every case exactly as React does', async () => {
    const output = record((item) => {
      const { container, root } = drawPlain(
        describeButton({ ...item.options, class: item.className, attrs: item.attrs }, item.label)
      );
      const lines = serialize(container);
      root.destroy();
      return lines;
    });
    await expect(output).toMatchFileSnapshot('../baselines/button.txt');
  });

  describe('in React', () => {
    it('passes clicks, the ref and native props through to the element', () => {
      // A React screen still receives React's own event, with the element on it.
      const pressed: Element[] = [];
      const onClick = vi.fn((event: MouseEvent<HTMLButtonElement>) => {
        pressed.push(event.currentTarget);
      });
      const ref = createRef<HTMLButtonElement>();
      const { getByRole } = render(
        <Button ref={ref} onClick={onClick} aria-describedby='hint'>
          Save
        </Button>
      );
      const button = getByRole('button', { name: 'Save' });
      fireEvent.click(button);
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(pressed).toEqual([button]);
      expect(ref.current).toBe(button);
      expect(button).toHaveAttribute('aria-describedby', 'hint');
    });

    it('cannot be pressed while disabled or loading', () => {
      const onClick = vi.fn();
      const { getByRole, rerender } = render(
        <Button disabled onClick={onClick}>
          Save
        </Button>
      );
      fireEvent.click(getByRole('button'));
      rerender(
        <Button loading onClick={onClick}>
          Save
        </Button>
      );
      fireEvent.click(getByRole('button'));
      expect(onClick).not.toHaveBeenCalled();
      expect(getByRole('button')).toBeDisabled();
    });

    it('keeps React content as React', () => {
      const { getByTestId } = render(
        <Button>
          <strong data-testid='inner'>Save</strong>
        </Button>
      );
      expect(getByTestId('inner').parentElement?.tagName).toBe('BUTTON');
    });
  });

  describe('on a plain page', () => {
    it('calls onClick when pressed, and not while disabled or loading', () => {
      const onClick = vi.fn();
      const { root, button } = drawPlain(describeButton({ onClick }, 'Save'));
      button().click();
      expect(onClick).toHaveBeenCalledTimes(1);

      root.render(describeButton({ onClick, disabled: true }, 'Save'));
      button().click();
      root.render(describeButton({ onClick, loading: true }, 'Save'));
      button().click();
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(button().disabled).toBe(true);
    });

    it('updates in place: the same element, still focused, with the new options', () => {
      const { root, button } = drawPlain(describeButton({ design: 'primary' }, 'Save'));
      const before = button();
      before.focus();

      root.render(describeButton({ design: 'danger', size: 'large' }, 'Delete'));
      expect(button()).toBe(before);
      expect(document.activeElement).toBe(before);
      expect(before.getAttribute('data-design')).toBe('danger');
      expect(before.getAttribute('data-size')).toBe('large');
      expect(before.textContent).toBe('Delete');
    });
  });

  it("separates the button's own options from the element's native props", () => {
    const onClick = () => {};
    expect(
      splitButtonOptions({ design: 'danger', loading: true, onClick, id: 'x', className: 'y' })
    ).toEqual({
      options: { design: 'danger', loading: true },
      rest: { onClick, id: 'x', className: 'y' },
    });
  });
});
