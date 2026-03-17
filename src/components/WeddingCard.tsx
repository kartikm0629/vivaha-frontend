"use client";

import { formatDate, daysUntil, formatCompactCurrency } from "@/lib/utils";
import { Calendar, Users, CheckSquare, DollarSign, MoreVertical } from "lucide-react";
import type { Wedding, WeddingStats } from "@/types/wedding.types";

interface WeddingCardProps {
  wedding: Wedding;
  stats?: WeddingStats;
  onClick?: () => void;
}

export function WeddingCard({ wedding, stats, onClick }: WeddingCardProps) {
  const days = daysUntil(wedding.date);

  return (
    <div
      onClick={onClick}
      className="rounded-2xl p-5 cursor-pointer transition-all hover:shadow-md group"
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-heading text-xl mb-0.5" style={{ color: "var(--text-primary)" }}>
            {wedding.name}
          </h3>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            {wedding.coupleNames} · {wedding.city}
          </p>
        </div>
        <button
          className="opacity-0 group-hover:opacity-100 p-1 rounded"
          style={{ color: "var(--text-muted)" }}
          onClick={(e) => e.stopPropagation()}
        >
          <MoreVertical size={16} />
        </button>
      </div>

      {/* Date + countdown */}
      <div className="flex items-center gap-2 mb-4 text-sm" style={{ color: "var(--text-secondary)" }}>
        <Calendar size={14} />
        <span>{formatDate(wedding.date)}</span>
        {days > 0 && (
          <span className="ml-auto px-2 py-0.5 rounded-full text-xs font-medium"
                style={{ background: "var(--accent-muted)", color: "var(--accent-primary)" }}>
            {days}d away
          </span>
        )}
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-3 gap-3 pt-4 border-t" style={{ borderColor: "var(--border)" }}>
          <div className="text-center">
            <p className="font-heading text-lg" style={{ color: "var(--text-primary)" }}>{stats.guestCount}</p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>Guests</p>
          </div>
          <div className="text-center">
            <p className="font-heading text-lg" style={{ color: "var(--text-primary)" }}>{stats.tasksPending}</p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>Tasks</p>
          </div>
          <div className="text-center">
            <p className="font-heading text-lg" style={{ color: "var(--text-primary)" }}>
              {formatCompactCurrency(stats.budgetTotal)}
            </p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>Budget</p>
          </div>
        </div>
      )}
    </div>
  );
}
