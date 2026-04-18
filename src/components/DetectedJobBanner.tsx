import { useEffect, useState } from 'react';
import { useJobStore } from '../utils/store';
import { StatusBadge } from './StatusBadge';
import type { ParsedJobData } from '../types/job';

export function DetectedJobBanner() {
  const { addJob, getJobByUrl, jobs } = useJobStore();
  const [detected, setDetected] = useState<ParsedJobData | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  useEffect(() => {
    browser.runtime
      .sendMessage({ type: 'GET_DETECTED_JOB' })
      .then((resp: any) => {
        if (resp?.detected) setDetected(resp.detected);
      })
      .catch(() => {});

    // Listen for new detections while panel is open
    const listener = (message: any) => {
      if (message?.type === 'JOB_DETECTED' && message.data) {
        setDetected(message.data);
        setSaveStatus('idle');
      }
    };
    browser.runtime.onMessage.addListener(listener);
    return () => browser.runtime.onMessage.removeListener(listener);
  }, []);

  // Reset save status when detected job changes
  useEffect(() => {
    setSaveStatus('idle');
  }, [detected?.url]);

  if (!detected) return null;

  const existingJob = getJobByUrl(detected.url);

  const handleSave = async () => {
    if (saveStatus === 'saving') return;
    setSaveStatus('saving');
    await addJob(detected);
    setSaveStatus('saved');
  };

  return (
    <div className="border-b border-blue-100 bg-blue-50/50 px-3 py-2 dark:border-blue-900 dark:bg-blue-950/30">
      <p className="mb-1 text-[10px] font-medium uppercase tracking-wide text-blue-600 dark:text-blue-400">
        Job detected
      </p>
      <p className="text-xs font-medium text-gray-900 dark:text-gray-100 truncate">
        {detected.title}
      </p>
      <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate">
        {detected.company}
        {detected.location ? ` · ${detected.location}` : ''}
      </p>
      {detected.salary && (
        <p className="text-[10px] text-green-600 dark:text-green-400">{detected.salary}</p>
      )}
      <div className="mt-1.5">
        {existingJob ? (
          <div className="flex items-center gap-1.5 text-[10px] text-gray-500 dark:text-gray-400">
            <span>Tracked:</span>
            <StatusBadge status={existingJob.status} />
          </div>
        ) : saveStatus === 'saved' ? (
          <div className="flex items-center gap-1 text-[10px] text-green-600 dark:text-green-400">
            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <polyline points="20 6 9 17 4 12" />
            </svg>
            Saved!
          </div>
        ) : (
          <button
            onClick={handleSave}
            disabled={saveStatus === 'saving'}
            className="rounded bg-blue-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-blue-700 disabled:opacity-70"
          >
            {saveStatus === 'saving' ? 'Saving...' : 'Save to JobTrail'}
          </button>
        )}
      </div>
    </div>
  );
}
