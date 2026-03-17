"use client";
import { useState } from 'react'
import { Edit2, Trash2 } from 'lucide-react'
import { Table } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatDate } from '@/lib/utils';
import type { Accommodation } from "@/types/accommodation.types";

interface Props {
  items: Accommodation[];
  isLoading?: boolean;
  onEdit: (item: Accommodation) => void;
  onDelete: (id: string) => Promise<void>;
}

export function AccommodationTable({ items, isLoading, onEdit, onDelete }: Props) {
  const [deleteTarget, setDeleteTarget] = useState<Accommodation | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    try { await onDelete(deleteTarget.id) }
    finally { setIsDeleting(false); setDeleteTarget(null) }
  }

  const columns = [
    {
      key: "guestName",
      header: "Guest",
      cell: (a: Accommodation) => <span className="font-medium" style={{ color: "var(--text-primary)" }}>{a.guestName || "—"}</span>,
    },
    { key: "hotelName", header: "Hotel", cell: (a: Accommodation) => a.hotelName },
    {
      key: "roomNumber", header: "Room",
      className: "hidden sm:table-cell", headerClassName: "hidden sm:table-cell",
      cell: (a: Accommodation) => a.roomNumber || "—",
    },
    {
      key: "checkIn", header: "Check In",
      className: "hidden md:table-cell", headerClassName: "hidden md:table-cell",
      cell: (a: Accommodation) => formatDate(a.checkIn),
    },
    {
      key: "checkOut", header: "Check Out",
      className: "hidden md:table-cell", headerClassName: "hidden md:table-cell",
      cell: (a: Accommodation) => formatDate(a.checkOut),
    },
    {
      key: "nights", header: "Nights",
      className: "hidden sm:table-cell", headerClassName: "hidden sm:table-cell",
      cell: (a: Accommodation) => {
        const nights = Math.round((new Date(a.checkOut).getTime() - new Date(a.checkIn).getTime()) / 86400000)
        return <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 600, color: 'var(--accent-primary)' }}>{nights > 0 ? `${nights}n` : '—'}</span>
      },
    },
    {
      key: "actions", header: "",
      className: "w-20",
      cell: (a: Accommodation) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => onEdit(a)} aria-label="Edit assignment">
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(a)}
            style={{ color: 'var(--danger)' }}
            onMouseEnter={e => (e.currentTarget.style.background = 'color-mix(in srgb, var(--danger) 10%, transparent)')} onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            aria-label="Remove assignment">
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <Table data={items} columns={columns} keyExtractor={a => String(a.id)} isLoading={isLoading} emptyMessage="No accommodation assigned" />
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Remove assignment?"
        description={`${deleteTarget?.guestName}'s room assignment will be permanently removed.`}
        confirmLabel="Remove"
        isDangerous
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
