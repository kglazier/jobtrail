import { createGenericParser } from '../utils/parsers/generic';
import { injectSaveButton, notifyJobDetected } from '../utils/content-script-ui';

export default defineContentScript({
  // Cover additional popular job boards not handled by site-specific scripts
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
    if (!jobData || !jobData.title) return;

    notifyJobDetected(jobData);
    injectSaveButton(jobData, ['h1', 'h2']);
  },
});
