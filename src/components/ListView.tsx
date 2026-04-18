import { useState, useMemo } from 'react';
import { useJobStore } from '../utils/store';
import { timeAgo } from '../utils/dates';
import {
  JOB_STATUSES,
  STATUS_LABELS,
  type JobApplication,
  type JobStatus,
} from '../types/job';

type SortField = 'title' | 'company' | 'status' | 'dateUpdated' | 'dateFound';
type SortDir = 'asc' | 'desc';

interface ListViewProps {
  onEditJob: (job: JobApplication) => void;
}

export function ListView({ onEditJob }: ListViewProps) {
  const { jobs, updateStatus, deleteJob } = useJobStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<JobStatus | 'all'>('all');
  const [sortField, setSortField] = useState<SortField>('dateUpdated');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const filtered = useMemo(() => {
    let result = jobs;

    if (statusFilter !== 'all') {
      result = result.filter((j) => j.status === statusFilter);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.company.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q) ||
          j.notes.toLowerCase().includes(q) ||
          j.tags.some((t) => t.toLowerCase().includes(q)),
      );
    }

    result = [...result].sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'title':
          cmp = a.title.localeCompare(b.title);
          break;
        case 'company':
          cmp = a.company.localeCompare(b.company);
          break;
        case 'status':
          cmp = JOB_STATUSES.indexOf(a.status) - JOB_STATUSES.indexOf(b.status);
          break;
        case 'dateUpdated':
          cmp = new Date(a.dateUpdated).getTime() - new Date(b.dateUpdated).getTime();
          break;
        case 'dateFound':
          cmp = new Date(a.dateFound).getTime() - new Date(b.dateFound).getTime();
          break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [jobs, search, statusFilter, sortField, sortDir]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const sortIcon = (field: SortField) => {
    if (sortField !== field) return '';
    return sortDir === 'asc' ? ' \u2191' : ' \u2193';
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this job?')) deleteJob(id);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Search + filter bar */}
      <div className="flex items-center gap-2 border-b border-gray-100 px-3 py-2 dark:border-gray-700">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search jobs..."
          className="min-w-0 flex-1 rounded border border-gray-200 px-2 py-1 text-xs focus:border-blue-400 focus:outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as JobStatus | 'all')}
          className="rounded border border-gray-200 px-1.5 py-1 text-[10px] text-gray-600 focus:border-blue-400 focus:outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
        >
          <option value="all">All</option>
          {JOB_STATUSES.map((s) => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left">
          <thead className="sticky top-0 bg-gray-50 dark:bg-gray-800">
            <tr className="text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500">
              <th className="cursor-pointer px-3 py-1.5 font-medium hover:text-gray-600 dark:hover:text-gray-300"
                onClick={() => toggleSort('title')}>
                Job{sortIcon('title')}
              </th>
              <th className="cursor-pointer px-2 py-1.5 font-medium hover:text-gray-600 dark:hover:text-gray-300"
                onClick={() => toggleSort('status')}>
                Status{sortIcon('status')}
              </th>
              <th className="cursor-pointer px-2 py-1.5 font-medium hover:text-gray-600 dark:hover:text-gray-300"
                onClick={() => toggleSort('dateUpdated')}>
                Updated{sortIcon('dateUpdated')}
              </th>
              <th className="w-8 px-1 py-1.5"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((job) => (
              <tr key={job.id}
                className="group cursor-pointer border-t border-gray-50 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/50"
                onClick={() => onEditJob(job)}>
                <td className="px-3 py-2">
                  <p className="truncate text-xs font-medium text-gray-900 dark:text-gray-100" style={{ maxWidth: '160px' }}>
                    {job.title}
                  </p>
                  <p className="truncate text-[10px] text-gray-500 dark:text-gray-400" style={{ maxWidth: '160px' }}>
                    {job.company}{job.location ? ` · ${job.location}` : ''}
                  </p>
                </td>
                <td className="px-2 py-2">
                  <select value={job.status}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => updateStatus(job.id, e.target.value as JobStatus)}
                    className="rounded border-none bg-transparent p-0 text-[10px] text-gray-600 focus:outline-none dark:text-gray-400">
                    {JOB_STATUSES.map((s) => (
                      <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                    ))}
                  </select>
                </td>
                <td className="px-2 py-2 text-[10px] text-gray-400 dark:text-gray-500">
                  {timeAgo(job.dateUpdated)}
                </td>
                <td className="px-1 py-2">
                  <button onClick={(e) => { e.stopPropagation(); handleDelete(job.id); }}
                    className="rounded p-0.5 text-gray-300 opacity-0 hover:text-red-500 group-hover:opacity-100 dark:text-gray-600"
                    title="Delete">
                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="py-8 text-center text-xs text-gray-400 dark:text-gray-500">
            {jobs.length === 0 ? 'No jobs tracked yet.' : 'No jobs match your search.'}
          </div>
        )}
      </div>

      <div className="border-t border-gray-100 px-3 py-1 text-[10px] text-gray-400 dark:border-gray-700 dark:text-gray-500">
        {filtered.length} of {jobs.length} jobs
      </div>
    </div>
  );
}
