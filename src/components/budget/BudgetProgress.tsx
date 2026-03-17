"use client";

import { formatCompactCurrency } from '@/lib/utils';
import type { BudgetSummary } from "@/types/budget.types";

interface Props {
  summary: BudgetSummary;
}

export function BudgetProgress({ summary }: Props) {
  const { totalBudget, totalSpent, totalPaid, bufferAmount, categories } = summary;
  const spentPercent = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  return (
    <div className="rounded-2xl p-5 space-y-5"
         style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
      {/* Total */}
      <div>
        <div className="flex justify-between text-sm mb-2" style={{ color: "var(--text-muted)" }}>
          <span>Budget used</span>
          <span>{formatCompactCurrency(totalSpent)} / {formatCompactCurrency(totalBudget)}</span>
        </div>
        <div className="h-3 rounded-full overflow-hidden" style={{ background: "var(--bg-hover)" }}>
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${Math.min(spentPercent, 100)}%`, background: "var(--accent-primary)" }}
          />
        </div>
        {bufferAmount > 0 && (
          <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
            + {formatCompactCurrency(bufferAmount)} buffer
          </p>
        )}
      </div>

      {/* Category breakdown */}
      <div className="space-y-3">
        {categories.map((cat) => {
          const pct = cat.allocatedAmount > 0 ? (cat.spent / cat.allocatedAmount) * 100 : 0;
          const isOver = pct > 100;
          return (
            <div key={cat.id}>
              <div className="flex justify-between text-sm mb-1">
                <span style={{ color: "var(--text-primary)" }}>{cat.name}</span>
                <span style={{ color: isOver ? "var(--danger)" : "var(--text-muted)" }}>
                  {formatCompactCurrency(cat.spent)} / {formatCompactCurrency(cat.allocatedAmount)}
                </span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--bg-hover)" }}>
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(pct, 100)}%`,
                    /* Ignore backend hex colors — use CSS vars that respect dark mode */
                    background: isOver ? "var(--danger)" : "var(--accent-primary)",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
