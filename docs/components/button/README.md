# Button

One button: a label, an icon, or both, in any design and size, and any of those while loading.
It is the V3 kit's button (`Button`, `ButtonWithIcon`, `ButtonWithLoading`) brought to this kit's
pattern, and the smallest worked example of how a kit component is built; read it before the
table. Its page in Storybook (`pnpm storybook`) shows every example with its code.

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
| `size` | `'xsmall' \| 'small' \| 'normal' \| 'large'` | `normal` | Height, padding, text, icon and spinner sizes, from the theme's tokens per size. |
| `icon` | a React node | | In an area of its own, set off from the label by a divider; or on its own when there is no label. An icon-only button needs `aria-label`, and warns in development without one. |
| `iconPosition` | `'start' \| 'end'` | `start` | Which side of the label the icon, or the spinner, sits on. |
| `loading` | `boolean` | `false` | Busy: the button cannot be pressed (`aria-busy`), and a spinner shows where the icon is. A button with no icon slides an area open for the spinner. |
| `fullWidth` | `boolean` | `false` | Fills the width given, with the label at the start, so stacked buttons line up their labels. |
| `shadow` | `boolean` | `false` | A drop shadow that lifts the button off the page, deepening on hover. |
| `disabled`, `type` | as on `<button>` | `type='button'` | |

Hover sweeps a gradient across the button and pressing swells an inner shadow, as in V3.
Keyboard focus draws a ring (`--button-focus-ring-*`).

## Moving from the V3 kit

| V3 | Here |
|---|---|
| `<Button design size>` | `<Button design size>` |
| `<ButtonWithIcon icon='Download' position='left'>` | `<Button icon={<Icon icon='Download' />}>`: the icon is any React node, so V3's `Icon` works as it is |
| `position='right'` | `iconPosition='end'` |
| `<ButtonWithLoading loading position='left'>` | `<Button loading>` |
| `<ButtonWithLoading loading>` (no position: the right) | `<Button loading iconPosition='end'>` |
| `isFullWidth` | `fullWidth` |
| `shadow` | `shadow` |
| `design='danger'` | `design='warning'` (V3 already marks `danger` as replaced) |
| `noPadding`, `weight` | gone: `noPadding` was internal to V3's own composites, and `weight` is unused |
| `IconButton` (an icon with no button around it), `SplitButton` | not this component; to come as components of their own |

The two kits' button colours no longer share variables: this kit's theme has a set per design
(`--button-secondary-background-color` and so on), read by the button into its own values, so
V3's theme does not change this kit's buttons, or the other way round.

**Where it differs from V3, on purpose.** Measured side by side, every design and size, the
disabled state and the shadow are the same to the pixel in both themes. What differs:

- Two V3 bugs are fixed, to the Figma library (and in V3 itself, scorer-ui-kit pull request
  752). The icon's area is the icon with its own padding either side: 20, 28, 30, 32px. V3 used
  the label's padding, so at the small size its area was 20px; in an app without V3's
  `BaseStyles` (which sets `box-sizing: border-box` on everything) it counted twice, 47px at the
  normal size. And while loading the label dims per design (V3 left the secondary button's label
  white on grey).

- The icon goes at the start when no position is given. V3 puts it on the right, but the cameras
  product sets `left` in 34 of 36 uses, and 11 of 18 for the spinner.
- A focus ring, `aria-busy` while loading, and a warning for an icon-only button with no name.
  V3 draws no focus at all.
- A button with no icon, while idle, is as wide as V3's `Button`, which is 1px narrower than V3's
  `ButtonWithLoading`; the loading area's divider only appears while it is open.
