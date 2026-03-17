"use client";

import { useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDangerous?: boolean;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const FOCUSABLE = 'button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ConfirmDialog({
  isOpen, title, description,
  confirmLabel = "Confirm", cancelLabel = "Cancel",
  isDangerous = false, isLoading = false,
  onConfirm, onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "Escape") { onCancel(); return; }
    if (e.key !== "Tab") return;
    const el = dialogRef.current;
    if (!el) return;
    const focusable = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus(); }
    } else {
      if (document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }, [onCancel]);

  useEffect(() => {
    if (!isOpen) return;
    prevFocusRef.current = document.activeElement as HTMLElement;
    document.addEventListener("keydown", handleKeyDown);

    const body = document.body;
    const current = Number(body.dataset.scrollLockCount ?? "0");
    body.dataset.scrollLockCount = String(current + 1);
    body.style.overflow = "hidden";

    requestAnimationFrame(() => {
      dialogRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    });

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      prevFocusRef.current?.focus();

      const c = Number(body.dataset.scrollLockCount ?? "0");
      const next = Math.max(c - 1, 0);
      if (next === 0) {
        delete body.dataset.scrollLockCount;
        body.style.overflow = "";
      } else {
        body.dataset.scrollLockCount = String(next);
      }
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="presentation">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onCancel}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-desc"
        className="relative w-full max-w-md rounded-2xl p-6 shadow-2xl animate-scale-in"
        style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
      >
        {/* 44×44px close button */}
        <button
          onClick={onCancel}
          className="absolute right-3 top-3 min-h-[44px] min-w-[44px] rounded-xl hover:bg-[var(--bg-hover)] transition-colors flex items-center justify-center"
          style={{ color: "var(--text-muted)" }}
          aria-label="Cancel"
        >
          <X size={18} />
        </button>

        <h3
          id="confirm-title"
          className="font-heading text-xl mb-2 pr-10"
          style={{ color: "var(--text-primary)" }}
        >
          {title}
        </h3>
        <p
          id="confirm-desc"
          className="text-sm mb-6"
          style={{ color: "var(--text-muted)" }}
        >
          {description}
        </p>

        <div className="flex items-center justify-end gap-3">
          <Button variant="secondary" size="sm" onClick={onCancel} disabled={isLoading}>
            {cancelLabel}
          </Button>
          <Button
            variant={isDangerous ? "danger" : "primary"}
            size="sm"
            onClick={onConfirm}
            isLoading={isLoading}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
