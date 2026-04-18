import type { JobStatus, ParsedJobData } from './job';

export type Message =
  | { type: 'JOB_DETECTED'; data: ParsedJobData }
  | { type: 'SAVE_JOB'; data: ParsedJobData }
  | { type: 'GET_JOB_STATUS'; url: string }
  | { type: 'JOB_STATUS_RESPONSE'; status: JobStatus | null }
  | { type: 'GET_DETECTED_JOB' }
  | { type: 'BADGE_UPDATE'; count: number };
