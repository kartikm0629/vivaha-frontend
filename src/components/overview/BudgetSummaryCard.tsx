"use client";
import { DashboardCard } from "@/components/overview/DashboardCard";
import { MagicCard } from "@/components/ui/magic-card";
import { IndianRupee } from "lucide-react";
import { formatCompactCurrency } from "@/lib/utils";

interface Props {
  totalBudget: number;
  totalSpent: number;
  totalPaid: number;
}

export function BudgetSummaryCard({ totalBudget, totalSpent, totalPaid }: Props) {
  const spentPercent = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
  const paidPercent  = totalBudget > 0 ? (totalPaid / totalBudget) * 100 : 0;
  const paidOfSpentRatio = spentPercent > 0 ? (paidPercent / spentPercent) * 100 : 0;

  return (
    <MagicCard
      className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)]"
      gradientColor="var(--accent-primary)"
      gradientOpacity={0.07}
    >
      <DashboardCard title="Budget">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-3xl" style={{ fontFamily: "var(--font-heading)", fontWeight: 600, color: "var(--text-primary)" }}>
              {formatCompactCurrency(totalBudget)}
            </p>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>Total budget</p>
          </div>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "var(--accent-muted)" }}>
            <IndianRupee size={20} style={{ color: "var(--accent-primary)" }} />
          </div>
        </div>
        <div className="h-2 rounded-full overflow-hidden mb-1" style={{ background: "var(--bg-hover)" }}>
          <div className="h-full rounded-full relative" style={{ width: `${Math.min(spentPercent, 100)}%`, background: "var(--accent-muted)" }}>
            <div className="absolute inset-0 rounded-full" style={{ width: `${Math.min(paidOfSpentRatio, 100)}%`, background: "var(--accent-primary)" }} />
          </div>
        </div>
        <div className="flex justify-between text-xs" style={{ color: "var(--text-muted)" }}>
          <span>{formatCompactCurrency(totalPaid)} paid</span>
          <span>{formatCompactCurrency(Math.max(totalSpent - totalPaid, 0))} pending</span>
        </div>
      </DashboardCard>
    </MagicCard>
  );
}
