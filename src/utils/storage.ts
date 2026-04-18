import { storage } from 'wxt/utils/storage';
import type { JobApplication, AppSettings } from '../types/job';
import { DEFAULT_SETTINGS } from '../types/job';

export const jobsStorage = storage.defineItem<JobApplication[]>('local:jobs', {
  fallback: [],
});

export const settingsStorage = storage.defineItem<AppSettings>(
  'local:settings',
  {
    fallback: DEFAULT_SETTINGS,
  },
);
