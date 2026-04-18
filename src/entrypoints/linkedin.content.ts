import { createLinkedInParser } from '../utils/parsers/linkedin';

export default defineContentScript({
  matches: ['*://*.linkedin.com/jobs/*'],
  runAt: 'document_idle',

  main() {
    // Just detect and parse — the popup/side panel handles the UI
    function detect() {
      const parser = createLinkedInParser();
      if (!parser.isJobPage()) return;

      const jobData = parser.parse();
      if (!jobData?.title) return;

      browser.runtime.sendMessage({ type: 'JOB_DETECTED', data: jobData }).catch(() => {});
    }

    // Retry since LinkedIn loads content async
    let attempts = 0;
    function tryDetect() {
      detect();
      if (++attempts < 5) setTimeout(tryDetect, 1000);
    }
    tryDetect();

    // SPA navigation
    let lastUrl = window.location.href;
    const observer = new MutationObserver(() => {
      if (window.location.href !== lastUrl) {
        lastUrl = window.location.href;
        attempts = 0;
        setTimeout(tryDetect, 500);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  },
});
