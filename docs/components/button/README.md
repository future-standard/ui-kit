# Buttons

`Button`, `IconButton` and `LoadingButton`. Like every component in the kit, each is written once
with no framework and offered two ways:

| Entry | What it is | Needs React? |
|---|---|---|
| `@future-standard-ui/button` | The React component, `Button` | Yes |
| `@future-standard-ui/button/core` | The same button with no framework: `describeButton` | No |
| `@future-standard-ui/button/styles.css` | The stylesheet | No |

`icon-button` and `loading-button` have the same three entries. The buttons are the smallest
worked example of how a kit component is built; read them before the table.

---

## With React

```tsx
import { Button } from '@future-standard-ui/button';
import { IconButton } from '@future-standard-ui/icon-button';
import { LoadingButton } from '@future-standard-ui/loading-button';

<Button design='danger' size='small' onClick={remove}>Delete</Button>
<IconButton icon={<Star size={16} />} aria-label='Favourite' onClick={favourite} />
<LoadingButton loading={saving} onClick={save}>{saving ? 'Saving…' : 'Save'}</LoadingButton>
```

The stylesheet arrives with the component. Every native `<button>` prop passes through
(`onClick`, `className`, `ref`, `aria-*`, …).

| Prop | Type | Default | |
|---|---|---|---|
| `design` | `'primary' \| 'secondary' \| 'warning' \| 'danger' \| 'outline' \| 'text-only'` | `primary` | Colours come from the theme through `data-design`. |
| `size` | `'xsmall' \| 'small' \| 'normal' \| 'large'` | `normal` | |
| `shadow` | `boolean` | `false` | The raised treatment. |
| `noPadding` | `boolean` | `false` | No horizontal padding. |
| `loading` | `boolean` | `false` | Busy: the button cannot be pressed. `LoadingButton` also shows a spinner. |
| `disabled`, `type` | as on `<button>` | `type='button'` | |

`IconButton` takes `icon` (a React element) and requires `aria-label`, since it has no text.

## Without React

A button has no state of its own, so there is nothing to mount: describe it, and draw the
description with the kit's plain-DOM renderer. Draw it again when something changes; the existing
element is updated in place, so it keeps focus.

```ts
import { describeButton } from '@future-standard-ui/button/core';
import { describeLoadingButton } from '@future-standard-ui/loading-button/core';
import { createRoot } from '@future-standard-ui/view/dom';

const actions = createRoot(document.querySelector('#actions'));
let saving = false;

const draw = () =>
  actions.render([
    describeButton({ design: 'outline', onClick: cancel }, 'Cancel'),
    describeLoadingButton({ loading: saving, onClick: save }, saving ? 'Saving…' : 'Save'),
  ]);
draw();
```

The options are the same as the React props above. Three more stand in for what a React screen
would pass as native props:

| Option | |
|---|---|
| `onClick` | Called when the button is pressed. |
| `class` | An extra class of your own. |
| `attrs` | Any other attribute: `id`, `name`, `value`, `title`, `aria-*`, `data-*`. |

`describeIconButton({ label, … }, icon)` requires `label` (the accessible name); `icon` is a
description, for example `h('svg', { attrs }, h('path', { attrs: { d } }))`.

Load `@future-standard-ui/theme/styles.css` and each component's `styles.css`. The built files are
plain ES modules: `apps/plain/` uses the buttons on a page with no React and no build step
(`pnpm build && pnpm plain`).

## How a button is built

```
packages/button/src/
  describe.tsx        the button with no framework: options in, a description out
  Button.module.css   its styles
  Button.tsx          the React component: draws the description, adds your props
  core.ts             the framework-free entry        (@future-standard-ui/button/core)
  index.ts            the React entry                  (@future-standard-ui/button)
  Button.cases.ts     every way the button is drawn, as data
  Button.test.tsx     React and plain DOM must both match baselines/button.txt
```

- **`describe.tsx` is the component.** Its JSX is not React: it compiles to a plain object saying
  which element to draw (`class`, not `className`; no hooks, no state). Any change to what a
  button is made of happens here, once.
- **`Button.tsx` holds no markup.** It separates the button's own options from native props,
  asks `describeButton` for the description, and has the kit's React renderer draw it with the
  native props layered on top.
- **The baseline is the contract between renderers.** `baselines/button.txt` records what is drawn
  for every case. Both renderers are tested against the same file, so they cannot drift. It was
  first recorded from the React component as it was before this structure, which is the proof the
  conversion changed nothing for React screens. Re-record on purpose with
  `pnpm --filter @future-standard-ui/button exec vitest run -u` and review the diff.

## Overriding styles

Each button carries `data-ui="button"` and its state as `data-design`, `data-size`,
`data-shadow`, `data-no-padding`, `data-loading`. Override in `@layer overrides`, as with every
kit component.
