import type { JobParser } from './types';
import { parseJsonLd, queryText } from './types';
import type { ParsedJobData } from '../../types/job';

export function createGlassdoorParser(): JobParser {
  return {
    source: 'glassdoor',

    isJobPage() {
      return (
        /\/job-listing\//.test(window.location.pathname) ||
        /\/Job\//.test(window.location.pathname) ||
        document.querySelector('[data-test="job-title"]') !== null
      );
    },

    parse(): ParsedJobData | null {
      const jsonLd = parseJsonLd('glassdoor');
      if (jsonLd && jsonLd.title) return { ...jsonLd, url: window.location.href };

      const title = queryText([
        '[data-test="job-title"]',
        '.job-title',
        'h1',
      ]);

      if (!title) return null;

      const company = queryText([
        '[data-test="employer-name"]',
        '.employer-name',
      ]);

      const location = queryText([
        '[data-test="location"]',
        '.location',
      ]);

      const salaryText = queryText([
        '[data-test="salary-estimate"]',
        '.salary-estimate',
      ]);
      const salary = salaryText || undefined;

      const descEl = document.querySelector(
        '[data-test="job-description"], .jobDescriptionContent',
      );
      const description = descEl?.textContent?.trim().slice(0, 500);

      return {
        title,
        company,
        location,
        url: window.location.href,
        source: 'glassdoor',
        salary,
        description,
      };
    },
  };
}
