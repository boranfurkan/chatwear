# Theme standards

A theme lives on someone's screen for hours, so it has to be comfortable before it is clever. Every theme in Chatwear meets these standards. The ones a script can measure are checked by `npm run check:themes` on every pull request; the rest are part of review.

## Measured

`scripts/check-themes.ts` checks every theme, and every variant of it. A theme that lets you pick your own page colour is also tried with 576 picks across every hue, from black to white and grey to neon, and every one must meet the same standards.

### Contrast

WCAG 2 contrast ratios between these pairs:

| Text | On | Minimum | Why |
| --- | --- | --- | --- |
| `text` | `bg` | **7:1** | Replies are long reads, so body text is held to AAA |
| `text` | `sidebar` | 7:1 | |
| `textMuted` | `bg`, `sidebar`, `elevated` | 4.5:1 | Secondary text is still text |
| `textFaint` | `bg` | 3:1 | Hints and timestamps |
| `text` | `surface`, `elevated` | 4.5:1 | Cards and menus |
| `link` | `bg` | 4.5:1 | |
| `accent` | `bg` | 3:1 | Buttons must stand out from the page |
| `onAccent` | `accent` | 4.5:1 | Labels on buttons |
| `focus` | `bg` | 3:1 | Keyboard focus must be visible |
| `userBubbleText` | `userBubble` | 7:1 | Your own messages |
| `composerText` | `composer` | 7:1 | What you type |
| `composerMuted` | `composer` | 4.5:1 | Placeholder and icons |
| `codeText` | `codeBg` | 7:1 | |
| `selectionText` | `selection` | 4.5:1 | |
| `danger` | `bg` | 3:1 | Errors must be noticed |

### Colour

- Every colour in a measured pair is **opaque**. A translucent colour's contrast depends on what is under it, so it can't be promised. (`hover`, `border` and `borderStrong` may be translucent.)
- Every measured colour is **inside sRGB**. OKLCH can describe colours a screen can't show; the browser would quietly clip them to something else.

### Shape

- Theme ids are kebab-case and never change once released (settings store them).
- Descriptions fit on two lines of the gallery: 110 characters at most.
- Fonts are ones Chatwear bundles, `platform`, or `local:<name>`.
- Accent options have a name (for tooltips and screen readers) and a six-digit hex colour.
- Grain is between 0 and 1.

## Reviewed

### Readability

- **Nothing sits on top of text.** Texture (grain) is a background on surfaces, never an overlay across the page.
- Display faces are for headings and greetings only. Replies use a text face.
- No faux bold: if a display face has one weight, headings use it at that weight.

### Layout

- Nothing the site draws may be covered or clipped: the screen frame moves content inward rather than painting over it.
- Look at every view the theme touches, on every platform:
  - the empty new-chat screen
  - a conversation with the test prompt from [CONTRIBUTING.md](../CONTRIBUTING.md)
  - the sidebar expanded and collapsed
  - an open menu or popover
- Check the seams: sticky headers, the strip behind the composer, and fades at the edge of scrolling areas often paint their own background. They should be indistinguishable from the page around them.

### Respect

- No network requests. Fonts and textures ship inside the extension.
- No animation unless it can be turned off, and none at all under `prefers-reduced-motion: reduce`.
- A site's own brand marks (its logo, its spark) are left alone.
- Fonts are open-source (SIL OFL or similar) with their licence noted in the README.
