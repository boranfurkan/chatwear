import '../styles/base.css';
import '../platforms/claude.css';
import { startChatwear } from '../core/apply';
import { platformById } from '../platforms/registry';

export default defineContentScript({
  matches: platformById('claude').matches,
  // Before the page's first paint, so the stylesheet (listed in the manifest) is in place
  // when the settings arrive and the theme switches on.
  runAt: 'document_start',
  main() {
    startChatwear('claude');
  },
});
