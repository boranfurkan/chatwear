# Adding a theme

A theme is one TypeScript file of plain data. Every supported site reads it through the same `--cw-*` variables, so you design it once.

## 1. Create the file

Copy `src/themes/lavender-ink.ts` to `src/themes/<your-theme>.ts` and change:

- `id`: kebab-case, unique, permanent (settings store it)
- `name`, `author`, and a one-sentence `description` (110 characters at most)
- `scheme`: `'dark'` or `'light'`
- `colors`: every key of `ThemeColors` in `src/core/theme.ts`; the comments there say where each one shows
- `fonts`: bundled font ids from `src/core/fonts.ts`, `'platform'` to keep the site's font, or `'local:<name>'`
- `effects`: grain (0–1), frame width in px, sticker outlines, display headings
- `shape`: corner radii in px
- `accents`: the swatches offered in the popup, each `{ name, color }` with a six-digit hex colour
- `variants` (optional): named colour sets; each overrides some of `colors`, and the first is the default. Give them a `group` to show them under headings in the popup
- `customScene` (optional): how to build your colours around any page colour the user picks (`build(l, c, h)`), with the lightness range and highest chroma to allow. Chatwear lowers the picked colour's lightness, then its chroma, until every contrast standard is met; leave it out if your theme only works in its own colours

Writing colours in OKLCH (`oklch(0.4 0.085 287)`) makes variants easy: keep lightness fixed for contrast, and change hue and chroma.

## 2. Register it

Add it to the list in `src/themes/index.ts`. The popup shows a theme picker as soon as there is more than one.

## 3. Check it

```bash
npm run check:themes
```

This measures contrast for every variant and tells you exactly which pair fails and by how much. Then load the extension (`npm run dev`) and go through the review list in [THEME_STANDARDS.md](THEME_STANDARDS.md).

## 4. Open a pull request

Include screenshots of each site in a chat with nothing personal in it: the new-chat screen, and a conversation using the test prompt from [CONTRIBUTING.md](../CONTRIBUTING.md).

## A new font

Add it to `BUNDLED_FONTS` in `src/core/fonts.ts` with its Fontsource package, then `npm install` that package. `npm run dev` and `npm run build` copy its Latin and Latin Extended files into the extension. Only open-source fonts, please, and add it to the credits in the README.
