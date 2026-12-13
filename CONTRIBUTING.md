# Contributing

Thanks for helping. Themes, new sites, fixes for a site that changed its markup: all welcome.

Please follow the [code of conduct](CODE_OF_CONDUCT.md).

## Set up

You need Node 24 (`nvm use` reads `.nvmrc`).

```bash
npm install
npm run dev
```

In Chrome, open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and choose `.output/chrome-mv3-dev`. Saving a file rebuilds and reloads the extension. If a stylesheet change doesn't show after reloading the page, click the reload arrow on the extension card.

## Before you open a pull request

```bash
npm run check
```

That runs the type check and the [theme standards](docs/THEME_STANDARDS.md). CI runs it too, along with a production build.

Then look at your change in the views listed in the pull request template. To get a conversation with every kind of formatting, send this prompt in a fresh chat:

> For testing a visual theme, reply with a short markdown sample only: an H2 heading, an H3 heading, one paragraph with a link to example.com and some inline code, a 3-item bulleted list, a numbered list of 2 items, a blockquote, a small table with 2 columns and 2 rows, and a 6-line Python code block.

Screenshots help reviews a lot. Take them in a chat with nothing personal in it, and crop out your name and chat history.

## Guides

- [Adding a theme](docs/ADDING_A_THEME.md)
- [Adding a platform](docs/ADDING_A_PLATFORM.md)

## A site changed and broke something

That will happen: these sites ship new front ends often. Open an issue with the site, what looks wrong, and a screenshot. If you can, find the new hook with the snippets in [Adding a platform](docs/ADDING_A_PLATFORM.md) and send the fix.

## Code style

- TypeScript is strict; keep it passing `npm run typecheck`.
- Comments say why, not what.
- CSS: every rule starts at `html[data-chatwear='<platform>']`, and element hooks are `data-*` attributes, ids or landmarks, never hashed class names.
