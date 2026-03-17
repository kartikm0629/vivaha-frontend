import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
}

const sizes = { sm: 16, md: 24, lg: 40 };

export function LoadingSpinner({ size = "md", className, label }: LoadingSpinnerProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3", className)}>
      <Loader2
        size={sizes[size]}
        className="animate-spin"
        style={{ color: "var(--accent-primary)" }}
      />
      {label && (
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>{label}</p>
      )}
    </div>
  );
}
