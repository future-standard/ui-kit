/** @jsxImportSource . */
import { describe, expect, it, vi } from 'vitest';
import { flattenChildren, h, type ViewChild } from './view';

/**
 * JSX in the framework-free packages is a way of writing descriptions. These tests pin down that
 * it produces exactly what `h()` produces, so either spelling can be used and no renderer can
 * tell them apart.
 */
describe('JSX for descriptions', () => {
  it('writes attributes with their HTML names', () => {
    expect(
      <td class='cell' colspan='2' data-column='name' aria-hidden='true'>
        Ada
      </td>
    ).toEqual(
      h(
        'td',
        { attrs: { class: 'cell', colspan: '2', 'data-column': 'name', 'aria-hidden': 'true' } },
        'Ada'
      )
    );
  });

  it('leaves out attributes that are undefined, null or false; true means present', () => {
    expect(<p lang={undefined} title={null} draggable={false} hidden={true} />).toEqual(
      h('p', { attrs: { hidden: '' } })
    );
    expect(<span tabindex={0} />).toEqual(h('span', { attrs: { tabindex: '0' } }));
  });

  it('keeps style as CSS property names', () => {
    expect(<i style={{ 'min-width': '4px', '--_pin-offset': '0px' }} />).toEqual(
      h('i', { style: { 'min-width': '4px', '--_pin-offset': '0px' } })
    );
    expect(<i style={undefined} />).toEqual(h('i'));
  });

  it('separates element state and handlers from attributes', () => {
    const onChange = vi.fn();
    const onClick = vi.fn();
    const input = (
      <input type='checkbox' checked={true} indeterminate={false} disabled onChange={onChange} />
    );
    expect(input).toEqual(
      h('input', {
        attrs: { type: 'checkbox' },
        props: { checked: true, indeterminate: false, disabled: true },
        on: { change: onChange },
      })
    );
    expect(<button type='button' onClick={onClick} />).toEqual(
      h('button', { attrs: { type: 'button' }, on: { click: onClick } })
    );
    expect(<button type='button' onClick={undefined} />).toEqual(
      h('button', { attrs: { type: 'button' } })
    );
  });

  it('takes the key from the attribute or from spread props', () => {
    expect((<li key='a' />).key).toBe('a');
    expect((<li {...{ key: 'b', class: 'x' }} />).key).toBe('b');
    expect((<li key='c' {...{ class: 'x' }} />).key).toBe('c');
  });

  it('nests children the way a description allows', () => {
    const items = ['a', 'b'];
    const list = (
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
        {false}
        <li>end</li>
      </ul>
    );
    expect(flattenChildren(list.children).map((child) => (child as { key?: string }).key)).toEqual([
      'a',
      'b',
      undefined,
    ]);
  });

  it('treats a fragment as its children', () => {
    const content: ViewChild = (
      <>
        12
        <span class='unit'>km</span>
      </>
    );
    expect(flattenChildren([content])).toEqual([
      '12',
      h('span', { attrs: { class: 'unit' } }, 'km'),
    ]);
  });

  it('calls a function used as a tag once, with its props; there is no component state', () => {
    const Unit = ({ label, children }: { label: string; children?: ViewChild }) => (
      <span class='unit' title={label}>
        {children}
      </span>
    );
    expect(<Unit label='kilometres'>km</Unit>).toEqual(
      h('span', { attrs: { class: 'unit', title: 'kilometres' } }, 'km')
    );
  });
});
