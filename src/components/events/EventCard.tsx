"use client";

import { formatDate } from '@/lib/utils';
import { EVENT_TYPE_LABELS } from '@/lib/constants';
import { MapPin, Clock, Calendar } from "lucide-react";
import type { WeddingEvent } from "@/types/event.types";
import { cn } from "@/lib/utils";

interface EventCardProps {
  event: WeddingEvent;
  onClick?: () => void;
}

const eventTypeClass: Record<string, string> = {
  mehendi:   "event-mehendi",
  haldi:     "event-haldi",
  sangeet:   "event-sangeet",
  ceremony:  "event-ceremony",
  reception: "event-reception",
  custom:    "event-custom",
};

export function EventCard({ event, onClick }: EventCardProps) {
  const typeClass = eventTypeClass[event.type] ?? "event-custom";

  return (
    <div
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === "Enter" && onClick() : undefined}
      className={cn(
        "rounded-2xl p-5 transition-all",
        typeClass,
        onClick && "cursor-pointer hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2",
      )}
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
        borderLeftWidth: "4px",
        borderLeftColor: "var(--event-color)",
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-heading text-lg" style={{ color: "var(--text-primary)" }}>
            {event.name}
          </h3>
          <span
            className="text-xs font-medium px-2 py-0.5 rounded-full inline-block mt-1"
            style={{ background: "var(--event-bg)", color: "var(--event-color)" }}
          >
            {EVENT_TYPE_LABELS[event.type] ?? event.type}
          </span>
        </div>
      </div>

      <div className="space-y-1.5 mt-3">
        <div className="flex items-center gap-2 text-sm" style={{ color: "var(--text-muted)" }}>
          <Calendar size={13} />
          <span>{formatDate(event.date)}</span>
        </div>
        {event.time && (
          <div className="flex items-center gap-2 text-sm" style={{ color: "var(--text-muted)" }}>
            <Clock size={13} />
            <span>{event.time}</span>
          </div>
        )}
        {event.venue && (
          <div className="flex items-center gap-2 text-sm" style={{ color: "var(--text-muted)" }}>
            <MapPin size={13} />
            <span className="truncate">{event.venue}</span>
          </div>
        )}
      </div>
    </div>
  );
}
