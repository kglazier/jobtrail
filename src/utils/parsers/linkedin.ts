import type { JobParser } from './types';
import { parseJsonLd, queryText } from './types';
import type { ParsedJobData } from '../../types/job';

export function createLinkedInParser(): JobParser {
  return {
    source: 'linkedin',

    isJobPage() {
      return /\/jobs\/view\/\d+/.test(window.location.pathname);
    },

    parse(): ParsedJobData | null {
      // Try JSON-LD first (most reliable on public pages)
      const jsonLd = parseJsonLd('linkedin');
      if (jsonLd && jsonLd.title) return { ...jsonLd, url: window.location.href };

      // Fall back to DOM selectors
      const title = queryText([
        '.job-details-jobs-unified-top-card__job-title',
        '.jobs-unified-top-card__job-title',
        '.t-24.t-bold',
        'h1.top-card-layout__title',
        'h1',
      ]);

      if (!title) return null;

      const company = queryText([
        '.job-details-jobs-unified-top-card__company-name',
        '.jobs-unified-top-card__company-name',
        '.topcard__org-name-link',
        '.job-details-jobs-unified-top-card__primary-description-container a',
      ]);

      const location = queryText([
        '.job-details-jobs-unified-top-card__bullet',
        '.jobs-unified-top-card__bullet',
        '.topcard__flavor--bullet',
      ]);

      // Salary is sometimes in the insights section
      let salary: string | undefined;
      const insightEls = document.querySelectorAll(
        '.job-details-jobs-unified-top-card__job-insight',
      );
      for (const el of insightEls) {
        const text = el.textContent?.trim() || '';
        if (/\$|salary|compensation|pay/i.test(text)) {
          salary = text;
          break;
        }
      }

      // Description
      const descEl = document.querySelector(
        '#job-details, .jobs-description__content, .jobs-box__html-content',
      );
      const description = descEl?.textContent?.trim().slice(0, 500);

      return {
        title,
        company,
        location,
        url: window.location.href,
        source: 'linkedin',
        salary,
        description,
      };
    },
  };
}