- No rule reaches outside the button. V3's `button + button { margin-left: 20px }` is gone:
  spacing belongs to what holds the buttons.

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
across them. On 2026-12-16 the button was ported from V3 in full: its icon area with a divider,
the loading area that slides open, the shadow, the hover sweep and the press (Leonard: "Keep
those"), on this one component.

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
    Button.test.tsx       what a story cannot check: the ref, the event, React content, a warning
  baselines/
    components-button--<story>.txt   what each story draws, recorded
```

- **`Button.tsx` is the component**: ordinary React, with the native button's props passed
  through. The button has no state of its own, so it has no `core/` folder; a component with
  logic keeps it there, in plain TypeScript (see the table).
- **One structure for every case**: the label, then an area that holds the icon and the spinner.
  With no icon the area is folded away; with no label it is the whole button. So starting to load
  never replaces an element, and the transitions have something to move.
- **The stories are its documentation and its tests.** Each story is drawn in a browser and what
  it drew is compared with its recorded file in `baselines/`. Record again on purpose with
  `pnpm test:stories -u` and review the diff (`docs/storybook.md`).
- **The recorded files are what a port has to reproduce.** The vanilla kit, in its own
  repository, runs these same stories against these same files
  (`docs/plans/react-first-with-ported-vanilla.md`).

## In Figma

The Button is in the UI Kit (v4 AIN) library, on the page **Button**: a component set of 40
variants, ported from the SCORER UI Kit Library's Button on 2026-12-16 so that Code Connect can
map it to this component. Its colours bind the same library Colors and Shadows variables as the
old Button.

| Figma | Code |
|---|---|
| `Theme`: Primary, Secondary, Danger, Text Only, Outline | `design`: `primary`, `secondary`, `warning`, `text-only`, `outline` |
| The **Button Sizes** mode on the instance or its frame: XSmall, Small, Default, Large | `size`: `xsmall`, `small`, `normal`, `large` |
| `State`: Default, Hover, Active, Disabled, Loading | what the browser does (hover, press), `disabled`, `loading` |
| `Shadow` | `shadow` |
| `Icon`, and `Swap icon` for which | `icon` (the icon at the start) |
| `Loader (Left)`, `Loader (Right)` | where the spinner shows while loading (with no icon, the code's is at the start) |
| `Focus ring` | the ring the code draws on keyboard focus (`:focus-visible`) |
| `Label` | the children |

- **Sizes are variable modes, not a variant.** The Button Sizes variables carry the code's
  names in their code syntax: the button's own values (`var(--_height)` and so on), one mode per
  size.
- **The focus ring takes no space.** It is drawn outside the button, positioned absolutely, so
  a focused button is the same size as any other, as the code's outline is.
- **An icon takes the label's colour**, whichever icon is swapped in: the icon is a mask over
  a fill in the label's colour. The icons are the library's own (its Icons page). The old
  Button's came from the separate SCORER Icons library.

**Code Connect.** `src/Button.figma.ts` is what Dev Mode shows as the code for a Button in the
library: `<Button design="warning" icon={…} loading shadow>Label</Button>`, from the properties
above. Check it with `pnpm typecheck:figma`; publish it with `pnpm figma:connect`. The command reads a Figma
access token (Code Connect: Write, File content: Read) from `FIGMA_ACCESS_TOKEN` in a `.env`
file at the repository's root, which git ignores. Not in the snippet: the size
(a variable mode, which Code Connect cannot read), Hover, Active and the focus ring (the
browser's states), and the icon until the icons are mapped too: an icon with no Code Connect of
its own is left out of the snippet, and one that has it shows up with no change to the template. The team's Figma
plan (Professional) allows one Code Connect library and one framework, set by the first
publish: this library, and React.

## Overriding styles

The button carries `data-ui="button"` and its state as `data-design`, `data-size`,
`data-icon-position`, and, when they apply, `data-icon`, `data-icon-only`, `data-loading`,
`data-full-width` and `data-shadow`. Its parts are `button-label`, `button-area` (the icon's
area), `button-icon`, `button-busy` (the loading overlay in the area) and `button-spinner`.

Override in `@layer overrides`, declared after `component` (the README's "Styling: layers and
overrides"):

- **Every button of a design or size:** the theme's tokens, `--button-<design>-<thing>`
  (`--button-secondary-background-color`, `--button-outline-border-width`) and
  `--button-<size>-<thing>` (`--button-small-height`).
- **One button:** its own values, which it reads from those tokens: `--_height`, `--_h-padding`,
  `--_font-size`, `--_icon-size`, `--_icon-h-padding`, `--_spinner-size`, and the colours
  `--_background-color`, `--_border-color`, `--_text-color`, `--_gradient-start`,
  `--_gradient-end`, with `--_hover-…`, `--_active-…`, `--_loading-…` and `--_disabled-…`
  versions. The story "Customised by a product" sets them on a primary and a secondary button.
