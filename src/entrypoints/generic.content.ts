import { createGenericParser } from '../utils/parsers/generic';

export default defineContentScript({
  matches: [
    '*://*.ziprecruiter.com/*',
    '*://*.dice.com/*',
    '*://*.monster.com/*',
    '*://*.wellfound.com/*',
    '*://*.angel.co/*',
    '*://*.simplyhired.com/*',
    '*://*.builtin.com/*',
    '*://*.ycombinator.com/companies/*/jobs/*',
    '*://*.careers-page.com/*',
    '*://*.jobvite.com/*',
    '*://*.smartrecruiters.com/*',
    '*://*.icims.com/*',
    '*://*.ashbyhq.com/*',
  ],
  runAt: 'document_idle',

  main() {
    const parser = createGenericParser();
    if (!parser.isJobPage()) return;
    const jobData = parser.parse();
    if (!jobData?.title) return;
    browser.runtime.sendMessage({ type: 'JOB_DETECTED', data: jobData }).catch(() => {});
  },
});
