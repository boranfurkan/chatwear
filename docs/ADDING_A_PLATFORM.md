# Adding a platform

A platform is a site Chatwear themes. Supporting one means teaching it to read Chatwear's `--cw-*` tokens. These sites ship new front ends often, so the approach is built to survive that.

## Rules

1. **Map variables first.** Modern chat apps draw from design-system variables (`--color-*` on ChatGPT, `--cds-*` on Claude, `--gem-sys-color-*` on Gemini). Re-pointing those at `--cw-*` themes most of the page with no element selectors at all.
2. **Hook elements by meaning, never by hashed class.** Use `data-testid`, other `data-*` attributes, ids, landmark elements (`main`, `header`) and the site's semantic utility classes (`bg-surface`). Hashed class names like `_of10g` or `x9f619` change with every deploy.
3. **Match text in no language.** Users run these sites in every language. Never select by visible text or `aria-label`.
4. **Gate everything on `html[data-chatwear='<id>']`**, and features on their attributes (`[data-chatwear-grain]`, `[data-chatwear-font-reply]`…), so switching Chatwear off restores the site exactly.
5. **Re-scope, don't fight.** A light composer on a dark page needs dark text: set the site's text variables again on the composer element instead of overriding every child.

## Steps

1. Add the site to `src/platforms/registry.ts`.
2. Write `src/platforms/<id>.css`. The ChatGPT and Claude sheets show the full pattern: variable map, then layout (frame and grain), type, reply details, your messages, the composer.
3. Add `src/entrypoints/<id>.content.ts`, a copy of an existing one with the id changed.
4. Go through the views in [THEME_STANDARDS.md](THEME_STANDARDS.md) and fix what's off.

## Finding what to target

Run these in the site's DevTools console with Chatwear on.

**Which elements paint the page and sidebar colours?** These need the grain background, and the frame's transparent borders go on their outermost containers.

```js
(() => {
  const probe = (v) => { const d = document.createElement('div'); d.style.background = v; document.body.append(d); const c = getComputedStyle(d).backgroundColor; d.remove(); return c; };
  const cs = getComputedStyle(document.documentElement);
  const targets = { bg: probe(cs.getPropertyValue('--cw-bg')), sidebar: probe(cs.getPropertyValue('--cw-sidebar')) };
  return [...document.querySelectorAll('body, body *')].flatMap((e) => {
    const c = getComputedStyle(e);
    const kind = Object.keys(targets).find((k) => targets[k] === c.backgroundColor);
    return kind ? [`${kind}${c.backgroundImage === 'none' ? ' (no grain)' : ''}: ${e.tagName.toLowerCase()} ${[...e.attributes].map((a) => a.name).filter((n) => n.startsWith('data-') || n === 'id').join(' ')}`] : [];
  });
})();
```

**What paints at a point?** Useful for a strip that looks a shade off. Pseudo-elements don't show up here; if every layer looks right, check `getComputedStyle(element, '::before')` on the containers around that point.

```js
document.elementsFromPoint(x, y).map((e) => [e, getComputedStyle(e).backgroundColor, getComputedStyle(e).backgroundImage]);
```

**Where does a colour come from?** Walk the stylesheets for rules that match an element and set its background:

```js
[...document.styleSheets].flatMap((s) => { try { return [...s.cssRules]; } catch { return []; } })
  .filter((r) => r.selectorText && $0.matches(r.selectorText) && r.style.backgroundColor)
  .map((r) => `${r.selectorText} → ${r.style.backgroundColor}`);
```

## Gotchas found so far

- Code blocks aren't always `<pre>`: ChatGPT draws them as a viewer component (`[data-code-block]`).
- Inline-code rules need `code:not(pre code)`. Claude wraps block code as `pre > span > code`, so `:not(pre) > code` matches every line.
- The composer card can move between elements depending on layout (ChatGPT's home screen and conversations differ).
- Sticky headers and the strip behind the composer often paint their own background, sometimes in a pseudo-element, sometimes frosted with `backdrop-filter`. Give them the grain too, or they show as a band.
- Grain is overlay-blended into the surface's own colour (`background-blend-mode: overlay`), so it only goes on elements that paint a solid colour; on a transparent element it shows as a grey veil. Give pseudo-element strips an explicit `background-color` before adding grain.
- Never use `background-attachment: fixed` for grain. Chrome's compositor can fail to paint a large pane that combines a fixed background with a blend mode, and the pane goes black on first load (computed styles and extension screenshots still look fine). Noise shows no seam between surfaces, so scrolling attachment is enough.
- The frame is a bezel: the sidebar takes the frame's colour, and the main pane gets two corner caps (`::before`/`::after`, a radial gradient in the bezel colour) to round its left side. Caps rather than `overflow: clip`, which would cut off menus that open across the pane's edge.
- Sites can re-declare their tokens on any element, not just `<html>`: Claude does it on every `[data-mode]` element, so its Apps page fell back to Claude's own colours until the mapping was repeated there.
- Visit every page, not just the chat: list pages, settings, search and menus often use their own surfaces (Claude's list pages paint from a separate `--df-*` family) and their own frosted sticky headers.
- Check the signed-out pages too, in a fresh profile. They can be a different front end altogether: signed out, chatgpt.com is a separate app whose colours are generated variables (`--x1mzx15b`…), declared again on `<body>`, and Claude's sign-in page uses an unprefixed copy of its tokens (`--surface-1`, `--text-primary`) plus a `--si-*` set. Map those by role, and scope anything with generic names to the signed-out page (`:has(claude-sign-in)`) so it can't reach the app.
- `<html>`'s own background shows in a page-level scrollbar and in a reserved `scrollbar-gutter`, which no fixed frame covers, so the shared stylesheet makes it the bezel colour.
- Check that sidebars stay inside their frame borders. Claude positions its sidebar absolutely at a fixed width, so a border pushes it under the main pane unless it gets `max-width: 100%`.
- In dev mode, Chrome can keep serving an old content-script stylesheet after a rebuild. Click the reload arrow on the extension card when a CSS change doesn't show.
