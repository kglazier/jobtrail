import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { KanbanColumn } from './KanbanColumn';
import { useJobStore } from '../utils/store';
import type { JobApplication, JobStatus } from '../types/job';

interface KanbanBoardProps {
  onEditJob: (job: JobApplication) => void;
}

export function KanbanBoard({ onEditJob }: KanbanBoardProps) {
  const { jobs, settings, updateStatus, deleteJob } = useJobStore();
  const [activeJob, setActiveJob] = useState<JobApplication | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  const jobsByStatus = settings.kanbanColumns.reduce(
    (acc, status) => {
      acc[status] = jobs.filter((j) => j.status === status);
      return acc;
    },
    {} as Record<JobStatus, JobApplication[]>,
  );

  const handleDragStart = (event: DragStartEvent) => {
    const job = jobs.find((j) => j.id === event.active.id);
    setActiveJob(job ?? null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveJob(null);
    const { active, over } = event;
    if (!over) return;

    const jobId = String(active.id);
    const job = jobs.find((j) => j.id === jobId);
    if (!job) return;

    const targetStatus = String(over.id) as JobStatus;

    // over.id should be a column status since columns are the only droppables
    if (settings.kanbanColumns.includes(targetStatus) && job.status !== targetStatus) {
      updateStatus(jobId, targetStatus);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this job?')) {
      deleteJob(id);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-2 overflow-x-auto p-2" style={{ minHeight: 'calc(100vh - 44px)' }}>
        {settings.kanbanColumns.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            jobs={jobsByStatus[status] || []}
            onDeleteJob={handleDelete}
            onEditJob={onEditJob}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={null}>
        {activeJob ? (
          <div className="w-36 rounded-md border border-blue-400 bg-white p-2 shadow-lg dark:bg-gray-800">
            <p className="truncate text-xs font-medium text-gray-900 dark:text-gray-100">
              {activeJob.title}
            </p>
            <p className="truncate text-[10px] text-gray-500 dark:text-gray-400">
              {activeJob.company}
            </p>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
