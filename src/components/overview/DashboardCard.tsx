"use client";

import { cn } from "@/lib/utils";

interface DashboardCardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  isDragging?: boolean;
}

export function DashboardCard({ title, children, className, isDragging }: DashboardCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl p-5 transition-all",
        isDragging && "opacity-60 scale-95",
        className
      )}
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
        boxShadow: isDragging ? "var(--shadow-lg)" : "var(--shadow-sm)",
      }}
    >
      <h3 className="text-xs font-semibold uppercase tracking-wider mb-4"
          style={{ color: "var(--text-muted)" }}>
        {title}
      </h3>
      {children}
    </div>
  );
}
