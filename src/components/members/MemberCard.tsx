"use client"

import React, { useState, useEffect, useRef } from 'react'
import { MoreHorizontal, Trash2, X } from 'lucide-react'
import { RoleBadge } from "@/components/members/RoleBadge"
import { formatRelative } from "@/lib/utils"
import type { WeddingMember } from "@/types/member.types"

const AVATAR_PALETTE = ['#c8581a', '#1a7f6a', '#6b3fa0', '#b07d1a', '#4a7c59']
function getAvatarColor(name: string): string {
  const sum = name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  return AVATAR_PALETTE[sum % AVATAR_PALETTE.length]
}

interface Props {
  member: WeddingMember
  onRemove?: () => void
  canRemove?: boolean
  weddingName?: string
}

export const MemberCard = React.memo(function MemberCard({ member, onRemove, canRemove, weddingName }: Props) {
  const initials = member.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
  const [menuOpen, setMenuOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const menuLockedRef = useRef(false)
  const confirmLockedRef = useRef(false)

  // Escape closes sheets
  useEffect(() => {
    if (!menuOpen && !confirmOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (confirmOpen) setConfirmOpen(false)
      else setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen, confirmOpen])

  // Scroll lock (ref-counted) for bottom sheets
  useEffect(() => {
    const body = document.body
    const lock = () => {
      const current = Number(body.dataset.scrollLockCount ?? '0')
      body.dataset.scrollLockCount = String(current + 1)
      body.style.overflow = 'hidden'
    }
    const unlock = () => {
      const current = Number(body.dataset.scrollLockCount ?? '0')
      const next = Math.max(current - 1, 0)
      if (next === 0) {
        delete body.dataset.scrollLockCount
        body.style.overflow = ''
      } else {
        body.dataset.scrollLockCount = String(next)
      }
    }

    if (menuOpen && !menuLockedRef.current) { lock(); menuLockedRef.current = true }
    if (!menuOpen && menuLockedRef.current) { unlock(); menuLockedRef.current = false }
    return () => { if (menuLockedRef.current) { unlock(); menuLockedRef.current = false } }
  }, [menuOpen])

  useEffect(() => {
    const body = document.body
    const lock = () => {
      const current = Number(body.dataset.scrollLockCount ?? '0')
      body.dataset.scrollLockCount = String(current + 1)
      body.style.overflow = 'hidden'
    }
    const unlock = () => {
      const current = Number(body.dataset.scrollLockCount ?? '0')
      const next = Math.max(current - 1, 0)
      if (next === 0) {
        delete body.dataset.scrollLockCount
        body.style.overflow = ''
      } else {
        body.dataset.scrollLockCount = String(next)
      }
    }

    if (confirmOpen && !confirmLockedRef.current) { lock(); confirmLockedRef.current = true }
    if (!confirmOpen && confirmLockedRef.current) { unlock(); confirmLockedRef.current = false }
    return () => { if (confirmLockedRef.current) { unlock(); confirmLockedRef.current = false } }
  }, [confirmOpen])

  return (
    <>
      <div
        className="flex items-center gap-3 px-4 py-3 rounded-xl"
        style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
      >
        {/* Avatar with deterministic color */}
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 font-heading text-sm font-semibold"
          style={{ background: getAvatarColor(member.name), color: '#ffffff' }}
          aria-hidden="true"
        >
          {initials}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>
            {member.name}
          </p>
          <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
            {member.email}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <RoleBadge role={member.role} />
          {canRemove && (
            <button
              onClick={() => setMenuOpen(true)}
              className="flex items-center justify-center rounded-xl hover:bg-[var(--bg-hover)] transition-colors"
              style={{ minWidth: 44, minHeight: 44, color: 'var(--text-muted)' }}
              aria-label="Member options"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Overflow menu bottom sheet */}
      {menuOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Member options">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMenuOpen(false)} aria-hidden="true" />
          <div className="absolute bottom-0 left-0 right-0 rounded-t-2xl animate-slide-up overflow-hidden"
            style={{ background: 'var(--bg-card)', borderTop: '1px solid var(--border)' }}>
            <div className="modal-drag-handle mt-3 mb-2" aria-hidden="true" />
            <div className="flex items-center justify-between px-5 pb-3">
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                {member.name}
              </span>
              <button onClick={() => setMenuOpen(false)}
                className="flex items-center justify-center rounded-xl hover:bg-[var(--bg-hover)] transition-colors"
                style={{ minWidth: 44, minHeight: 44, color: 'var(--text-muted)' }}
                aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="px-4 pb-8">
              <button
                onClick={() => { setMenuOpen(false); setConfirmOpen(true) }}
                className="w-full flex items-center gap-3 rounded-xl px-4 py-3.5 transition-colors hover:bg-[var(--bg-hover)]"
                style={{ color: 'var(--danger)', fontFamily: 'var(--font-sans)', fontSize: '0.9rem', fontWeight: 500 }}
              >
                <Trash2 className="h-4 w-4" />
                Remove from wedding
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation sheet */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Confirm removal">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setConfirmOpen(false)} aria-hidden="true" />
          <div className="absolute bottom-0 left-0 right-0 rounded-t-2xl animate-slide-up overflow-hidden"
            style={{ background: 'var(--bg-card)', borderTop: '1px solid var(--border)' }}>
            <div className="modal-drag-handle mt-3 mb-2" aria-hidden="true" />
            <div className="px-5 pb-2 pt-3">
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
                Remove {member.name}?
              </h3>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                They will lose access to all wedding data{weddingName ? ` for ${weddingName}` : ''}.
              </p>
            </div>
            <div className="flex gap-3 px-5 pb-8 pt-4">
              <button
                onClick={() => setConfirmOpen(false)}
                className="flex-1 rounded-xl border py-3 text-sm font-medium transition-colors hover:bg-[var(--bg-hover)]"
                style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', fontFamily: 'var(--font-sans)' }}
              >
                Cancel
              </button>
              <button
                onClick={() => { setConfirmOpen(false); onRemove?.() }}
                className="flex-1 rounded-xl py-3 text-sm font-semibold transition-colors"
                style={{ background: 'var(--danger)', color: '#ffffff', fontFamily: 'var(--font-sans)' }}
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
})
