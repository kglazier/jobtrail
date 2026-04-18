import type { JobParser } from './types';
import { parseJsonLd, queryText } from './types';
import type { ParsedJobData } from '../../types/job';

export function createIndeedParser(): JobParser {
  return {
    source: 'indeed',

    isJobPage() {
      return (
        /\/viewjob/.test(window.location.pathname) ||
        /\/jobs\?/.test(window.location.href) ||
        document.querySelector('[data-testid="jobsearch-ViewjobPage"]') !== null
      );
    },

    parse(): ParsedJobData | null {
      const jsonLd = parseJsonLd('indeed');
      if (jsonLd && jsonLd.title) return { ...jsonLd, url: window.location.href };

      const title = queryText([
        'h1.jobsearch-JobInfoHeader-title',
        '.jobsearch-JobComponent-title',
        '[data-testid="jobsearch-JobInfoHeader-title"]',
        'h1',
      ]);

      if (!title) return null;

      const company = queryText([
        '[data-company-name]',
        '[data-testid="inlineHeader-companyName"]',
        '.jobsearch-InlineCompanyRating-companyHeader',
      ]);

      const location = queryText([
        '[data-testid="job-location"]',
        '[data-testid="inlineHeader-companyLocation"]',
        '.jobsearch-JobInfoHeader-subtitle > div:last-child',
      ]);

      let salary: string | undefined;
      const salaryEl = document.querySelector(
        '[data-testid="attribute_snippet_testid"], #salaryInfoAndJobType',
      );
      if (salaryEl) {
        const text = salaryEl.textContent?.trim() || '';
        if (/\$|salary|hour|year/i.test(text)) {
          salary = text;
        }
      }

      const descEl = document.querySelector('#jobDescriptionText');
      const description = descEl?.textContent?.trim().slice(0, 500);

      return {
        title,
        company,
        location,
        url: window.location.href,
        source: 'indeed',
        salary,
        description,
      };
    },
  };
}
