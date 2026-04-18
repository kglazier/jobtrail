import type { JobParser } from './types';
import { parseJsonLd, queryText } from './types';
import type { ParsedJobData } from '../../types/job';

export function createGreenhouseParser(): JobParser {
  return {
    source: 'greenhouse',

    isJobPage() {
      return (
        window.location.hostname.includes('greenhouse.io') &&
        /\/jobs\/\d+/.test(window.location.pathname)
      );
    },

    parse(): ParsedJobData | null {
      const jsonLd = parseJsonLd('greenhouse');
      if (jsonLd && jsonLd.title) return { ...jsonLd, url: window.location.href };

      const title = queryText([
        '#header .app-title',
        '.job__title',
        'h1.heading',
        'h1',
      ]);

      if (!title) return null;

      const company = queryText([
        'span.company-name',
        '.company-name',
        '#header .company-name',
      ]);

      const location = queryText([
        '.location',
        '.body--metadata',
      ]);

      const descEl = document.querySelector('#content, .job__description');
      const description = descEl?.textContent?.trim().slice(0, 500);

      return {
        title,
        company,
        location,
        url: window.location.href,
        source: 'greenhouse',
        description,
      };
    },
  };
}
