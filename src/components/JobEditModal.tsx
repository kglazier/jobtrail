import { useState } from 'react';
import { useJobStore } from '../utils/store';
import { StatusBadge } from './StatusBadge';
import { formatDate } from '../utils/dates';
import {
  JOB_STATUSES,
  STATUS_LABELS,
  type JobApplication,
  type JobStatus,
} from '../types/job';

interface JobEditModalProps {
  job: JobApplication;
  onClose: () => void;
}

const inputClass =
  'w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100';

export function JobEditModal({ job, onClose }: JobEditModalProps) {
  const { updateJob, updateStatus, deleteJob } = useJobStore();
  const [title, setTitle] = useState(job.title);
  const [company, setCompany] = useState(job.company);
  const [location, setLocation] = useState(job.location);
  const [salary, setSalary] = useState(job.salary ?? '');
  const [notes, setNotes] = useState(job.notes);
  const [tagsInput, setTagsInput] = useState(job.tags.join(', '));
  const [contactName, setContactName] = useState(job.contactName ?? '');
  const [contactEmail, setContactEmail] = useState(job.contactEmail ?? '');

  const handleSave = async () => {
    await updateJob(job.id, {
      title: title.trim(),
      company: company.trim(),
      location: location.trim(),
      salary: salary.trim() || undefined,
      notes: notes.trim(),
      tags: tagsInput.split(',').map((t) => t.trim()).filter(Boolean),
      contactName: contactName.trim() || undefined,
      contactEmail: contactEmail.trim() || undefined,
    });
    onClose();
  };

  const handleStatusChange = async (newStatus: JobStatus) => {
    await updateStatus(job.id, newStatus);
  };

  const handleDelete = async () => {
    if (confirm('Delete this job?')) {
      await deleteJob(job.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 pt-8">
      <div className="mx-4 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-gray-800">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3 dark:border-gray-700">
          <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">Edit Job</h2>
          <button onClick={onClose}
            className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-4 p-5">
          {/* Status changer */}
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Status</label>
            <div className="flex flex-wrap gap-1.5">
              {JOB_STATUSES.map((status) => (
                <button key={status} onClick={() => handleStatusChange(status)}
                  className={`rounded-full border px-2.5 py-1 text-xs transition ${
                    job.status === status
                      ? 'border-blue-500 bg-blue-50 font-medium text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                      : 'border-gray-200 text-gray-500 hover:border-gray-300 dark:border-gray-600 dark:text-gray-400 dark:hover:border-gray-500'
                  }`}>
                  {STATUS_LABELS[status]}
                </button>
              ))}
            </div>
          </div>

          {/* Fields */}
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Title</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Company</label>
              <input value={company} onChange={(e) => setCompany(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Location</label>
              <input value={location} onChange={(e) => setLocation(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Salary</label>
              <input value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Tags (comma-separated)</label>
              <input value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} placeholder="react, remote, startup" className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Contact Name</label>
              <input value={contactName} onChange={(e) => setContactName(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Contact Email</label>
              <input value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className={inputClass} />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
              className={`${inputClass} resize-none`} placeholder="Interview notes, recruiter details, etc." />
          </div>

          {/* Timeline */}
          {job.events.length > 0 && (
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Timeline</label>
              <div className="space-y-1 rounded-md bg-gray-50 p-2 dark:bg-gray-700/50">
                {job.events.map((event) => (
                  <div key={event.id} className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                    <span className="shrink-0 text-gray-400 dark:text-gray-500">{formatDate(event.date)}</span>
                    {event.fromStatus ? (
                      <>
                        <StatusBadge status={event.fromStatus} />
                        <span>→</span>
                        <StatusBadge status={event.toStatus} />
                      </>
                    ) : (
                      <>
                        <span>Created as</span>
                        <StatusBadge status={event.toStatus} />
                      </>
                    )}
                    {event.note && <span className="italic text-gray-400 dark:text-gray-500">— {event.note}</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {job.url && (
            <div>
              <a href={job.url} target="_blank" rel="noopener noreferrer"
                className="text-xs text-blue-600 hover:underline dark:text-blue-400">
                View original posting →
              </a>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3 dark:border-gray-700">
          <button onClick={handleDelete} className="text-xs text-red-500 hover:text-red-600">Delete job</button>
          <div className="flex gap-2">
            <button onClick={onClose}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700">
              Cancel
            </button>
            <button onClick={handleSave}
              className="rounded-md bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700">
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
