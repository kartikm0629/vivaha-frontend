"use client";
import { DashboardCard } from "@/components/overview/DashboardCard";
import { MagicCard } from "@/components/ui/magic-card";
import { Users } from "lucide-react";

interface Props {
  total: number;
  confirmed: number;
  pending: number;
  declined: number;
}

export function GuestsSummaryCard({ total, confirmed, pending, declined }: Props) {
  const percent = total > 0 ? Math.round((confirmed / total) * 100) : 0;

  return (
    <MagicCard
      className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)]"
      gradientColor="var(--info)"
      gradientOpacity={0.06}
    >
      <DashboardCard title="Guests">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-3xl" style={{ fontFamily: "var(--font-heading)", fontWeight: 600, color: "var(--text-primary)" }}>{total}</p>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>Total guests</p>
          </div>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "var(--accent-muted)" }}>
            <Users size={20} style={{ color: "var(--accent-primary)" }} />
          </div>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--bg-hover)" }}>
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${percent}%`, background: "var(--accent-primary)" }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs" style={{ color: "var(--text-muted)" }}>
          <span>{confirmed} confirmed</span>
          <span>{pending} pending</span>
          <span>{declined} declined</span>
        </div>
      </DashboardCard>
    </MagicCard>
  );
}
