import { createGlassdoorParser } from '../utils/parsers/glassdoor';
import { injectSaveButton, notifyJobDetected } from '../utils/content-script-ui';

export default defineContentScript({
  matches: ['*://*.glassdoor.com/*', '*://*.glassdoor.co.uk/*'],
  runAt: 'document_idle',

  main() {
    let cleanup: (() => void) | null = null;

    function tryInject() {
      const parser = createGlassdoorParser();
      if (!parser.isJobPage()) return;

      const jobData = parser.parse();
      if (!jobData || !jobData.title) return;

      notifyJobDetected(jobData);
      cleanup?.();
      cleanup = injectSaveButton(jobData, [
        '[data-test="job-title"]',
        '.job-title',
        'h1',
      ]);
    }

    tryInject();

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
