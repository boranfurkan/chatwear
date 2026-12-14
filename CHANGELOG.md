# Changelog

## 0.2.0 · 2026-12-14

- Five dark colours for Lavender Ink: Ink, Graphite, Navy, Pine and Espresso. Near-black pages with a trace of colour, for a quieter screen.
- Your colour: pick any page colour in the popup and Chatwear builds the theme around it. It keeps the hue, and deepens the colour only as far as it takes for text to stay readable; the popup says when it did. `npm run check:themes` tries 576 picks, from black to white and grey to neon, against every contrast standard.
- The colours are grouped in the popup, as Scenes and Dark.
- ChatGPT: the collapsed sidebar's icons sit centred in their rail; the frame had pushed them against the page.
- Claude: its new sidebar fits the frame again. The screen keeps a frame's width from it, the hairline and resize line beside it are gone, the collapsed icon rail is part of the frame instead of the page colour, and the screen's left corners are rounded again (they had moved under the sidebar). The sidebar itself is left exactly as Claude lays it out, so the hover peek, the open and close animation and the first paint after a reload look as they do without the theme.
- Claude: Your library's list has the film grain again; a notice banner painted the page colour over it.
- Scrollbars a site hides on purpose stay hidden where scroll bars always show (Windows, or a mouse on macOS).

## 0.1.1 · 2026-12-13

- Signed-out ChatGPT (its home, log-in sheet and cookie notice) and Claude's sign-in page now wear the theme; before, they kept the sites' own colours.
- ChatGPT: on the signed-out home, the composer's backdrop no longer shows as a band across the page.
- The page's own scrollbar and scrollbar gutter take the frame's colour instead of the page's.

## 0.1.0 · 2026-12-13

The first release.

- ChatGPT (`chatgpt.com`) and Claude (`claude.ai`), including menus, dialogs, search, settings, projects, library pages and code blocks, in light and dark mode.
- _Lavender Ink_, the first theme, in nine colours: Lavender, Midnight, Cobalt, Teal, Moss, Brick, Merlot, Mulberry and Aubergine.
- Twelve bundled open-source fonts, or any font installed on your computer, chosen separately for the interface, replies, headings and code.
- Accent colour, reply size, film grain, screen frame, sticker outlines and display type, all from the toolbar popup with a live preview.
- Theme standards checked in CI: contrast, colour range and font sources.
