import { foreign, h, type ViewChild } from '@future-standard-ui/table-core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRoot } from './patch';

const setup = () => {
  const container = document.createElement('div');
  document.body.append(container);
  return { container, root: createRoot(container) };
};

afterEach(() => {
  document.body.replaceChildren();
});

describe('createRoot', () => {
  it('draws elements, attributes, styles and text, dropping undefined values', () => {
    const { container, root } = setup();
    root.render(
      h(
        'td',
        {
          attrs: { class: 'cell', 'data-pin': undefined, colspan: '2' },
          style: { '--_pin-offset': '0px', width: undefined },
        },
        'Hello ',
        12,
        null,
        false
      )
    );
    const cell = container.firstElementChild as HTMLElement;
    expect(cell.tagName).toBe('TD');
    expect(cell.getAttribute('class')).toBe('cell');
    expect(cell.hasAttribute('data-pin')).toBe(false);
    expect(cell.getAttribute('colspan')).toBe('2');
    expect(cell.style.getPropertyValue('--_pin-offset')).toBe('0px');
    expect(cell.textContent).toBe('Hello 12');
  });

  it('creates SVG in the SVG namespace', () => {
    const { container, root } = setup();
    root.render(
      h(
        'span',
        null,
        h('svg', { attrs: { viewBox: '0 0 12 12' } }, h('path', { attrs: { d: 'M0 0' } }))
      )
    );
    const path = container.querySelector('path');
    expect(path?.namespaceURI).toBe('http://www.w3.org/2000/svg');
    expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 12 12');
  });

  it('updates in place: the same element, with changed and removed attributes and styles', () => {
    const { container, root } = setup();
    root.render(
      h(
        'th',
        { attrs: { 'aria-sort': 'none', 'data-sort': 'asc' }, style: { width: '80px' } },
        'Name'
      )
    );
    const before = container.firstElementChild;
    root.render(h('th', { attrs: { 'aria-sort': 'ascending' } }, 'Name'));
    const after = container.firstElementChild as HTMLElement;
    expect(after).toBe(before);
    expect(after.getAttribute('aria-sort')).toBe('ascending');
    expect(after.hasAttribute('data-sort')).toBe(false);
    expect(after.hasAttribute('style')).toBe(false);
  });

  it('moves keyed children instead of rebuilding them, and keeps focus on a moved element', () => {
    const { container, root } = setup();
    const row = (key: string) => h('li', { key }, h('button', { attrs: { type: 'button' } }, key));
    root.render(h('ul', null, row('a'), row('b'), row('c')));
    const [a, b, c] = Array.from(container.querySelectorAll('li'));
    (b.firstElementChild as HTMLElement).focus();
    expect(document.activeElement).toBe(b.firstElementChild);

    root.render(h('ul', null, row('c'), row('b'), row('a')));
    expect(Array.from(container.querySelectorAll('li'))).toEqual([c, b, a]);
    expect(document.activeElement).toBe(b.firstElementChild);
  });

  it('adds new children and removes ones that are no longer described', () => {
    const { container, root } = setup();
    const item = (key: string) => h('li', { key }, key);
    root.render(h('ul', null, item('a'), item('b')));
    const a = container.querySelector('li');
    root.render(h('ul', null, item('a'), item('c'), 'tail'));
    expect(container.querySelector('li')).toBe(a);
    expect(container.querySelector('ul')?.textContent).toBe('actail');
    root.render(h('ul', null));
    expect(container.querySelector('ul')?.childNodes.length).toBe(0);
  });

  it('calls the latest handler, once, without stacking listeners across updates', () => {
    const { container, root } = setup();
    const first = vi.fn();
    const second = vi.fn();
    root.render(h('button', { on: { click: first } }, 'Go'));
    root.render(h('button', { on: { click: second } }, 'Go'));
    (container.firstElementChild as HTMLElement).click();
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('keeps inputs controlled: a checkbox snaps back unless a redraw says otherwise', () => {
    const { container, root } = setup();
    let checked = false;
    const seen: Array<boolean | undefined> = [];
    const view = (onChange: (next: boolean) => void): ViewChild =>
      h('input', {
        attrs: { type: 'checkbox' },
        props: { checked },
        on: {
          change: (event) => {
            seen.push(event.checked);
            onChange(event.checked ?? false);
          },
        },
      });

    // The screen ignores the change: the box must not stay ticked.
    root.render(view(() => {}));
    const input = container.firstElementChild as HTMLInputElement;
    input.click();
    expect(seen).toEqual([true]);
    expect(input.checked).toBe(false);

    // The screen accepts the change and redraws.
    const accept = (next: boolean) => {
      checked = next;
      root.render(view(accept));
    };
    root.render(view(accept));
    input.click();
    expect(input.checked).toBe(true);
  });

  it('sets indeterminate and disabled as element state', () => {
    const { container, root } = setup();
    root.render(
      h('input', { attrs: { type: 'checkbox' }, props: { indeterminate: true, disabled: true } })
    );
    const input = container.firstElementChild as HTMLInputElement;
    expect(input.indeterminate).toBe(true);
    expect(input.disabled).toBe(true);
    root.render(
      h('input', { attrs: { type: 'checkbox' }, props: { indeterminate: false, disabled: false } })
    );
    expect(input.indeterminate).toBe(false);
    expect(input.hasAttribute('disabled')).toBe(false);
  });

  it('places foreign DOM nodes as they are and leaves them alone on update', () => {
    const { container, root } = setup();
    const mine = document.createElement('em');
    mine.textContent = 'custom';
    root.render(h('td', null, foreign(mine)));
    expect(container.querySelector('em')).toBe(mine);
    mine.textContent = 'changed by its owner';
    root.render(h('td', { attrs: { class: 'cell' } }, foreign(mine)));
    expect(container.querySelector('em')?.textContent).toBe('changed by its owner');
  });

  it('removes everything on destroy', () => {
    const { container, root } = setup();
    root.render(h('p', null, 'x'));
    root.destroy();
    expect(container.childNodes.length).toBe(0);
  });
});
