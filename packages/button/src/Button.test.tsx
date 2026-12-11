import { h, type ViewChild } from '@future-standard-ui/view';
import { createRoot } from '@future-standard-ui/view/dom';
import { serialize } from '@future-standard-ui/view/testing';
import { fireEvent, render } from '@testing-library/react';
import { createRef, type MouseEvent } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button } from './Button';
import { BUTTON_CASES, type ButtonCase, ICON } from './Button.cases';
import { describeButton, splitButtonOptions } from './describe';

/** Every case drawn by one renderer, as text: a heading per case, then its markup. */
const record = (draw: (item: ButtonCase) => string[]) =>
  `${BUTTON_CASES.map((item) => [`# ${item.name}`, ...draw(item)].join('\n')).join('\n\n')}\n`;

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
  it('React draws every case as recorded', async () => {
    const output = record((item) => {
      const { container, unmount } = render(
        <Button
          {...item.options}
          icon={item.icon ? reactIcon : undefined}
          aria-label={item.accessibleName}
          className={item.className}
          {...item.attrs}
        >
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
        describeButton(
          {
            ...item.options,
            icon: item.icon ? plainIcon : undefined,
            label: item.accessibleName,
            class: item.className,
            attrs: item.attrs,
          },
          item.label
        )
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

  it('swaps the icon for a spinner in place when it starts loading, on a plain page', () => {
    const { root, button } = drawPlain(describeButton({ icon: plainIcon }, 'Favourite'));
    const before = button();
    const slot = before.firstElementChild;
    before.focus();
    expect(slot?.querySelector('svg')).not.toBeNull();

    root.render(describeButton({ icon: plainIcon, loading: true }, 'Favourite'));
    expect(button()).toBe(before);
    // The same slot now holds the spinner, so the button keeps its shape.
    expect(before.firstElementChild).toBe(slot);
    expect(slot?.querySelector('svg')).toBeNull();
    expect(slot?.firstElementChild?.tagName).toBe('SPAN');
    expect(before.disabled).toBe(true);
    expect(before.textContent).toBe('Favourite');

    root.render(describeButton({ icon: plainIcon }, 'Favourite'));
    expect(before.firstElementChild).toBe(slot);
    expect(slot?.querySelector('svg')).not.toBeNull();
    expect(before.disabled).toBe(false);
  });

  it('names an icon-only button for assistive technology, in both forms', () => {
    const { getByRole } = render(<Button icon={reactIcon} aria-label='Favourite' />);
    expect(getByRole('button', { name: 'Favourite' })).toHaveAttribute('data-icon-only', 'true');
    const { button } = drawPlain(describeButton({ icon: plainIcon, label: 'Favourite' }));
    expect(button().getAttribute('aria-label')).toBe('Favourite');
    expect(button().getAttribute('data-icon-only')).toBe('true');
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
