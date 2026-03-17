"use client";

import { DashboardCard } from "@/components/overview/DashboardCard";
import { CheckSquare } from "lucide-react";

interface Props {
  pending: number;
  inProgress: number;
  completed: number;
}

export function PendingTasksCard({ pending, inProgress, completed }: Props) {
  const total = pending + inProgress + completed;
  const percent = total > 0 ? (completed / total) * 100 : 0;

  return (
    <DashboardCard title="Checklist">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-3xl" style={{ fontFamily: "var(--font-heading)", fontWeight: 600, color: "var(--text-primary)" }}>{pending}</p>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Tasks pending</p>
        </div>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
             style={{ background: "var(--accent-muted)" }}>
          <CheckSquare size={20} style={{ color: "var(--accent-primary)" }} />
        </div>
      </div>
      <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--bg-hover)" }}>
        <div className="h-full rounded-full transition-all"
             style={{ width: `${percent}%`, background: "var(--success)" }} />
      </div>
      <p className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>
        {completed} of {total} completed
      </p>
    </DashboardCard>
  );
}
