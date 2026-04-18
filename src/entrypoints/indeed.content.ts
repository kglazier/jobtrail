import { createIndeedParser } from '../utils/parsers/indeed';
import { injectSaveButton, notifyJobDetected } from '../utils/content-script-ui';

export default defineContentScript({
  matches: ['*://*.indeed.com/*'],
  runAt: 'document_idle',

  main() {
    let cleanup: (() => void) | null = null;

    function tryInject() {
      const parser = createIndeedParser();
      if (!parser.isJobPage()) return;

      const jobData = parser.parse();
      if (!jobData || !jobData.title) return;

      notifyJobDetected(jobData);
      cleanup?.();
      cleanup = injectSaveButton(jobData, [
        '.jobsearch-JobInfoHeader-title-container',
        '.jobsearch-ViewJobLayout-jobDisplay h1',
        'h1',
      ]);
    }

    tryInject();

    // Indeed also uses client-side navigation for job results
    let lastUrl = window.location.href;
    const observer = new MutationObserver(() => {
      if (window.location.href !== lastUrl) {
        lastUrl = window.location.href;
        setTimeout(tryInject, 800);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  },
});
