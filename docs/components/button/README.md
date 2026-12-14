# Button

One button: a label, an icon, or both, in any design and size, and any of those while loading.
It is the smallest worked example of how a kit component is built; read it before the table. Its
page in Storybook (`pnpm storybook`) shows every example with its code.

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
packages/button/
  src/
    Button.tsx            the component: its markup and its props
    Button.module.css     its styles
    index.ts              what the package exports
    Button.stories.tsx    its examples and tested states: the docs page, and the tests of what it draws
    Button.test.tsx       what a story cannot check: the ref, the event, React content
  baselines/
    components-button--<story>.txt   what each story draws, recorded
```

- **`Button.tsx` is the component**: ordinary React, with the native button's props passed
  through. The button has no state of its own, so it has no `core/` folder; a component with
  logic keeps it there, in plain TypeScript (see the table).
- **The stories are its documentation and its tests.** Each story is drawn in a browser and what
  it drew is compared with its recorded file in `baselines/`. Record again on purpose with
  `pnpm test:stories -u` and review the diff (`docs/storybook.md`).
- **The recorded files are what a port has to reproduce.** The vanilla kit, in its own
  repository, runs these same stories against these same files
  (`docs/plans/react-first-with-ported-vanilla.md`).

## Overriding styles

The button carries `data-ui="button"` and its state as `data-design`, `data-size`,
`data-loading` and `data-icon-only`. Override in `@layer overrides`, as with every kit component.
