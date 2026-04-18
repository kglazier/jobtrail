import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { JobCard } from './JobCard';
import { STATUS_LABELS, STATUS_COLORS, type JobStatus, type JobApplication } from '../types/job';

interface KanbanColumnProps {
  status: JobStatus;
  jobs: JobApplication[];
  onDeleteJob: (id: string) => void;
  onEditJob: (job: JobApplication) => void;
}

export function KanbanColumn({
  status,
  jobs,
  onDeleteJob,
  onEditJob,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div
      className={`flex w-40 shrink-0 flex-col rounded-md bg-gray-50 dark:bg-gray-800/50 ${
        isOver ? 'ring-2 ring-blue-400' : ''
      }`}
    >
      <div className="flex items-center justify-between px-2 py-1.5">
        <div className="flex items-center gap-1.5">
          <span
            className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${STATUS_COLORS[status]}`}
          >
            {STATUS_LABELS[status]}
          </span>
          <span className="text-[10px] text-gray-400 dark:text-gray-500">{jobs.length}</span>
        </div>
      </div>

      <div ref={setNodeRef} className="flex-1 space-y-1.5 overflow-y-auto px-1.5 pb-1.5" style={{ minHeight: '48px' }}>
        <SortableContext
          items={jobs.map((j) => j.id)}
          strategy={verticalListSortingStrategy}
        >
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onDelete={onDeleteJob}
              onEdit={onEditJob}
            />
          ))}
        </SortableContext>
        {jobs.length === 0 && (
          <div className="flex h-10 items-center justify-center rounded border-2 border-dashed border-gray-200 text-[10px] text-gray-400 dark:border-gray-700 dark:text-gray-600">
            Drop here
          </div>
        )}
      </div>
    </div>
  );
}
