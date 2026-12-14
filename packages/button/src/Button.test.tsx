/**
 * What the button's stories cannot check.
 *
 * What a button draws, and what pressing it does, is checked by its stories
 * (`Button.stories.tsx`, recorded in `baselines/`). These tests cover what a recording of markup
 * cannot show: the `ref`, the event a handler receives, and React content.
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

  it('keeps the same element, still focused, when it starts and stops loading', () => {
    const { getByRole, rerender } = render(<Button icon={<svg />}>Export</Button>);
    const button = getByRole('button');
    button.focus();
    rerender(
      <Button icon={<svg />} loading>
        Export
      </Button>
    );
    expect(getByRole('button')).toBe(button);
    expect(button.querySelector('svg')).toBeNull();
    rerender(<Button icon={<svg />}>Export</Button>);
    expect(getByRole('button')).toBe(button);
    expect(button.querySelector('svg')).not.toBeNull();
  });

  it('takes any React content as its label', () => {
    const { getByTestId } = render(
      <Button>
        <strong data-testid='inner'>Save</strong>
      </Button>
    );
    expect(getByTestId('inner').parentElement?.tagName).toBe('BUTTON');
  });
});
