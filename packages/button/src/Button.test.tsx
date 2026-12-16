/**
 * What the button's stories cannot check.
 *
 * What a button draws, and what pressing it does, is checked by its stories
 * (`Button.stories.tsx`, recorded in `baselines/`). These tests cover what a recording of markup
 * cannot show: the `ref`, the event a handler receives, React content, and a warning in the
 * console.
 */
import { fireEvent, render } from '@testing-library/react';
import { createRef, type MouseEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('passes clicks, the ref and native props through to the element', () => {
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

  it('keeps the same element and its icon when it starts and stops loading', () => {
    const { getByRole, rerender } = render(<Button icon={<svg />}>Export</Button>);
    const button = getByRole('button');
    const svg = button.querySelector('svg');
    rerender(
      <Button icon={<svg />} loading>
        Export
      </Button>
    );
    // The spinner is shown over the icon, which fades; neither element is replaced.
    expect(getByRole('button')).toBe(button);
    expect(button.querySelector('svg')).toBe(svg);
    expect(button).toHaveAttribute('aria-busy', 'true');
    rerender(<Button icon={<svg />}>Export</Button>);
    expect(getByRole('button')).toBe(button);
    expect(button).not.toHaveAttribute('aria-busy');
  });

  it('warns, outside production, about an icon-only button with no name', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<Button icon={<svg />} />);
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockClear();
    render(<Button icon={<svg />} aria-label='Export' />);
    render(<Button icon={<svg />}>Export</Button>);
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('takes any React content as its label', () => {
    const { getByTestId } = render(
      <Button>
        <strong data-testid='inner'>Save</strong>
      </Button>
    );
    const label = getByTestId('inner').parentElement;
    expect(label).toHaveAttribute('data-ui', 'button-label');
    expect(label?.parentElement?.tagName).toBe('BUTTON');
  });
});
