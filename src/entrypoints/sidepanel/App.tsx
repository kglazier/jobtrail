import { useEffect, useState } from 'react';
import { useJobStore } from '../../utils/store';
import { useTheme } from '../../hooks/useTheme';
import { KanbanBoard } from '../../components/KanbanBoard';
import { ListView } from '../../components/ListView';
import { AnalyticsView } from '../../components/AnalyticsView';
import { SettingsView } from '../../components/SettingsView';
import { JobForm } from '../../components/JobForm';
import { JobEditModal } from '../../components/JobEditModal';
import { DetectedJobBanner } from '../../components/DetectedJobBanner';
import type { JobApplication } from '../../types/job';

type Tab = 'kanban' | 'list' | 'stats' | 'settings' | 'add';

export default function App() {
  const { isLoaded, init, jobs } = useJobStore();
  const [activeTab, setActiveTab] = useState<Tab>('kanban');
  const [editingJob, setEditingJob] = useState<JobApplication | null>(null);

  useTheme();

  useEffect(() => {
    init();
  }, [init]);

  if (!isLoaded) {
    return (
      <div className="flex h-screen items-center justify-center bg-white text-sm text-gray-400 dark:bg-gray-900 dark:text-gray-500">
        Loading...
      </div>
    );
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: 'kanban', label: 'Board' },
    { id: 'list', label: 'List' },
    { id: 'stats', label: 'Stats' },
    { id: 'settings', label: 'Settings' },
  ];

  return (
    <div className="flex h-screen flex-col bg-white dark:bg-gray-900">
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-gray-200 px-3 py-1.5 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <h1 className="text-sm font-bold text-gray-900 dark:text-gray-100">JobTrail</h1>
          <nav className="flex gap-0.5">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
                  activeTab === tab.id
                    ? 'bg-gray-100 text-gray-900 dark:bg-gray-700 dark:text-gray-100'
                    : 'text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-gray-400 dark:text-gray-500">
            {jobs.length}
          </span>
          <button
            onClick={() =>
              setActiveTab(activeTab === 'add' ? 'kanban' : 'add')
            }
            className="rounded bg-blue-600 px-2 py-0.5 text-[11px] font-medium text-white hover:bg-blue-700"
          >
            {activeTab === 'add' ? 'Cancel' : '+'}
          </button>
        </div>
      </div>

      {/* Detected job banner */}
      <DetectedJobBanner />

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'add' ? (
          <div className="mx-auto max-w-md p-4">
            <h2 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
              Add Job Manually
            </h2>
            <JobForm onDone={() => setActiveTab('kanban')} />
          </div>
        ) : activeTab === 'list' ? (
          <ListView onEditJob={setEditingJob} />
        ) : activeTab === 'stats' ? (
          <AnalyticsView />
        ) : activeTab === 'settings' ? (
          <SettingsView />
        ) : (
          <KanbanBoard onEditJob={setEditingJob} />
        )}
      </div>

      {/* Edit modal */}
      {editingJob && (
        <JobEditModal
          job={editingJob}
          onClose={() => setEditingJob(null)}
        />
      )}
    </div>
  );
}
