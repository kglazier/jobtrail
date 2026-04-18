import type { JobParser } from './types';
import { parseJsonLd, queryText } from './types';
import type { ParsedJobData } from '../../types/job';

export function createWorkdayParser(): JobParser {
  return {
    source: 'workday',

    isJobPage() {
      return (
        window.location.hostname.includes('myworkdayjobs.com') &&
        document.querySelector('[data-automation-id="jobPostingHeader"]') !==
          null
      );
    },

    parse(): ParsedJobData | null {
      const jsonLd = parseJsonLd('workday');
      if (jsonLd && jsonLd.title) return { ...jsonLd, url: window.location.href };

      const title = queryText([
        '[data-automation-id="jobPostingHeader"]',
        'h2[data-automation-id="jobPostingHeader"]',
        'h1',
      ]);

      if (!title) return null;

      const company = queryText([
        '[data-automation-id="jobPostingCompanyName"]',
        '.css-1vuo1sh',
      ]);

      const location = queryText([
        '[data-automation-id="locations"]',
        '[data-automation-id="jobPostingLocation"]',
      ]);

      const descEl = document.querySelector(
        '[data-automation-id="jobPostingDescription"]',
      );
      const description = descEl?.textContent?.trim().slice(0, 500);

      return {
        title,
        company,
        location,
        url: window.location.href,
        source: 'workday',
        description,
      };
    },
  };
}
