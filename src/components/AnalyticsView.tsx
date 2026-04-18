import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useJobStore } from '../utils/store';
import {
  JOB_STATUSES,
  STATUS_LABELS,
  type JobStatus,
  type JobSource,
} from '../types/job';

const STATUS_CHART_COLORS: Record<JobStatus, string> = {
  bookmarked: '#94a3b8',
  applied: '#3b82f6',
  screening: '#f59e0b',
  interviewing: '#8b5cf6',
  offer: '#22c55e',
  rejected: '#ef4444',
  withdrawn: '#9ca3af',
  ghosted: '#d1d5db',
};

const SOURCE_COLORS = [
  '#3b82f6',
  '#8b5cf6',
  '#f59e0b',
  '#22c55e',
  '#ef4444',
  '#ec4899',
  '#06b6d4',
  '#6366f1',
];

export function AnalyticsView() {
  const { jobs } = useJobStore();

  const stats = useMemo(() => {
    // Status distribution
    const statusDist = JOB_STATUSES.map((status) => ({
      name: STATUS_LABELS[status],
      value: jobs.filter((j) => j.status === status).length,
      color: STATUS_CHART_COLORS[status],
    })).filter((d) => d.value > 0);

    // Source breakdown
    const sourceCounts: Record<string, number> = {};
    for (const job of jobs) {
      const src = job.source || 'other';
      sourceCounts[src] = (sourceCounts[src] || 0) + 1;
    }
    const sourceDist = Object.entries(sourceCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    // Applications per week (last 8 weeks)
    const now = new Date();
    const weeks: { label: string; count: number }[] = [];
    for (let i = 7; i >= 0; i--) {
      const weekStart = new Date(now);
      weekStart.setDate(weekStart.getDate() - i * 7);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);
      const count = jobs.filter((j) => {
        const d = new Date(j.dateFound);
        return d >= weekStart && d < weekEnd;
      }).length;
      weeks.push({
        label: `W${8 - i}`,
        count,
      });
    }

    // Funnel
    const funnel = [
      { stage: 'Saved', count: jobs.length },
      {
        stage: 'Applied',
        count: jobs.filter((j) =>
          ['applied', 'screening', 'interviewing', 'offer'].includes(j.status),
        ).length,
      },
      {
        stage: 'Screening',
        count: jobs.filter((j) =>
          ['screening', 'interviewing', 'offer'].includes(j.status),
        ).length,
      },
      {
        stage: 'Interview',
        count: jobs.filter((j) =>
          ['interviewing', 'offer'].includes(j.status),
        ).length,
      },
      {
        stage: 'Offer',
        count: jobs.filter((j) => j.status === 'offer').length,
      },
    ];

    // Response rate
    const applied = jobs.filter((j) => j.status !== 'bookmarked').length;
    const responded = jobs.filter((j) =>
      ['screening', 'interviewing', 'offer', 'rejected'].includes(j.status),
    ).length;
    const responseRate = applied > 0 ? Math.round((responded / applied) * 100) : 0;

    // Rejection rate
    const rejected = jobs.filter((j) => j.status === 'rejected').length;
    const rejectionRate = applied > 0 ? Math.round((rejected / applied) * 100) : 0;

    return { statusDist, sourceDist, weeks, funnel, responseRate, rejectionRate, applied, responded };
  }, [jobs]);

  if (jobs.length === 0) {
    return (
      <div className="flex h-full items-center justify-center p-4 text-xs text-gray-400 dark:text-gray-500">
        Add some jobs to see analytics.
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-3 space-y-4">
      {/* Key metrics */}
      <div className="grid grid-cols-3 gap-2">
        <MetricCard label="Total" value={jobs.length} />
        <MetricCard label="Response" value={`${stats.responseRate}%`} />
        <MetricCard label="Rejected" value={`${stats.rejectionRate}%`} />
      </div>

      {/* Funnel */}
      <Section title="Pipeline Funnel">
        <div className="space-y-1">
          {stats.funnel.map((step, i) => {
            const pct = jobs.length > 0 ? (step.count / jobs.length) * 100 : 0;
            return (
              <div key={step.stage} className="flex items-center gap-2">
                <span className="w-16 text-right text-[10px] text-gray-500 dark:text-gray-400">
                  {step.stage}
                </span>
                <div className="flex-1 h-4 rounded bg-gray-100 overflow-hidden dark:bg-gray-700">
                  <div
                    className="h-full rounded bg-blue-500 transition-all"
                    style={{
                      width: `${pct}%`,
                      opacity: 1 - i * 0.15,
                    }}
                  />
                </div>
                <span className="w-6 text-[10px] text-gray-500 text-right dark:text-gray-400">
                  {step.count}
                </span>
              </div>
            );
          })}
        </div>
      </Section>

      {/* Weekly activity */}
      <Section title="Weekly Activity">
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={stats.weeks} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <XAxis dataKey="label" tick={{ fontSize: 9 }} />
            <YAxis tick={{ fontSize: 9 }} allowDecimals={false} />
            <Tooltip
              contentStyle={{ fontSize: 11, padding: '4px 8px' }}
              labelStyle={{ fontSize: 10 }}
            />
            <Bar dataKey="count" fill="#3b82f6" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Section>

      {/* Status distribution */}
      <Section title="By Status">
        <div className="flex items-center gap-3">
          <ResponsiveContainer width={100} height={100}>
            <PieChart>
              <Pie
                data={stats.statusDist}
                cx="50%"
                cy="50%"
                innerRadius={25}
                outerRadius={45}
                dataKey="value"
                strokeWidth={1}
              >
                {stats.statusDist.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="flex-1 space-y-1">
            {stats.statusDist.map((d) => (
              <div key={d.name} className="flex items-center gap-1.5 text-[10px]">
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: d.color }}
                />
                <span className="flex-1 text-gray-600 dark:text-gray-300">{d.name}</span>
                <span className="text-gray-400 dark:text-gray-500">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Source breakdown */}
      {stats.sourceDist.length > 0 && (
        <Section title="By Source">
          <div className="flex items-center gap-3">
            <ResponsiveContainer width={100} height={100}>
              <PieChart>
                <Pie
                  data={stats.sourceDist}
                  cx="50%"
                  cy="50%"
                  innerRadius={25}
                  outerRadius={45}
                  dataKey="value"
                  strokeWidth={1}
                >
                  {stats.sourceDist.map((_, i) => (
                    <Cell key={i} fill={SOURCE_COLORS[i % SOURCE_COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-1">
              {stats.sourceDist.map((d, i) => (
                <div key={d.name} className="flex items-center gap-1.5 text-[10px]">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: SOURCE_COLORS[i % SOURCE_COLORS.length] }}
                  />
                  <span className="flex-1 text-gray-600">{d.name}</span>
                  <span className="text-gray-400">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Section>
      )}
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-md bg-gray-50 px-2 py-2 text-center dark:bg-gray-800">
      <p className="text-base font-bold text-gray-900 dark:text-gray-100">{value}</p>
      <p className="text-[10px] text-gray-400 dark:text-gray-500">{label}</p>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="mb-1.5 text-[10px] font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
        {title}
      </h3>
      {children}
    </div>
  );
}
