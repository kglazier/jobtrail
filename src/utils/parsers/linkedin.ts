import type { JobParser } from './types';
import { parseJsonLd } from './types';
import type { ParsedJobData } from '../../types/job';

export function createLinkedInParser(): JobParser {
  return {
    source: 'linkedin',

    isJobPage() {
      return /\/jobs\/(view|search|collections)/.test(window.location.pathname) ||
        window.location.href.includes('currentJobId=');
    },

    parse(): ParsedJobData | null {
      // 1. Try JSON-LD (works on logged-out/public pages)
      const jsonLd = parseJsonLd('linkedin');
      if (jsonLd?.title) {
        console.log('[JobTrail] Parsed via JSON-LD:', jsonLd.title);
        return { ...jsonLd, url: cleanUrl(window.location.href) };
      }

      // 2. Parse document.title — most reliable for logged-in pages
      // Formats: "Job Title - Company | LinkedIn"
      //          "(123) Job Title - Company | LinkedIn"
      //          "Job Title at Company | LinkedIn"
      const pageTitle = document.title;
      console.log('[JobTrail] Parsing document.title:', pageTitle);

      const parsed = parsePageTitle(pageTitle);
      if (!parsed) return null;

      // 3. Try to get location from the page (best-effort)
      const location = findLocation();

      // 4. Try to get salary (best-effort)
      const salary = findSalary();

      return {
        title: parsed.title,
        company: parsed.company,
        location,
        url: cleanUrl(window.location.href),
        source: 'linkedin',
        salary,
      };
    },
  };
}

function parsePageTitle(
  pageTitle: string,
): { title: string; company: string } | null {
  // Strip notification count: "(3) Job Title..."
  let cleaned = pageTitle.replace(/^\(\d+\)\s*/, '');

  // Strip " | LinkedIn" or " - LinkedIn" suffix
  cleaned = cleaned.replace(/\s*[|\-–]\s*LinkedIn\s*$/i, '');

  if (!cleaned || cleaned === 'LinkedIn') return null;

  // Try "Title | Company" format (current LinkedIn format)
  const pipeIdx = cleaned.lastIndexOf(' | ');
  if (pipeIdx > 0) {
    return {
      title: cleaned.slice(0, pipeIdx).trim(),
      company: cleaned.slice(pipeIdx + 3).trim(),
    };
  }

  // Try "Title - Company" format
  const dashIdx = cleaned.lastIndexOf(' - ');
  if (dashIdx > 0) {
    return {
      title: cleaned.slice(0, dashIdx).trim(),
      company: cleaned.slice(dashIdx + 3).trim(),
    };
  }

  // Try "Title at Company" format
  const atMatch = cleaned.match(/^(.+?)\s+at\s+(.+)$/i);
  if (atMatch) {
    return { title: atMatch[1].trim(), company: atMatch[2].trim() };
  }

  // Fallback: whole thing is the title
  return { title: cleaned, company: '' };
}

function findLocation(): string {
  // Try common text patterns on the page
  // LinkedIn shows location near the company name in various containers
  const candidates = document.querySelectorAll(
    'span, div',
  );
  for (const el of candidates) {
    const text = el.textContent?.trim() || '';
    // Match patterns like "City, State" or "City, Country" or "Remote"
    if (
      text.length < 50 &&
      text.length > 3 &&
      /^(Remote|Hybrid|On-site)/.test(text)
    ) {
      return text;
    }
  }
  return '';
}

function findSalary(): string | undefined {
  // Get page text but cut off before related/similar jobs sections
  const body = document.body.innerText;
  const cutoffs = [
    'People also viewed',
    'Similar jobs',
    'More jobs for you',
    'Explore more jobs',
    'You may also like',
    'Other jobs',
  ];
  let text = body;
  for (const cutoff of cutoffs) {
    const idx = text.indexOf(cutoff);
    if (idx > 0) {
      text = text.slice(0, idx);
      break;
    }
  }

  // Find all salary-like amounts (>= $1,000)
  const amounts = [
    ...text.matchAll(/\$[\d,]{4,}(?:\.[\d]+)?[KkMm]?(?:\s*\/\w+)?/g),
  ];
  if (amounts.length === 0) return undefined;

  if (amounts.length >= 2) {
    const first = amounts[0];
    const second = amounts[1];
    // If the two amounts are close together in the text (within 30 chars),
    // treat them as a range
    const gap = second.index! - (first.index! + first[0].length);
    if (gap < 30) {
      return `${first[0].trim()} - ${second[0].trim()}`;
    }
  }

  return amounts[0][0].trim();
}

function cleanUrl(url: string): string {
  // Strip tracking params, keep the essential job URL
  try {
    const u = new URL(url);
    // For /jobs/view/123... URLs, keep it clean
    const viewMatch = u.pathname.match(/\/jobs\/view\/(\d+)/);
    if (viewMatch) {
      return `https://www.linkedin.com/jobs/view/${viewMatch[1]}/`;
    }
    // For search URLs with currentJobId, build a view URL
    const jobId = u.searchParams.get('currentJobId');
    if (jobId) {
      return `https://www.linkedin.com/jobs/view/${jobId}/`;
    }
    return url;
  } catch {
    return url;
  }
}
