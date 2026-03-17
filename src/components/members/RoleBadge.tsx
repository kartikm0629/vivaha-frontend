import { Badge } from "@/components/ui/card";
import { MEMBER_ROLE_LABELS } from "@/lib/constants";
import type { MemberRole } from "@/types/member.types";

const roleVariant: Record<MemberRole, "info" | "default" | "warning" | "muted"> = {
  couple:      "info",
  planner:     "default",
  family:      "warning",
  helper:      "muted",
  coordinator: "default",
};

// Coordinator gets custom green styling, rendered below
const coordinatorStyle = {
  background: 'rgba(26,127,78,0.10)',
  color: '#2d7a4f',
  border: '1px solid rgba(26,127,78,0.25)',
};

export function RoleBadge({ role }: { role: MemberRole }) {
  if (role === 'coordinator') {
    return (
      <span
        className="text-xs px-2 py-0.5 rounded-lg font-medium"
        style={{ ...coordinatorStyle, fontFamily: 'var(--font-sans)' }}
      >
        {MEMBER_ROLE_LABELS[role] ?? 'Coordinator'}
      </span>
    );
  }
  return (
    <Badge variant={roleVariant[role] ?? 'muted'}>
      {MEMBER_ROLE_LABELS[role]}
    </Badge>
  );
}
