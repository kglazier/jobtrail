import { useState, useEffect } from 'react';
import type { ParsedJobData, JobStatus } from '../../types/job';
import { STATUS_LABELS, STATUS_COLORS } from '../../types/job';

interface SaveButtonProps {
  jobData: ParsedJobData;
}

export function SaveButton({ jobData }: SaveButtonProps) {
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [existingStatus, setExistingStatus] = useState<JobStatus | null>(null);

  useEffect(() => {
    // Check if this job is already tracked
    browser.runtime
      .sendMessage({ type: 'GET_JOB_STATUS', url: jobData.url })
      .then((response: any) => {
        if (response?.status) {
          setExistingStatus(response.status);
          setStatus('saved');
        }
      })
      .catch(() => {});
  }, [jobData.url]);

  const handleSave = async () => {
    if (status === 'saving') return;
    setStatus('saving');
    try {
      const response: any = await browser.runtime.sendMessage({
        type: 'SAVE_JOB',
        data: jobData,
      });
      if (response?.success) {
        setExistingStatus(response.job?.status || 'bookmarked');
        setStatus('saved');
      }
    } catch {
      setStatus('idle');
    }
  };

  if (status === 'saved' && existingStatus) {
    const colorClass = STATUS_COLORS[existingStatus] || 'bg-green-100 text-green-700';
    return (
      <button
        className={`jobtrail-btn jobtrail-btn-saved ${colorClass}`}
        title={`Tracked: ${STATUS_LABELS[existingStatus]}`}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="20 6 9 17 4 12" />
        </svg>
        {STATUS_LABELS[existingStatus]}
      </button>
    );
  }

  return (
    <button
      onClick={handleSave}
      disabled={status === 'saving'}
      className="jobtrail-btn jobtrail-btn-save"
      title="Save to JobTrail"
    >
      {status === 'saving' ? (
        <>
          <svg className="jobtrail-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" strokeDasharray="30 70" />
          </svg>
          Saving...
        </>
      ) : (
        <>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
            <polyline points="17 21 17 13 7 13 7 21" />
            <polyline points="7 3 7 8 15 8" />
          </svg>
          Save to JobTrail
        </>
      )}
    </button>
  );
}
