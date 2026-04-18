import { useState } from 'react';
import { useJobStore } from '../utils/store';

interface JobFormProps {
  onDone: () => void;
}

const inputClass =
  'w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500';

export function JobForm({ onDone }: JobFormProps) {
  const addManualJob = useJobStore((s) => s.addManualJob);
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [url, setUrl] = useState('');
  const [salary, setSalary] = useState('');

  const canSubmit = title.trim() && company.trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    await addManualJob({
      title: title.trim(),
      company: company.trim(),
      location: location.trim(),
      url: url.trim(),
      salary: salary.trim() || undefined,
    });
    onDone();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
          Job Title *
        </label>
        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)}
          placeholder="Senior Frontend Engineer" className={inputClass} autoFocus />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
          Company *
        </label>
        <input type="text" value={company} onChange={(e) => setCompany(e.target.value)}
          placeholder="Acme Corp" className={inputClass} />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
          Location
        </label>
        <input type="text" value={location} onChange={(e) => setLocation(e.target.value)}
          placeholder="Remote / New York, NY" className={inputClass} />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
          URL
        </label>
        <input type="url" value={url} onChange={(e) => setUrl(e.target.value)}
          placeholder="https://..." className={inputClass} />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
          Salary
        </label>
        <input type="text" value={salary} onChange={(e) => setSalary(e.target.value)}
          placeholder="$120k-$150k" className={inputClass} />
      </div>
      <div className="flex gap-2 pt-1">
        <button type="submit" disabled={!canSubmit}
          className="flex-1 rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed dark:disabled:bg-gray-700">
          Save Job
        </button>
        <button type="button" onClick={onDone}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-800">
          Cancel
        </button>
      </div>
    </form>
  );
}
