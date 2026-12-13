import { fontFaceCss } from './font-faces';
import { loadSettings, watchSettings } from './settings';
import { ATTRS, resolve, type Resolved } from './resolve';
import type { PlatformId } from '../platforms/registry';

const STYLE_ID = 'chatwear-tokens';

/**
 * Applies the user's theme to this page and keeps it applied: it re-renders
 * when settings change in the popup, and puts its attributes and style
 * element back if the app's own rendering removes them (React can reset
 * <html> when it recovers from a hydration mismatch).
 */
export function startChatwear(platform: PlatformId): void {
  const html = document.documentElement;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  let current: Resolved | null = null;

  function syncAttrs() {
    if (!current) return;
    for (const [name, value] of Object.entries(current.attrs)) {
      if (value === null) {
        if (html.hasAttribute(name)) html.removeAttribute(name);
      } else if (html.getAttribute(name) !== value) {
        html.setAttribute(name, value);
      }
    }
  }

  function mountStyle() {
    // A child of <html> rather than <head>: it exists from document_start, and frameworks that
    // manage <head> leave it alone.
    if (!style.isConnected) html.append(style);
  }

  const url = (path: string) => browser.runtime.getURL(path as '/');

  function render(resolved: Resolved) {
    current = resolved;
    const vars = { ...resolved.vars };
    if (resolved.grain) vars['--cw-grain-image'] = `url("${url(`/textures/grain-${resolved.grain}.png`)}")`;
    const lines = Object.entries(vars).map(([k, v]) => `  ${k}: ${v};`);
    style.textContent = Object.keys(resolved.vars).length
      ? `${fontFaceCss(resolved.fonts, url)}\nhtml[data-chatwear] {\n${lines.join('\n')}\n}\n`
      : '';
    mountStyle();
    syncAttrs();
  }

  new MutationObserver(() => {
    mountStyle();
    syncAttrs();
  }).observe(html, { attributes: true, attributeFilter: [...ATTRS], childList: true });

  void loadSettings().then((settings) => render(resolve(settings, platform)));
  watchSettings((settings) => render(resolve(settings, platform)));
}
