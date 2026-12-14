<p align="center">
  <img src="docs/images/banner.png" alt="Chatwear: hand-made themes for ChatGPT and Claude. ChatGPT and Claude shown in the Lavender Ink theme." width="100%">
</p>

<p align="center">
  <b>Hand-made themes for ChatGPT and Claude.</b><br>
  Pick a theme, then make it yours: fonts, accent colour, reply size, grain, and the small details that make a chat app feel like your own desk.
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/chatwear-themes-for-chatg/kakokfgjkioejplhikiommoplphaladh"><img src="https://img.shields.io/chrome-web-store/v/kakokfgjkioejplhikiommoplphaladh?label=chrome%20web%20store&color=f2c9cf" alt="Chrome Web Store version"></a>
  <a href="https://github.com/boranfurkan/chatwear/actions/workflows/ci.yml"><img src="https://github.com/boranfurkan/chatwear/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <a href="https://github.com/boranfurkan/chatwear/releases/latest"><img src="https://img.shields.io/github/v/release/boranfurkan/chatwear?color=c9c2ff&label=release" alt="Latest release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-f7d774" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/permissions-storage%20only-c9f07a" alt="Only permission: storage">
  <img src="https://img.shields.io/badge/tracking-none-9fd8f0" alt="No tracking">
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#colours">Colours</a> ·
  <a href="#make-it-yours">Customise</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

## Why Chatwear

