# Button

One button: a label, an icon, or both, in any design and size, and any of those while loading.
Like every component in the kit it is written once with no framework and offered two ways:

| Entry | What it is | Needs React? |
|---|---|---|
| `@future-standard-ui/button` | The React component, `Button` | Yes |
| `@future-standard-ui/button/core` | The same button with no framework: `describeButton` | No |
| `@future-standard-ui/button/styles.css` | The stylesheet | No |

The button is the smallest worked example of how a kit component is built; read it before the
table. Its page in Storybook (`pnpm storybook`) shows every example with its code in either form.

---

## With React

```tsx
import { Button } from '@future-standard-ui/button';

<Button design='warning' size='small' onClick={remove}>Delete</Button>
<Button design='secondary' icon={<Download />}>Export</Button>
<Button icon={<Star />} aria-label='Favourite' onClick={favourite} />
<Button loading={saving} onClick={save}>{saving ? 'Saving…' : 'Save'}</Button>
```

The stylesheet arrives with the component. Every native `<button>` prop passes through
(`onClick`, `className`, `ref`, `aria-*`, …).

| Prop | Type | Default | |
|---|---|---|---|
| `design` | `'primary' \| 'secondary' \| 'warning' \| 'outline' \| 'text-only'` | `primary` | Colours come from the theme through `data-design`. |
| `size` | `'xsmall' \| 'small' \| 'normal' \| 'large'` | `normal` | |
| `icon` | a React node | | Shown beside the label, or on its own when there is no label. An icon-only button needs `aria-label`. |
| `iconPosition` | `'start' \| 'end'` | `start` | Which side of the label the icon sits on. |
| `loading` | `boolean` | `false` | Busy: a spinner takes the icon's place and the button cannot be pressed. |
| `disabled`, `type` | as on `<button>` | `type='button'` | |

## Without React

A button has no state of its own, so there is nothing to mount: describe it, and draw the
description with the kit's plain-DOM renderer. Draw it again when something changes; the existing
element is updated in place, so it keeps focus.

```ts
import { describeButton } from '@future-standard-ui/button/core';
import { createRoot } from '@future-standard-ui/view/dom';

const actions = createRoot(document.querySelector('#actions'));
let saving = false;

const draw = () =>
  actions.render([
    describeButton({ design: 'outline', onClick: cancel }, 'Cancel'),
    describeButton({ loading: saving, onClick: save }, saving ? 'Saving…' : 'Save'),
  ]);
draw();
```

The options are the same as the React props above. These stand in for what a React screen would
pass as native props:

| Option | |
|---|---|
| `icon` | A description, for example `h('svg', { attrs }, h('path', { attrs: { d } }))`. |
| `label` | The accessible name, for a button that is only an icon. |
| `onClick` | Called when the button is pressed. |
| `class` | An extra class of your own. |
| `attrs` | Any other attribute: `id`, `name`, `value`, `title`, `aria-*`, `data-*`. |

Load `@future-standard-ui/theme/styles.css` and `@future-standard-ui/button/styles.css`. The built
files are plain ES modules: `apps/plain/` uses the button on a page with no React and no build
step (`pnpm build && pnpm plain`).

## Why one button, not three

The kit briefly had `Button`, `IconButton` and `LoadingButton`, following the old kit's `Button`,
`ButtonWithIcon`, `ButtonWithLoading` and `IconButton`. They were merged (2026-12-11) on this
evidence from the cameras product (`mlit-cctv/ui`):

| Old component | Uses | What it adds to `Button` |
|---|---|---|
| `Button` | 61 | nothing |
| `ButtonWithIcon` | 33 | an icon beside the label (before it in 31 of 33) |
| `ButtonWithLoading` | 17 | a spinner while loading |
| `IconButton` (icon only) | 0 | |

The three in use are one button with two optional extras, and the old kit duplicated layout code
across them. `shadow` (0 uses) and `noPadding` (1) were dropped, and `danger`, which the old kit
already marks as replaced by `warning`.

The rule for what becomes a setting and what becomes a component: **the same element with optional
content is a setting; a different structure or behaviour is its own component.** A split button
(a button with a menu), a toggle, a filter button and a chip are components, not button settings.

## How the button is built

```
packages/button/src/
  describe.tsx          the button with no framework: options in, a description out
  Button.module.css     its styles
  Button.tsx            the React component: draws the description, adds your props
  core.ts               the framework-free entry        (@future-standard-ui/button/core)
  index.ts              the React entry                  (@future-standard-ui/button)
  Button.stories.tsx    its examples and tested states: the docs page, and the tests of what it draws
  Button.test.tsx       what a story cannot check: React's ref and event, updating in place
packages/button/baselines/
  components-button--<story>.txt   what each story draws, recorded
```

- **`describe.tsx` is the component.** Its JSX is not React: it compiles to a plain object saying
  which element to draw (`class`, not `className`; no hooks, no state). Any change to what a
  button is made of happens here, once.
- **`Button.tsx` holds no markup.** It separates the button's own options from native props,
  asks `describeButton` for the description, and has the kit's React renderer draw it with the
  native props layered on top.
- **The stories are the contract between renderers.** Each story is drawn with React and with no
  framework, the two are compared, and what was drawn is compared with its recorded file in
  `baselines/`. So the two forms cannot drift apart, and neither can change unnoticed. Record
  again on purpose with `pnpm test:stories -u` and review the diff (`docs/storybook.md`).

## Overriding styles

The button carries `data-ui="button"` and its state as `data-design`, `data-size`,
`data-loading` and `data-icon-only`. Override in `@layer overrides`, as with every kit component.
