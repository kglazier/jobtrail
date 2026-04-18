import { create } from 'zustand';
import { nanoid } from 'nanoid';
import { jobsStorage, settingsStorage } from './storage';
import type {
  JobApplication,
  JobStatus,
  AppSettings,
  ParsedJobData,
} from '../types/job';
import { DEFAULT_SETTINGS } from '../types/job';

interface JobStore {
  jobs: JobApplication[];
  settings: AppSettings;
  isLoaded: boolean;

  init: () => Promise<void>;
  addJob: (data: ParsedJobData) => Promise<JobApplication>;
  addManualJob: (
    data: Pick<JobApplication, 'title' | 'company' | 'location' | 'url'> &
      Partial<Pick<JobApplication, 'salary' | 'notes' | 'tags'>>,
  ) => Promise<JobApplication>;
  updateJob: (id: string, updates: Partial<JobApplication>) => Promise<void>;
  deleteJob: (id: string) => Promise<void>;
  updateStatus: (
    id: string,
    status: JobStatus,
    note?: string,
  ) => Promise<void>;
  importJobs: (jobs: JobApplication[]) => Promise<void>;
  updateSettings: (updates: Partial<AppSettings>) => Promise<void>;
  getJobByUrl: (url: string) => JobApplication | undefined;
}

export const useJobStore = create<JobStore>((set, get) => ({
  jobs: [],
  settings: DEFAULT_SETTINGS,
  isLoaded: false,

  init: async () => {
    const [jobs, settings] = await Promise.all([
      jobsStorage.getValue(),
      settingsStorage.getValue(),
    ]);
    set({ jobs: jobs ?? [], settings: settings ?? DEFAULT_SETTINGS, isLoaded: true });

    jobsStorage.watch((newJobs) => {
      if (newJobs) set({ jobs: newJobs });
    });
    settingsStorage.watch((newSettings) => {
      if (newSettings) set({ settings: newSettings });
    });
  },

  addJob: async (data) => {
    const now = new Date().toISOString();
    const defaultStatus = get().settings.defaultStatus;
    const job: JobApplication = {
      id: nanoid(),
      ...data,
      status: defaultStatus,
      notes: '',
      tags: [],
      dateFound: now,
      dateUpdated: now,
      events: [{ id: nanoid(), date: now, toStatus: defaultStatus }],
    };
    const updated = [...get().jobs, job];
    set({ jobs: updated });
    await jobsStorage.setValue(updated);
    return job;
  },

  addManualJob: async (data) => {
    const now = new Date().toISOString();
    const defaultStatus = get().settings.defaultStatus;
    const job: JobApplication = {
      id: nanoid(),
      title: data.title,
      company: data.company,
      location: data.location,
      url: data.url,
      source: 'manual',
      status: defaultStatus,
      salary: data.salary,
      notes: data.notes ?? '',
      tags: data.tags ?? [],
      dateFound: now,
      dateUpdated: now,
      events: [{ id: nanoid(), date: now, toStatus: defaultStatus }],
    };
    const updated = [...get().jobs, job];
    set({ jobs: updated });
    await jobsStorage.setValue(updated);
    return job;
  },

  updateJob: async (id, updates) => {
    const jobs = get().jobs.map((job) => {
      if (job.id !== id) return job;
      return { ...job, ...updates, dateUpdated: new Date().toISOString() };
    });
    set({ jobs });
    await jobsStorage.setValue(jobs);
  },

  deleteJob: async (id) => {
    const jobs = get().jobs.filter((job) => job.id !== id);
    set({ jobs });
    await jobsStorage.setValue(jobs);
  },

  updateStatus: async (id, status, note) => {
    const jobs = get().jobs.map((job) => {
      if (job.id !== id) return job;
      const now = new Date().toISOString();
      return {
        ...job,
        status,
        dateUpdated: now,
        dateApplied:
          status === 'applied' && !job.dateApplied ? now : job.dateApplied,
        events: [
          ...job.events,
          {
            id: nanoid(),
            date: now,
            fromStatus: job.status,
            toStatus: status,
            note,
          },
        ],
      };
    });
    set({ jobs });
    await jobsStorage.setValue(jobs);
  },

  importJobs: async (newJobs) => {
    const existing = get().jobs;
    const existingUrls = new Set(existing.map((j) => j.url));
    const deduped = newJobs.filter((j) => !existingUrls.has(j.url));
    const merged = [...existing, ...deduped];
    set({ jobs: merged });
    await jobsStorage.setValue(merged);
  },

  updateSettings: async (updates) => {
    const settings = { ...get().settings, ...updates };
    set({ settings });
    await settingsStorage.setValue(settings);
  },

  getJobByUrl: (url) => {
    return get().jobs.find((j) => j.url === url);
  },
}));
