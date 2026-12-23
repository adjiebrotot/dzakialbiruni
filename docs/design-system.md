# Design system

Everything here is defined in [`src/styles/tokens.css`](../src/styles/tokens.css). Change a value there and the whole site follows.

## Palette

| Token | HEX | Name |
|---|---|---|
| `--blue-950` | `#012A4A` | Deep Space Blue |
| `--blue-900` | `#013A63` | Yale Blue |
| `--blue-800` | `#01497C` | Yale Blue |
| `--blue-700` | `#014F86` | Dusk Blue |
| `--blue-600` | `#2A6F97` | Rich Cerulean |
| `--blue-500` | `#2C7DA0` | Cerulean |
| `--blue-400` | `#468FAF` | Blue Green |
| `--blue-300` | `#61A5C2` | Pacific Blue |
| `--blue-200` | `#89C2D9` | Sky Blue (Light) |
| `--blue-100` | `#A9D6E5` | Light Blue |

Two tints for quiet backgrounds are mixed from Light Blue and white: `--blue-75` (50%) and `--blue-50` (25%). Greys are used only for lines, muted text and the sidebar.

## Roles

Components use roles, not palette colours. The exceptions are the banner and card covers, which show the palette itself.

| Role | Use |
|---|---|
| `--color-text`, `--color-text-muted` | Text, and secondary text |
| `--color-accent`, `--color-accent-soft` | Links and labels, and small accents |
| `--color-page`, `--color-sidebar` | Main background, and sidebar |
| `--color-surface`, `--color-surface-strong` | Callouts and hover, and labels and selected items |
| `--color-strong`, `--color-strong-hover` | Buttons and the contact panel |
| `--color-on-strong`, `--color-on-strong-accent` | Text and accents on `--color-strong` |
| `--color-line`, `--color-focus` | Lines, and the keyboard focus outline |

## Safe colour pairs

Small text needs a contrast of at least 4.5:1. `npm test` checks every pair below.

| Text | Background | Contrast |
|---|---|---|
| `--color-text` | `--color-page` | 14.6:1 |
| `--color-text` | `--color-sidebar` | 13.7:1 |
| `--color-text` | `--color-surface` | 13.1:1 |
| `--color-text` | `--color-surface-strong` | 11.7:1 |
| `--color-text` | `--color-on-strong-accent` | 9.3:1 |
| `--color-text-muted` | `--color-page` | 6.2:1 |
| `--color-text-muted` | `--color-sidebar` | 5.8:1 |
| `--color-text-muted` | `--color-surface` | 5.5:1 |
| `--color-accent` | `--color-page` | 8.5:1 |
| `--color-accent` | `--color-surface` | 7.6:1 |
| `--color-accent` | `--color-surface-strong` | 6.8:1 |
| `--color-accent-soft` | `--color-page` | 5.4:1 |
| `--color-accent-soft` | `--color-sidebar` | 5.1:1 |
| `--color-accent-soft` | `--color-surface` | 4.9:1 |
| `--color-on-strong` | `--color-strong` | 14.6:1 |
| `--color-on-strong` | `--color-strong-hover` | 9.3:1 |
| `--color-on-strong-accent` | `--color-strong` | 9.3:1 |
| `--white` | `--blue-800` | 9.3:1 |
| `--white` | `--blue-600` | 5.4:1 |
| `--white` | `--blue-950` | 14.6:1 |
| `--blue-950` | `--blue-100` | 9.3:1 |
| `--blue-950` | `--blue-200` | 7.5:1 |
| `--blue-950` | `--blue-300` | 5.3:1 |

`#468FAF` is for decoration only. Neither white nor Deep Space Blue is readable on it at small sizes.

## Type

| Token | Font | Use |
|---|---|---|
| `--font-sans` | Plus Jakarta Sans | Everything by default |
| `--font-serif` | Instrument Serif Italic | `*accent*` words in titles and the tagline |
| `--font-mono` | DM Mono | Labels, numbers in the menu, dates |

Sizes run from `--text-xs` (12px) to `--text-4xl` (64px on large screens). Nothing is smaller than 12px. Fonts are served from the site itself, so visitors' browsers don't contact a font company.

## Space and shape

- **Space:** `--space-1` (4px), `-2` (8), `-3` (12), `-4` (16), `-5` (24), `-6` (32), `-7` (48), `-8` (80)
- **Corners:** `--radius-sm` for buttons, `--radius-md` for cards and panels, `--radius-lg` for the photo
- **Widths:** `--content-width` (912px) for the page, `--reading-width` (42rem) for running text
- **Phone layout** starts at 860px and below

## Components

| Component | In MD | Styles |
|---|---|---|
| Cards, table, tags, accordion | `style:` setting | `.card`, `.row`, `.group`, `.accordion` |
| Numbers, callout, quote, columns, video | `::: name` block | `.numbers`, `.callout`, `.quote`, `.columns`, `.video` |
| Label | `` `label` `` or `Tags:` | `.chip` |
| Button | Top bar and contact section | `.button`, `.button--light`, `.button--outline` |
| Custom block | A file in `content/components/` | Inside that file |
