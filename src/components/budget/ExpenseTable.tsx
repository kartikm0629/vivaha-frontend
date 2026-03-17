"use client";
import { useState } from 'react'
import { Edit2, Trash2 } from 'lucide-react'
import { Table } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatCurrency, formatDate } from '@/lib/utils';
import { EXPENSE_STATUS_LABELS } from "@/lib/constants";
import type { Expense, ExpenseStatus } from "@/types/budget.types";

/* Token-var badge — rgba fallbacks for Android WebView / Chrome <111 */
const STATUS_STYLES: Record<ExpenseStatus, { bg: string; color: string }> = {
  paid:          { bg: 'rgba(45,122,79,0.12)',   color: 'var(--success)'  },
  advance_paid:  { bg: 'rgba(180,83,9,0.10)',    color: 'var(--warning)'  },
  pending:       { bg: 'var(--bg-muted)',         color: 'var(--text-muted)' },
  overdue:       { bg: 'rgba(192,57,43,0.12)',   color: 'var(--danger)'   },
}

function StatusBadge({ status }: { status: ExpenseStatus }) {
  const s = STATUS_STYLES[status] ?? STATUS_STYLES.pending
  return (
    <span
      className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
      style={{ background: s.bg, color: s.color, fontFamily: 'var(--font-sans)' }}
    >
      {EXPENSE_STATUS_LABELS[status]}
    </span>
  )
}

interface Props {
  expenses: Expense[];
  isLoading?: boolean;
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => Promise<void>;
}

export function ExpenseTable({ expenses, isLoading, onEdit, onDelete }: Props) {
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    try { await onDelete(deleteTarget.id) }
    finally { setIsDeleting(false); setDeleteTarget(null) }
  }

  const columns = [
    {
      key: "vendorName",
      header: "Vendor",
      cell: (e: Expense) => (
        <span className="font-medium" style={{ color: "var(--text-primary)" }}>{e.vendorName}</span>
      ),
    },
    { key: "amount",    header: "Amount", cell: (e: Expense) => formatCurrency(e.amount) },
    {
      key: "amountPaid", header: "Paid",
      className: "hidden sm:table-cell", headerClassName: "hidden sm:table-cell",
      cell: (e: Expense) => formatCurrency(e.amountPaid),
    },
    {
      key: "dueDate", header: "Due",
      className: "hidden sm:table-cell", headerClassName: "hidden sm:table-cell",
      cell: (e: Expense) => e.dueDate ? formatDate(e.dueDate) : "—",
    },
    {
      key: "status", header: "Status",
      cell: (e: Expense) => <StatusBadge status={e.status} />,
    },
    {
      key: "actions", header: "",
      className: "w-20",
      cell: (e: Expense) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => onEdit(e)} aria-label={`Edit ${e.vendorName}`}>
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost" size="icon"
            onClick={() => setDeleteTarget(e)}
            aria-label={`Delete ${e.vendorName}`}
            style={{ color: 'var(--danger)' }}
            onMouseEnter={e => (e.currentTarget.style.background = 'color-mix(in srgb, var(--danger) 10%, transparent)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <Table
        data={expenses} columns={columns}
        keyExtractor={e => String(e.id)} isLoading={isLoading}
        emptyMessage="No expenses yet"
      />
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete expense?"
        description={`${deleteTarget?.vendorName} (${deleteTarget ? formatCurrency(deleteTarget.amount) : ''}) will be permanently deleted.`}
        confirmLabel="Delete"
        isDangerous isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
