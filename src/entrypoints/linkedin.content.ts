import { createLinkedInParser } from '../utils/parsers/linkedin';
import { injectSaveButton, notifyJobDetected } from '../utils/content-script-ui';

export default defineContentScript({
  matches: ['*://*.linkedin.com/jobs/*'],
  runAt: 'document_idle',

  main() {
    let cleanup: (() => void) | null = null;

    function tryInject() {
      const parser = createLinkedInParser();
      if (!parser.isJobPage()) return;

      const jobData = parser.parse();
      if (!jobData || !jobData.title) return;

      notifyJobDetected(jobData);
      cleanup?.();
      cleanup = injectSaveButton(jobData, [
        '.job-details-jobs-unified-top-card__container--two-pane',
        '.jobs-unified-top-card__content--two-pane',
        '.top-card-layout__entity-info',
        '.jobs-details__main-content h1',
      ]);
    }

    // Initial inject
    tryInject();

    // LinkedIn is a SPA — watch for URL changes
    let lastUrl = window.location.href;
    const observer = new MutationObserver(() => {
      if (window.location.href !== lastUrl) {
        lastUrl = window.location.href;
        // Wait for DOM to settle after navigation
        setTimeout(tryInject, 1000);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  },
});
