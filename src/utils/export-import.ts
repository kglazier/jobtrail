import type { JobApplication } from '../types/job';

interface ExportData {
  version: 1;
  exportDate: string;
  jobCount: number;
  jobs: JobApplication[];
}

// --- JSON ---

export function exportToJson(jobs: JobApplication[]): void {
  const data: ExportData = {
    version: 1,
    exportDate: new Date().toISOString(),
    jobCount: jobs.length,
    jobs,
  };
  downloadFile(
    JSON.stringify(data, null, 2),
    `jobtrail-export-${dateStamp()}.json`,
    'application/json',
  );
}

export function parseJsonImport(text: string): JobApplication[] {
  const data = JSON.parse(text);
  if (data.version === 1 && Array.isArray(data.jobs)) {
    return data.jobs;
  }
  if (Array.isArray(data)) {
    return data;
  }
  throw new Error('Invalid JSON format. Expected a JobTrail export file.');
}

// --- CSV ---

const CSV_HEADERS = [
  'id',
  'title',
  'company',
  'location',
  'url',
  'source',
  'status',
  'salary',
  'notes',
  'tags',
  'dateFound',
  'dateApplied',
  'dateUpdated',
  'contactName',
  'contactEmail',
];

export function exportToCsv(jobs: JobApplication[]): void {
  const rows = [CSV_HEADERS.join(',')];
  for (const job of jobs) {
    const row = CSV_HEADERS.map((h) => {
      const key = h as keyof JobApplication;
      let val = job[key];
      if (key === 'tags') {
        val = (val as string[]).join(';');
      }
      if (key === 'events') return ''; // skip events in CSV
      if (val === undefined || val === null) return '';
      const str = String(val);
      // Escape CSV: wrap in quotes if contains comma, quote, or newline
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    });
    rows.push(row.join(','));
  }
  downloadFile(
    rows.join('\n'),
    `jobtrail-export-${dateStamp()}.csv`,
    'text/csv',
  );
}

export function parseCsvImport(text: string): Partial<JobApplication>[] {
  const lines = text.split('\n').filter((l) => l.trim());
  if (lines.length < 2) throw new Error('CSV file is empty.');

  const headers = parseCsvLine(lines[0]);
  const jobs: Partial<JobApplication>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i]);
    const job: Record<string, any> = {};
    for (let j = 0; j < headers.length; j++) {
      const key = headers[j].trim();
      const val = values[j]?.trim() ?? '';
      if (key === 'tags') {
        job[key] = val ? val.split(';').map((t: string) => t.trim()) : [];
      } else {
        job[key] = val;
      }
    }
    if (job.title) jobs.push(job as Partial<JobApplication>);
  }
  return jobs;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        result.push(current);
        current = '';
      } else {
        current += ch;
      }
    }
  }
  result.push(current);
  return result;
}

// --- Helpers ---

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function dateStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsText(file);
  });
}
