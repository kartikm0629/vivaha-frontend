"use client";
import { useState } from 'react'
import { Edit2, Trash2 } from 'lucide-react'
import { Table } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatCurrency } from '@/lib/utils';
import type { Shagun } from "@/types/shagun.types";

interface Props {
  items: Shagun[];
  isLoading?: boolean;
  onEdit: (item: Shagun) => void;
  onDelete: (id: string) => Promise<void>;
}

export function ShagunTable({ items, isLoading, onEdit, onDelete }: Props) {
  const [deleteTarget, setDeleteTarget] = useState<Shagun | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const totalCash = items.reduce((s, i) => s + (i.amount || 0), 0)

  const handleDelete = async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    try { await onDelete(deleteTarget.id) }
    finally { setIsDeleting(false); setDeleteTarget(null) }
  }

  const columns = [
    {
      key: "giverName", header: "From",
      cell: (s: Shagun) => <span className="font-medium" style={{ color: "var(--text-primary)" }}>{s.giverName}</span>,
    },
    { key: "amount", header: "Amount", cell: (s: Shagun) => s.amount ? formatCurrency(s.amount) : "—" },
    {
      key: "giftType", header: "Type",
      className: "hidden sm:table-cell", headerClassName: "hidden sm:table-cell",
      cell: (s: Shagun) => <span className="capitalize">{s.giftType}</span>,
    },
    {
      key: "eventName", header: "Event",
      className: "hidden sm:table-cell", headerClassName: "hidden sm:table-cell",
      cell: (s: Shagun) => s.eventName || "—",
    },
    {
      key: "returnGift", header: "Return Gift",
      className: "hidden lg:table-cell", headerClassName: "hidden lg:table-cell",
      cell: (s: Shagun) => s.returnGift || "—",
    },
    {
      key: "actions", header: "",
      className: "w-20",
      cell: (s: Shagun) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => onEdit(s)} aria-label="Edit entry">
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(s)}
            style={{ color: 'var(--danger)' }}
            onMouseEnter={e => (e.currentTarget.style.background = 'color-mix(in srgb, var(--danger) 10%, transparent)')} onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            aria-label="Delete entry">
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="space-y-0">
        <Table data={items} columns={columns} keyExtractor={s => String(s.id)} isLoading={isLoading} emptyMessage="No shagun recorded yet" />
        {items.length > 0 && (
          <div className="sticky bottom-0 flex items-center gap-4 px-4 py-3 rounded-b-2xl border-t"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', boxShadow: '0 -2px 12px rgba(0,0,0,0.06)' }}>
            <div>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total gifts</p>
              <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)' }}>{items.length}</p>
            </div>
            <div style={{ width: 1, height: 28, background: 'var(--border)' }} />
            <div>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total cash</p>
              <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: 600, color: 'var(--accent-primary)' }}>{formatCurrency(totalCash)}</p>
            </div>
          </div>
        )}
      </div>
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete shagun entry?"
        description={`${deleteTarget?.giverName}'s entry will be permanently deleted.`}
        confirmLabel="Delete"
        isDangerous
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
