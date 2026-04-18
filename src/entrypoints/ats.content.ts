import { createGreenhouseParser } from '../utils/parsers/greenhouse';
import { createLeverParser } from '../utils/parsers/lever';
import { createWorkdayParser } from '../utils/parsers/workday';
import { injectSaveButton, notifyJobDetected } from '../utils/content-script-ui';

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
      if (!jobData || !jobData.title) continue;

      notifyJobDetected(jobData);
      injectSaveButton(jobData, ['h1', 'h2', '.posting-headline']);
      return;
    }
  },
});
