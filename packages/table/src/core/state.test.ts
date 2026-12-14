import { describe, expect, it } from 'vitest';
import { pinColumnTo, resolveUpdater, setColumnVisible, setFlag } from './state';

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

  it('records only the hidden columns', () => {
    const all = {};
    const hidden = setColumnVisible(all, 'status', false);
    expect(hidden).toEqual({ status: false });
    expect(setColumnVisible(hidden, 'status', true)).toEqual({});
    expect(setColumnVisible(all, 'status', true)).toBe(all);
    expect(setColumnVisible(hidden, 'status', false)).toBe(hidden);
  });

  it('moves a column between the start pins, the end pins and neither', () => {
    const pinning = { start: ['name'], end: [] };
    expect(pinColumnTo(pinning, 'seen', 'end')).toEqual({ start: ['name'], end: ['seen'] });
    expect(pinColumnTo(pinning, 'name', 'end')).toEqual({ start: [], end: ['name'] });
    expect(pinColumnTo(pinning, 'name', undefined)).toEqual({ start: [], end: [] });
  });
});
