import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { KanbanColumn } from './KanbanColumn';
import { JobCard } from './JobCard';
import { useJobStore } from '../utils/store';
import type { JobApplication, JobStatus } from '../types/job';

interface KanbanBoardProps {
  onEditJob: (job: JobApplication) => void;
}

export function KanbanBoard({ onEditJob }: KanbanBoardProps) {
  const { jobs, settings, updateStatus, deleteJob } = useJobStore();
  const [activeJob, setActiveJob] = useState<JobApplication | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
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

    const jobId = active.id as string;
    const job = jobs.find((j) => j.id === jobId);
    if (!job) return;

    // The "over" target is either a column (droppable ID = status) or another card
    let targetStatus: JobStatus;

    if (settings.kanbanColumns.includes(over.id as JobStatus)) {
      targetStatus = over.id as JobStatus;
    } else {
      // Dropped on another card — find which column that card belongs to
      const overJob = jobs.find((j) => j.id === over.id);
      if (!overJob) return;
      targetStatus = overJob.status;
    }

    if (job.status !== targetStatus) {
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
      collisionDetection={closestCorners}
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
      <DragOverlay>
        {activeJob ? (
          <JobCard job={activeJob} onDelete={() => {}} onEdit={() => {}} />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
