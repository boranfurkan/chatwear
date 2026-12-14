# Chrome Web Store listing

Everything the developer dashboard asks for, ready to paste. Images are in `store/images/`; the package is the release zip (`npm run zip` → `.output/chatwear-<version>-chrome.zip`).

## Package

Upload `.output/chatwear-0.2.0-chrome.zip`. The title and summary come from the manifest:

- **Title:** Chatwear: Themes for ChatGPT & Claude
- **Summary:** Hand-made themes for AI chat apps, with your own fonts, accent colour and text size. No tracking, no network requests.

## Store listing

**Description**

```
Chatwear gives ChatGPT and Claude hand-made themes, then lets you make them your own: fonts, accent colour, reply size, film grain and the small details that make a chat app feel like your own desk.

THEMES WITH A POINT OF VIEW
The first theme, Lavender Ink, comes from a designer's portfolio: grainy scene colours inside a rounded night frame, paper-white type, serif headings, and pastel stickers with ink outlines. It comes in nine scene colours and five dark ones (Ink, Graphite, Navy, Pine and Espresso), or pick any colour and Chatwear builds the theme around it while keeping text readable.

MORE THAN THE CHAT
Menus, dialogs, search, settings, projects, library pages, code blocks and the sign-in screens are themed too, in light and dark mode.

MAKE IT YOURS
• Twelve open-source fonts built in, or any font installed on your computer, chosen separately for the interface, replies, headings and code
• Any accent colour; text on it is kept readable
• Reply size from 85% to 130%
• Film grain on backgrounds, eight strengths or off
• A rounded screen frame, sticker outlines and display headings, each on or off
• A live preview in the popup, and open tabs update straight away

READABLE FIRST
Every theme is checked against contrast standards, and texture never sits on top of text.

PRIVATE
No analytics, no remote code, no network requests at all. Your settings stay in Chrome's own sync storage. The only permission is storage, and Chatwear runs only on chatgpt.com, chat.openai.com and claude.ai.

OPEN SOURCE
Free and MIT-licensed. Code, issues and new themes: https://github.com/boranfurkan/chatwear

Chatwear is an independent project and isn't affiliated with or endorsed by OpenAI or Anthropic. ChatGPT and Claude are trademarks of their owners.
```

- **Category:** Functionality & UI
- **Language:** English

**Graphic assets** (all in `store/images/`)

| Field | File |
| --- | --- |
| Store icon (128×128) | `icon-128.png` |
| Screenshots (1280×800, in this order) | `shot-1-chatgpt.png`, `shot-2-claude.png`, `shot-3-colours.png`, `shot-4-customise.png`, `shot-5-details.png` |
| Small promo tile (440×280) | `promo-small-440x280.png` |
| Marquee promo tile (1400×560) | `promo-marquee-1400x560.png` |

**Additional fields**

- **Homepage URL:** https://github.com/boranfurkan/chatwear
- **Support URL:** https://github.com/boranfurkan/chatwear/issues
- **Mature content:** No

## Privacy practices

**Single purpose**

```
Chatwear changes how ChatGPT and Claude look: it applies a theme (colours, fonts and layout details) that the user can customise from the toolbar popup.
```

**Permission justification: storage**

```
Saves the user's Chatwear settings (theme, colour, fonts, sizes and on/off toggles) and keeps them in sync across their Chrome browsers. Nothing else is stored.
```

**Host permission justification** (content scripts on chatgpt.com, chat.openai.com and claude.ai)

```
On these three sites only, Chatwear adds its stylesheet and a few data attributes to the page to apply the theme. It doesn't read, store or send page content or conversations, and it makes no network requests.
```

**Remote code:** No, I am not using remote code. (All code and fonts ship inside the package.)

**Data usage:** tick none of the data types; Chatwear collects no user data. Tick all three certifications:

- I do not sell or transfer user data to third parties, outside of the approved use cases
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- I do not use or transfer user data to determine creditworthiness or for lending purposes

**Privacy policy URL:** https://github.com/boranfurkan/chatwear/blob/main/PRIVACY.md

## Distribution

- **Payments:** Free
- **Visibility:** Public
- **Regions:** All regions

## Test instructions (for reviewers)

```
No account or setup needed. Open https://chatgpt.com or https://claude.ai/login: the theme applies straight away, signed in or out. Click the Chatwear icon in the toolbar to change the colour, fonts, accent, grain and other options; open tabs update immediately. Each site can be switched off from the popup.
```
