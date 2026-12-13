import { defineConfig } from 'wxt';
import { PLATFORMS } from './src/platforms/registry';

export default defineConfig({
  srcDir: 'src',
  publicDir: 'public',
  modules: ['@wxt-dev/module-react'],
  // Load .output/chrome-mv3-dev into your everyday Chrome instead of a fresh profile:
  // the themes have to be checked on accounts that are signed in.
  webExt: { disabled: true },
  manifest: {
    name: 'Chatwear: Themes for ChatGPT & Claude',
    short_name: 'Chatwear',
    description:
      'Hand-made themes for AI chat apps, with your own fonts, accent colour and text size. No tracking, no network requests.',
    permissions: ['storage'],
    action: { default_title: 'Chatwear' },
    web_accessible_resources: [
      {
        resources: ['fonts/*', 'textures/*'],
        matches: PLATFORMS.flatMap((p) => p.matches),
      },
    ],
  },
});
