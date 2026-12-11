import { describe, expect, it } from 'vitest';
import { flattenChildren, foreign, h, toViewChild } from './view';

describe('descriptions', () => {
  it('h builds an element and leaves out an empty child list', () => {
    expect(h('span', { attrs: { class: 'unit' } }, 'km')).toEqual({
      tag: 'span',
      attrs: { class: 'unit' },
      children: ['km'],
    });
    expect(h('br')).toEqual({ tag: 'br' });
  });

  it('flattenChildren resolves nesting, drops empty values and joins neighbouring text', () => {
    const element = h('b', null, 'x');
    expect(flattenChildren(['a', 1, [null, false, ['b', element]], undefined, 'c'])).toEqual([
      'a1b',
      element,
      'c',
    ]);
  });

  describe('toViewChild', () => {
    it('passes descriptions, text and empty values as they are', () => {
      const element = h('span');
      const marked = foreign({ any: 'thing' });
      expect(toViewChild(element)).toBe(element);
      expect(toViewChild(marked)).toBe(marked);
      expect(toViewChild('text')).toBe('text');
      expect(toViewChild(3)).toBe(3);
      expect(toViewChild(null)).toBeNull();
      expect(toViewChild(undefined)).toBeUndefined();
      expect(toViewChild(false)).toBe(false);
    });

    it("marks anything else as the renderer's own content", () => {
      // The shape of a React element: an object the core knows nothing about.
      const reactElement = { $$typeof: Symbol.for('react.transitional.element'), type: 'svg' };
      expect(toViewChild(reactElement)).toEqual({ foreign: reactElement });
    });

    it('looks inside lists', () => {
      const element = h('span');
      const other = { type: 'svg' };
      expect(toViewChild(['a', element, other])).toEqual(['a', element, { foreign: other }]);
    });

    it('drops values that cannot be drawn', () => {
      expect(toViewChild(() => 'x')).toBeNull();
    });
  });
});
