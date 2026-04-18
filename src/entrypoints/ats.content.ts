import { createGreenhouseParser } from '../utils/parsers/greenhouse';
import { createLeverParser } from '../utils/parsers/lever';
import { createWorkdayParser } from '../utils/parsers/workday';

export default defineContentScript({
  matches: [
    '*://*.greenhouse.io/*',
    '*://*.lever.co/*',
    '*://*.myworkdayjobs.com/*',
  ],
  runAt: 'document_idle',

  main() {
    const parsers = [
      createGreenhouseParser(),
      createLeverParser(),
      createWorkdayParser(),
    ];

    for (const parser of parsers) {
      if (!parser.isJobPage()) continue;
      const jobData = parser.parse();
      if (!jobData?.title) continue;
      browser.runtime.sendMessage({ type: 'JOB_DETECTED', data: jobData }).catch(() => {});
      return;
    }
  },
});
