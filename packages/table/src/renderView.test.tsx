import { foreign, h } from '@future-standard-ui/table-core';
import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderView, toReactNode } from './renderView';

describe('renderView', () => {
  it('translates attribute and style names React spells differently', () => {
    const { container } = render(
      renderView(
        h(
          'td',
          {
            attrs: {
              class: 'cell',
              colspan: '2',
              'data-pin': 'start',
              'aria-label': 'Total',
              hidden: undefined,
            },
            style: { 'min-width': '80px', '--_pin-offset': '0px', width: undefined },
          },
          h('time', { attrs: { datetime: '2026-09-03T09:00:00.000Z' } }, '09:00'),
          h('svg', { attrs: { viewBox: '0 0 12 12', 'stroke-width': '1.5' } })
        )
      ),
      { container: document.body.appendChild(document.createElement('tr')) }
    );
    const cell = container.querySelector('td') as HTMLElement;
    expect(cell.className).toBe('cell');
    expect(cell.getAttribute('colspan')).toBe('2');
    expect(cell.getAttribute('data-pin')).toBe('start');
    expect(cell.hasAttribute('hidden')).toBe(false);
    expect(cell.style.minWidth).toBe('80px');
    expect(cell.style.getPropertyValue('--_pin-offset')).toBe('0px');
    expect(container.querySelector('time')?.getAttribute('datetime')).toBe(
      '2026-09-03T09:00:00.000Z'
    );
    expect(container.querySelector('svg')?.getAttribute('stroke-width')).toBe('1.5');
  });

  it('wires handlers with neutral events and keeps inputs controlled', () => {
    const click = vi.fn();
    const change = vi.fn();
    const { container } = render(
      renderView(
        h(
          'div',
          null,
          h('button', { attrs: { type: 'button' }, on: { click } }, 'Go'),
          h('input', {
            attrs: { type: 'checkbox' },
            props: { checked: false, indeterminate: true },
            on: { change },
          })
        )
      )
    );
    fireEvent.click(container.querySelector('button') as HTMLElement);
    expect(click).toHaveBeenCalledWith({});

    const input = container.querySelector('input') as HTMLInputElement;
    expect(input.indeterminate).toBe(true);
    fireEvent.click(input);
    expect(change).toHaveBeenCalledWith({ checked: true, value: 'on' });
    expect(input.checked).toBe(false);
  });

  it('merges the consumer’s className and style and lets their other props win', () => {
    const { container } = render(
      renderView(h('div', { attrs: { class: 'root', title: 'core' }, style: { width: '10px' } }), {
        className: 'mine',
        style: { height: '4px' },
        title: 'consumer',
        'data-testid': 'box',
      })
    );
    const box = container.firstElementChild as HTMLElement;
    expect(box.className).toBe('root mine');
    expect(box.style.width).toBe('10px');
    expect(box.style.height).toBe('4px');
    expect(box.title).toBe('consumer');
    expect(box.getAttribute('data-testid')).toBe('box');
  });

  it('passes React content through wherever a description carries it', () => {
    const { container } = render(
      renderView(
        h('span', null, 'a', foreign(<em>react</em>), [h('b', { key: 'x' }, 'c'), null, false])
      )
    );
    expect(container.innerHTML).toBe('<span>a<em>react</em><b>c</b></span>');
  });
});

describe('toReactNode', () => {
  it('draws descriptions and leaves React nodes and text alone', () => {
    const { container } = render(
      <p>
        {toReactNode(h('i', null, 'described'))}
        {toReactNode(<u>react</u>)}
        {toReactNode('text')}
        {toReactNode([h('s', { key: 'a' }, 'one'), 'two'])}
      </p>
    );
    expect(container.innerHTML).toBe('<p><i>described</i><u>react</u>text<s>one</s>two</p>');
  });
});