- **Themes with a point of view.** The first, _Lavender Ink_, comes from [furkanboran.info](https://www.furkanboran.info): grainy scene colours inside a rounded night frame, paper-white type, Instrument Serif headings, and pastel stickers with ink outlines.
- **More than the chat.** Menus, dialogs, search, settings, projects, library pages, code blocks and the sign-in screens are themed too, in light and dark mode.
- **Your fonts.** Twelve open-source fonts ship inside the extension, or use any font on your computer. The interface, replies, headings and code each get their own.
- **Readable first.** Every theme is checked against contrast standards in CI, and texture never sits on top of text.
- **Private.** No analytics, no remote code, no network requests. Settings live in Chrome's own sync storage, and the only permission is `storage`. [Privacy policy](PRIVACY.md).
- **Turns off cleanly.** Switch a site off and the page is exactly as the site drew it.

## ChatGPT

<img src="docs/images/chatgpt.png" alt="ChatGPT in the Lavender Ink theme: night sidebar, lavender page with fine grain, a serif heading, a cream message bubble with an ink outline, and a night code block">

## Claude

<img src="docs/images/claude.png" alt="Claude in the Lavender Ink theme: the same night frame and lavender page, with the reply in paper-white type and a night code block captioned CSS">

## Colours

Lavender Ink comes in nine scenes, each from a part of the portfolio it's based on, and five dark colours (Ink, Graphite, Navy, Pine and Espresso) for a quieter screen. Or pick any colour you like: Chatwear builds the theme around it and deepens it only as far as text needs to stay readable. Every colour passes the same contrast checks.

<img src="docs/images/variants.png" alt="Lavender Ink on ChatGPT in every colour: the nine scenes (Lavender, Midnight, Cobalt, Teal, Moss, Brick, Merlot, Mulberry, Aubergine), the five dark colours (Ink, Graphite, Navy, Pine, Espresso), and three picked colours, ocean blue, raspberry and orange, each deepened until text reads">

## Make it yours

<img src="docs/images/popup.png" alt="The Chatwear popup: a live preview of a chat in the Lavender Ink theme, site toggles, the colours grouped as Scenes and Dark, a Your colour picker, and accent swatches" width="280" align="right">

Click the Chatwear icon in the toolbar. The preview at the top updates as you go, and open tabs change straight away.

- **Sites**: turn the theme on or off per site
- **Colour**: nine scenes, five dark colours, or any colour you pick
- **Accent**: buttons, links and highlights; any colour, and text on it stays readable
- **Type**: interface, replies, headings and code, each its own font
- **Reply size**: 85–130% of the site's own size
- **Grain**: film grain on backgrounds, eight strengths or off
- **Screen frame**: the rounded frame around the window, 0–14 px
- **Sticker outlines**: ink borders and hard shadows on your messages and the composer
- **Display type**: big serif greetings and headings, small-caps section labels

<br clear="right">

## Install

### From the Chrome Web Store

[**Add Chatwear to Chrome**](https://chromewebstore.google.com/detail/chatwear-themes-for-chatg/kakokfgjkioejplhikiommoplphaladh). One click, and Chrome keeps it up to date.

### From a release

New versions reach the release page first, while the store version waits for Google's review.

1. Download `chatwear-<version>-chrome.zip` from the [latest release](https://github.com/boranfurkan/chatwear/releases/latest) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose the unzipped folder.

### From source

```bash
git clone https://github.com/boranfurkan/chatwear.git
cd chatwear
npm install
npm run build
```

Then load `.output/chrome-mv3` the same way. (`.output` is hidden on macOS; press <kbd>Cmd</kbd> <kbd>Shift</kbd> <kbd>.</kbd> in the file picker.)

Built and tested in Chrome. Other Chromium browsers (Edge, Brave, Arc) should work the same way. `npm run build:firefox` makes a Firefox build, which hasn't been tested yet.

## Supported sites

| Site | Status |
| --- | --- |
| ChatGPT (`chatgpt.com`) | ✅ |
| Claude (`claude.ai`) | ✅ |
| Gemini | Next up |
| Perplexity, Grok, DeepSeek, Mistral | On the list; the [platform guide](docs/ADDING_A_PLATFORM.md) explains how to add one |

Want another site sooner? [Ask for it](https://github.com/boranfurkan/chatwear/issues/new?template=site_request.yml).

## How it works

Both sites draw from their own design-system variables, so a theme is mostly a mapping from Chatwear's tokens to theirs, plus a few element rules hooked to stable `data-*` attributes (never the sites' hashed class names, which change with every deploy).

```
src/
  core/         types, the resolver (settings → CSS variables), fonts, runtime
  themes/       one file per theme
  platforms/    one stylesheet per site, plus the platform registry
  styles/       rules shared by every site (frame, selection, focus)
  entrypoints/  content scripts and the popup
scripts/        font and texture builders, the theme standards check, icon renderer
store/          Chrome Web Store listing text and images
```

A theme is plain data: colours, fonts, effects and optional variants. Every site gets it through the same `--cw-*` variables, so a new theme works everywhere at once.

## Develop

```bash
npm install
npm run dev            # rebuilds on save
```

Load `.output/chrome-mv3-dev` as an unpacked extension once. Code changes reload it; if a change doesn't show, click the reload arrow on the extension card.

```bash
npm run check          # types and theme standards
npm run build          # production build in .output/chrome-mv3
npm run zip            # store-ready zip
```

## Contributing

New themes and new sites are very welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md), then:

- [Theme standards](docs/THEME_STANDARDS.md): what every theme must meet
- [Adding a theme](docs/ADDING_A_THEME.md)
- [Adding a platform](docs/ADDING_A_PLATFORM.md)

If Chatwear makes your chats nicer to sit with, a ⭐ helps other people find it.

## Credits

Fonts, all under the SIL Open Font License, via [Fontsource](https://fontsource.org): Bricolage Grotesque, Inter, Geist, Geist Mono, Space Grotesk, Atkinson Hyperlegible Next, Instrument Serif, Newsreader, Source Serif 4, Fraunces, JetBrains Mono, IBM Plex Mono.

Chatwear is an independent project and isn't affiliated with or endorsed by OpenAI or Anthropic. ChatGPT and Claude are trademarks of their owners.

## License

[MIT](LICENSE) © Furkan Boran
