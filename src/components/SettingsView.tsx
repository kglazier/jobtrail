import { useRef, useState } from 'react';
import { useJobStore } from '../utils/store';
import {
  exportToJson,
  exportToCsv,
  parseJsonImport,
  readFileAsText,
} from '../utils/export-import';

const selectClass =
  'rounded border border-gray-200 px-2 py-1 text-xs focus:border-blue-400 focus:outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300';

export function SettingsView() {
  const { jobs, settings, updateSettings, importJobs, deleteJob } =
    useJobStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await readFileAsText(file);
      const imported = parseJsonImport(text);
      await importJobs(imported);
      setImportStatus(`Imported ${imported.length} jobs (duplicates skipped).`);
    } catch (err: any) {
      setImportStatus(`Error: ${err.message}`);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClearAll = async () => {
    if (!confirm(`Delete all ${jobs.length} jobs? This cannot be undone.`)) return;
    for (const job of jobs) {
      await deleteJob(job.id);
    }
  };

  return (
    <div className="h-full overflow-y-auto p-3 space-y-5">
      <Section title="Appearance">
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-600 dark:text-gray-400">Theme</label>
          <select value={settings.theme}
            onChange={(e) => updateSettings({ theme: e.target.value as any })}
            className={selectClass}>
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
      </Section>

      <Section title="Defaults">
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-600 dark:text-gray-400">Stale after</label>
          <input type="number" min={7} max={90} value={settings.staleDaysThreshold}
            onChange={(e) => updateSettings({ staleDaysThreshold: parseInt(e.target.value) || 30 })}
            className="w-14 rounded border border-gray-200 px-2 py-1 text-xs focus:border-blue-400 focus:outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300" />
          <span className="text-xs text-gray-400 dark:text-gray-500">days</span>
        </div>
      </Section>

      <Section title="Export Data">
        <div className="flex gap-2">
          <button onClick={() => exportToJson(jobs)} disabled={jobs.length === 0}
            className="rounded bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600">
            Export JSON
          </button>
          <button onClick={() => exportToCsv(jobs)} disabled={jobs.length === 0}
            className="rounded bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600">
            Export CSV
          </button>
        </div>
      </Section>

      <Section title="Import Data">
        <div className="space-y-2">
          <p className="text-[10px] text-gray-400 dark:text-gray-500">
            Import a previously exported JSON file. Duplicate jobs (same URL) will be skipped.
          </p>
          <input ref={fileInputRef} type="file" accept=".json" onChange={handleImport}
            className="block w-full text-xs text-gray-500 file:mr-2 file:rounded file:border-0 file:bg-blue-50 file:px-3 file:py-1 file:text-xs file:font-medium file:text-blue-700 hover:file:bg-blue-100 dark:text-gray-400 dark:file:bg-blue-900/40 dark:file:text-blue-300" />
          {importStatus && (
            <p className={`text-[10px] ${importStatus.startsWith('Error') ? 'text-red-500' : 'text-green-600 dark:text-green-400'}`}>
              {importStatus}
            </p>
          )}
        </div>
      </Section>

      <Section title="Danger Zone">
        <button onClick={handleClearAll} disabled={jobs.length === 0}
          className="rounded bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100 disabled:opacity-40 disabled:cursor-not-allowed dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50">
          Delete All Jobs ({jobs.length})
        </button>
      </Section>

      <div className="border-t border-gray-100 pt-3 dark:border-gray-700">
        <p className="text-[10px] text-gray-400 dark:text-gray-500">
          JobTrail v1.0.0 — All data stored locally. Nothing leaves your browser.
        </p>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-2 text-[10px] font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
        {title}
      </h3>
      {children}
    </div>
  );
}
