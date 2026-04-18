import type { JobSource, ParsedJobData } from '../../types/job';

export interface JobParser {
  readonly source: JobSource;
  isJobPage(): boolean;
  parse(): ParsedJobData | null;
}

/**
 * Try to extract a JobPosting from JSON-LD structured data on the page.
 * Many job sites (and ATS platforms) embed schema.org/JobPosting data.
 */
export function parseJsonLd(source: JobSource): ParsedJobData | null {
  const scripts = document.querySelectorAll(
    'script[type="application/ld+json"]',
  );
  for (const script of scripts) {
    try {
      const data = JSON.parse(script.textContent || '');
      const posting = findJobPosting(data);
      if (posting) {
        return {
          title: posting.title || '',
          company: extractCompany(posting),
          location: extractLocation(posting),
          url: posting.url || window.location.href,
          source,
          salary: extractSalary(posting),
          description: extractDescription(posting),
        };
      }
    } catch {
      // Invalid JSON, skip
    }
  }
  return null;
}

function findJobPosting(data: any): any {
  if (!data) return null;
  if (data['@type'] === 'JobPosting') return data;
  if (Array.isArray(data)) {
    for (const item of data) {
      const found = findJobPosting(item);
      if (found) return found;
    }
  }
  if (data['@graph'] && Array.isArray(data['@graph'])) {
    return findJobPosting(data['@graph']);
  }
  return null;
}

function extractCompany(posting: any): string {
  const org = posting.hiringOrganization;
  if (!org) return '';
  if (typeof org === 'string') return org;
  return org.name || '';
}

function extractLocation(posting: any): string {
  const loc = posting.jobLocation;
  if (!loc) {
    if (posting.jobLocationType === 'TELECOMMUTE') return 'Remote';
    return '';
  }
  if (typeof loc === 'string') return loc;
  if (Array.isArray(loc)) {
    return loc
      .map((l: any) => extractSingleLocation(l))
      .filter(Boolean)
      .join('; ');
  }
  return extractSingleLocation(loc);
}

function extractSingleLocation(loc: any): string {
  if (!loc) return '';
  const addr = loc.address;
  if (!addr) return loc.name || '';
  if (typeof addr === 'string') return addr;
  const parts = [
    addr.addressLocality,
    addr.addressRegion,
    addr.addressCountry,
  ].filter(Boolean);
  return parts.join(', ');
}

function extractSalary(posting: any): string | undefined {
  const salary = posting.baseSalary || posting.estimatedSalary;
  if (!salary) return undefined;
  if (typeof salary === 'string') return salary;
  const value = salary.value;
  if (!value) return undefined;
  if (typeof value === 'number') {
    return `${salary.currency || '$'}${value.toLocaleString()}`;
  }
  if (value.minValue && value.maxValue) {
    const currency = salary.currency || '$';
    return `${currency}${value.minValue.toLocaleString()} - ${currency}${value.maxValue.toLocaleString()}`;
  }
  return undefined;
}

function extractDescription(posting: any): string | undefined {
  const desc = posting.description;
  if (!desc) return undefined;
  // Strip HTML tags and truncate
  const text = desc.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return text.slice(0, 500);
}

/**
 * Helper: get text content from the first matching selector
 */
export function queryText(selectors: string[]): string {
  for (const selector of selectors) {
    const el = document.querySelector(selector);
    if (el?.textContent?.trim()) {
      return el.textContent.trim();
    }
  }
  return '';
}
