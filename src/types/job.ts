export const JOB_STATUSES = [
  'bookmarked',
  'applied',
  'screening',
  'interviewing',
  'offer',
  'rejected',
  'withdrawn',
  'ghosted',
] as const;

export type JobStatus = (typeof JOB_STATUSES)[number];

export const STATUS_LABELS: Record<JobStatus, string> = {
  bookmarked: 'Bookmarked',
  applied: 'Applied',
  screening: 'Screening',
  interviewing: 'Interviewing',
  offer: 'Offer',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
  ghosted: 'Ghosted',
};

export const STATUS_COLORS: Record<JobStatus, string> = {
  bookmarked: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  applied: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
  screening: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300',
  interviewing: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300',
  offer: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
  rejected: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
  withdrawn: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
  ghosted: 'bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500',
};

export type JobSource =
  | 'linkedin'
  | 'indeed'
  | 'glassdoor'
  | 'greenhouse'
  | 'lever'
  | 'workday'
  | 'manual'
  | 'other';

export interface JobEvent {
  id: string;
  date: string;
  fromStatus?: JobStatus;
  toStatus: JobStatus;
  note?: string;
}

export interface JobApplication {
  id: string;
  title: string;
  company: string;
  location: string;
  url: string;
  source: JobSource;
  status: JobStatus;
  salary?: string;
  description?: string;
  notes: string;
  tags: string[];
  dateFound: string;
  dateApplied?: string;
  dateUpdated: string;
  contactName?: string;
  contactEmail?: string;
  events: JobEvent[];
}

export interface ParsedJobData {
  title: string;
  company: string;
  location: string;
  url: string;
  source: JobSource;
  salary?: string;
  description?: string;
}

export interface AppSettings {
  kanbanColumns: JobStatus[];
  defaultStatus: JobStatus;
  theme: 'light' | 'dark' | 'system';
  staleDaysThreshold: number;
}

export const DEFAULT_SETTINGS: AppSettings = {
  kanbanColumns: [
    'bookmarked',
    'applied',
    'screening',
    'interviewing',
    'offer',
    'rejected',
  ],
  defaultStatus: 'bookmarked',
  theme: 'system',
  staleDaysThreshold: 30,
};
