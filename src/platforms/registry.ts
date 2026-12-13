/**
 * The chat apps Chatwear themes. Kept free of browser code because
 * wxt.config.ts reads it at build time to fill in the manifest.
 *
 * Adding a platform: add an entry here, a stylesheet in this folder and a
 * content script in src/entrypoints (see docs/ADDING_A_PLATFORM.md).
 */
export interface Platform {
  id: PlatformId;
  name: string;
  /** Match patterns for the content script and the web-accessible fonts. */
  matches: string[];
}

export type PlatformId = 'chatgpt' | 'claude';

export const PLATFORMS: Platform[] = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    matches: ['https://chatgpt.com/*', 'https://chat.openai.com/*'],
  },
  {
    id: 'claude',
    name: 'Claude',
    matches: ['https://claude.ai/*'],
  },
];

export function platformById(id: PlatformId): Platform {
  const platform = PLATFORMS.find((p) => p.id === id);
  if (!platform) throw new Error(`Unknown platform: ${id}`);
  return platform;
}
