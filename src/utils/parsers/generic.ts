import type { JobParser } from './types';
import { parseJsonLd, queryText } from './types';
import type { ParsedJobData } from '../../types/job';

/**
 * Generic parser that works on any page with schema.org JobPosting data
 * or reasonable meta tags. Used as a fallback when no site-specific
 * parser matches.
 */
export function createGenericParser(): JobParser {
  return {
    source: 'other',

    isJobPage() {
      // Check for JSON-LD JobPosting
      const scripts = document.querySelectorAll(
        'script[type="application/ld+json"]',
      );
      for (const script of scripts) {
        try {
          const text = script.textContent || '';
          if (text.includes('JobPosting')) return true;
        } catch {
          // skip
        }
      }

      // Check for common job page indicators in the URL or page content
      const url = window.location.href.toLowerCase();
      const jobUrlPatterns = [
        '/job/', '/jobs/', '/career', '/position', '/opening',
        '/vacancy', '/apply', '/job-listing',
      ];
      return jobUrlPatterns.some((p) => url.includes(p));
    },

    parse(): ParsedJobData | null {
      // Try JSON-LD first
      const jsonLd = parseJsonLd('other');
      if (jsonLd && jsonLd.title) return { ...jsonLd, url: window.location.href };

      // Try meta tags
      const ogTitle =
        document
          .querySelector('meta[property="og:title"]')
          ?.getAttribute('content') || '';
      const title = ogTitle || document.title || '';

      if (!title) return null;

      const ogDesc =
        document
          .querySelector('meta[property="og:description"]')
          ?.getAttribute('content') || '';
      const metaDesc =
        document
          .querySelector('meta[name="description"]')
          ?.getAttribute('content') || '';

      return {
        title: title.trim(),
        company: '', // Will need manual entry
        location: '',
        url: window.location.href,
        source: 'other',
        description: (ogDesc || metaDesc || '').slice(0, 500) || undefined,
      };
    },
  };
}
