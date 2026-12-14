import { describe, expect, it } from 'vitest';
import { resolveUpdater, setFlag } from './state';

describe('how state changes', () => {
  it('takes a new value or a function of the previous one', () => {
    expect(resolveUpdater(2, 1)).toBe(2);
    expect(resolveUpdater((previous: number) => previous + 1, 1)).toBe(2);
  });

  it('keeps a key in a record of flags only while it is on', () => {
    const none = {};
    const open = setFlag(none, 'a', true);
    expect(open).toEqual({ a: true });
    expect(setFlag(open, 'a', false)).toEqual({});
    // Nothing to change: the same record comes back, so nothing is told it changed.
    expect(setFlag(open, 'a', true)).toBe(open);
    expect(setFlag(none, 'a', false)).toBe(none);
  });
});
