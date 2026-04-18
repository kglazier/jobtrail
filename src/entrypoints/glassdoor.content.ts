import { createGlassdoorParser } from '../utils/parsers/glassdoor';

export default defineContentScript({
  matches: ['*://*.glassdoor.com/*', '*://*.glassdoor.co.uk/*'],
  runAt: 'document_idle',

  main() {
    function detect() {
      const parser = createGlassdoorParser();
      if (!parser.isJobPage()) return;
      const jobData = parser.parse();
      if (!jobData?.title) return;
      browser.runtime.sendMessage({ type: 'JOB_DETECTED', data: jobData }).catch(() => {});
    }

    let attempts = 0;
    function tryDetect() {
      detect();
      if (++attempts < 5) setTimeout(tryDetect, 1000);
    }
    tryDetect();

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
