import type { JobParser } from './types';
import { parseJsonLd, queryText } from './types';
import type { ParsedJobData } from '../../types/job';

export function createLeverParser(): JobParser {
  return {
    source: 'lever',

    isJobPage() {
      return (
        window.location.hostname.includes('lever.co') &&
        document.querySelector('.posting-headline') !== null
      );
    },

    parse(): ParsedJobData | null {
      const jsonLd = parseJsonLd('lever');
      if (jsonLd && jsonLd.title) return { ...jsonLd, url: window.location.href };

      const title = queryText([
        '.posting-headline h2',
        'h2',
      ]);

      if (!title) return null;

      const company = queryText([
        '.main-header-text h1',
        '.posting-categories .sort-by-team',
      ]);

      const location = queryText([
        '.posting-categories .sort-by-location',
        '.location',
      ]);

      const descEl = document.querySelector('.posting-page .section-wrapper');
      const description = descEl?.textContent?.trim().slice(0, 500);

      return {
        title,
        company,
        location,
        url: window.location.href,
        source: 'lever',
        description,
      };
    },
  };
}
