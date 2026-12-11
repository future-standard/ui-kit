/**
 * What the button's stories cannot check.
 *
 * What a button draws, and what pressing it does, is checked by its stories in both forms
 * (`Button.stories.tsx`, recorded in `baselines/`). These tests cover the rest: what belongs to
 * one form only (React's ref and event; updating in place on a plain page) and plain logic.
 */
import { h, type ViewChild } from '@future-standard-ui/view';
import { createRoot } from '@future-standard-ui/view/dom';
import { fireEvent, render } from '@testing-library/react';
import { createRef, type MouseEvent } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button } from './Button';
import { describeButton, splitButtonOptions } from './describe';

const icon: ViewChild = h(
  'svg',
  { attrs: { 'aria-hidden': 'true', width: '16', height: '16', viewBox: '0 0 16 16' } },
  h('path', { attrs: { d: 'M8 1l2 5h5l-4 3 2 6-5-4-5 4 2-6-4-3h5z' } })
);

/** Draw a description on a plain page: no React anywhere in this path. */
const drawPlain = (view: ViewChild) => {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  root.render(view);
  return { root, button: () => container.querySelector('button') as HTMLButtonElement };
};

afterEach(() => document.body.replaceChildren());

describe('Button', () => {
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
    it('updates in place: the same element, still focused, with the new options', () => {
      const { root, button } = drawPlain(describeButton({ design: 'primary' }, 'Save'));
      const before = button();
      before.focus();

      root.render(describeButton({ design: 'warning', size: 'large' }, 'Delete'));
      expect(button()).toBe(before);
      expect(document.activeElement).toBe(before);
      expect(before.getAttribute('data-design')).toBe('warning');
      expect(before.getAttribute('data-size')).toBe('large');
      expect(before.textContent).toBe('Delete');
    });

    it('swaps the icon for a spinner in place when it starts loading', () => {
      const { root, button } = drawPlain(describeButton({ icon }, 'Favourite'));
      const before = button();
      const slot = before.firstElementChild;
      before.focus();
      expect(slot?.querySelector('svg')).not.toBeNull();

      root.render(describeButton({ icon, loading: true }, 'Favourite'));
      expect(button()).toBe(before);
      // The same slot now holds the spinner, so the button keeps its shape.
      expect(before.firstElementChild).toBe(slot);
      expect(slot?.querySelector('svg')).toBeNull();
      expect(slot?.firstElementChild?.tagName).toBe('SPAN');
      expect(before.disabled).toBe(true);
      expect(before.textContent).toBe('Favourite');

      root.render(describeButton({ icon }, 'Favourite'));
      expect(before.firstElementChild).toBe(slot);
      expect(slot?.querySelector('svg')).not.toBeNull();
      expect(before.disabled).toBe(false);
    });
  });

  it("separates the button's own options from the element's native props", () => {
    const onClick = () => {};
    expect(
      splitButtonOptions({ design: 'warning', loading: true, onClick, id: 'x', className: 'y' })
    ).toEqual({
      options: { design: 'warning', loading: true },
      rest: { onClick, id: 'x', className: 'y' },
    });
  });
});
