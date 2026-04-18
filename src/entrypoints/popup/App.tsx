import { useEffect, useState } from 'react';
import { useJobStore } from '../../utils/store';
import { useTheme } from '../../hooks/useTheme';
import { StatusBadge } from '../../components/StatusBadge';
import { JobForm } from '../../components/JobForm';
import { timeAgo } from '../../utils/dates';
import type { ParsedJobData } from '../../types/job';
import { type JobStatus } from '../../types/job';

export default function App() {
  const { jobs, isLoaded, init, addJob, getJobByUrl } = useJobStore();
  const [showForm, setShowForm] = useState(false);
  const [detected, setDetected] = useState<ParsedJobData | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  useTheme();

  useEffect(() => {
    init();
    // Ask background for detected job on current tab
    browser.runtime.sendMessage({ type: 'GET_DETECTED_JOB' }).then((resp: any) => {
      if (resp?.detected) setDetected(resp.detected);
    }).catch(() => {});
  }, [init]);

  if (!isLoaded) {
    return (
      <div className="w-[380px] p-4 text-center text-sm text-gray-400 dark:bg-gray-900">
        Loading...
      </div>
    );
  }

  const existingJob = detected ? getJobByUrl(detected.url) : null;

  const handleSaveDetected = async () => {
    if (!detected || saveStatus === 'saving') return;
    setSaveStatus('saving');
    await addJob(detected);
    setSaveStatus('saved');
  };

  const statusCounts = jobs.reduce(
    (acc, job) => {
      acc[job.status] = (acc[job.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const recentJobs = [...jobs]
    .sort((a, b) => new Date(b.dateUpdated).getTime() - new Date(a.dateUpdated).getTime())
    .slice(0, 5);

  const activeCounts: JobStatus[] = ['bookmarked', 'applied', 'screening', 'interviewing', 'offer'];

  return (
    <div className="w-[380px] bg-white dark:bg-gray-900">
      {/* Header */}
      <div className="border-b border-gray-100 px-4 py-3 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">JobTrail</h1>
          <span className="text-xs text-gray-400 dark:text-gray-500">
            {jobs.length} job{jobs.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Detected job on current page */}
      {detected && (
        <div className="border-b border-gray-100 px-4 py-3 dark:border-gray-700">
          <p className="mb-1 text-[10px] font-medium uppercase tracking-wide text-blue-600 dark:text-blue-400">
            Job detected on this page
          </p>
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{detected.title}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {detected.company}{detected.location ? ` · ${detected.location}` : ''}
          </p>
          {detected.salary && (
            <p className="mt-0.5 text-xs text-green-600 dark:text-green-400">{detected.salary}</p>
          )}
          <div className="mt-2">
            {existingJob ? (
              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <span>Already tracked:</span>
                <StatusBadge status={existingJob.status} />
              </div>
            ) : saveStatus === 'saved' ? (
              <div className="flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400">
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Saved!
              </div>
            ) : (
              <button onClick={handleSaveDetected} disabled={saveStatus === 'saving'}
                className="w-full rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-70">
                {saveStatus === 'saving' ? 'Saving...' : 'Save to JobTrail'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Status summary */}
      {jobs.length > 0 && (
        <div className="flex flex-wrap gap-2 border-b border-gray-100 px-4 py-3 dark:border-gray-700">
          {activeCounts.map((status) => {
            const count = statusCounts[status] || 0;
            if (count === 0) return null;
            return (
              <div key={status} className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400">
                <StatusBadge status={status} />
                <span>{count}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Job / Form */}
      <div className="px-4 py-3">
        {showForm ? (
          <JobForm onDone={() => setShowForm(false)} />
        ) : (
          <button onClick={() => setShowForm(true)}
            className="w-full rounded-md border-2 border-dashed border-gray-200 px-3 py-2 text-sm text-gray-500 hover:border-blue-300 hover:text-blue-600 dark:border-gray-700 dark:text-gray-400 dark:hover:border-blue-500">
            + Add Job Manually
          </button>
        )}
      </div>

      {/* Recent Jobs */}
      {recentJobs.length > 0 && !showForm && (
        <div className="border-t border-gray-100 px-4 py-3 dark:border-gray-700">
          <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">Recent</h2>
          <div className="space-y-2">
            {recentJobs.map((job) => (
              <div key={job.id} className="flex items-start justify-between rounded-lg p-2 hover:bg-gray-50 dark:hover:bg-gray-800">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">{job.title}</p>
                  <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                    {job.company}{job.location ? ` · ${job.location}` : ''}
                  </p>
                </div>
                <div className="ml-2 flex flex-col items-end gap-1">
                  <StatusBadge status={job.status} />
                  <span className="text-[10px] text-gray-400 dark:text-gray-500">{timeAgo(job.dateUpdated)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {jobs.length === 0 && !showForm && !detected && (
        <div className="px-4 py-6 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">No jobs tracked yet.</p>
          <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
            Visit a job posting and click this icon to save it.
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="border-t border-gray-100 px-4 py-2 dark:border-gray-700">
        <button
          onClick={() => browser.runtime.sendMessage({ type: 'OPEN_SIDE_PANEL' })}
          className="w-full text-center text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400">
          Open full dashboard
        </button>
      </div>
    </div>
  );
}
