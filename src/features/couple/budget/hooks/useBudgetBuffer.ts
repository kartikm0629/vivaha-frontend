 'use client'
 import { useEffect, useMemo, useState } from 'react'
 import type { BudgetSummary } from '@/types/budget.types'
 import { budgetService } from '@/services/budget.service'
 import toast from 'react-hot-toast'
 
 const DEFAULT_BUFFER_PCT = 10
 
 function clamp(n: number, min: number, max: number) {
   return Math.max(min, Math.min(max, n))
 }
 
 export function useBudgetBuffer(weddingId: string, summary: BudgetSummary | null) {
   const [pct, setPct] = useState<number>(DEFAULT_BUFFER_PCT)
  const totalBudget = summary?.totalBudget ?? 0
  const bufferAmount = summary?.bufferAmount ?? 0
 
   const computedAmount = useMemo(() => {
    return totalBudget > 0 ? Math.round((totalBudget * pct) / 100) : 0
  }, [pct, totalBudget])
 
   // Initialize from backend bufferAmount (interpreting it as % of total budget)
   useEffect(() => {
    if (totalBudget <= 0) return
    const inferred = bufferAmount > 0
      ? (bufferAmount / totalBudget) * 100
       : DEFAULT_BUFFER_PCT
     setPct(clamp(Math.round(inferred), 0, 50))
  }, [bufferAmount, totalBudget])
 
   // Apply default buffer once per wedding (if backend buffer is 0)
   useEffect(() => {
    if (totalBudget <= 0) return
    if (bufferAmount > 0) return
     const key = `vivaha:budget:buffer:init:${weddingId}`
     if (typeof window === 'undefined') return
     if (localStorage.getItem(key) === '1') return
    const amount = Math.round(totalBudget * (DEFAULT_BUFFER_PCT / 100))
     if (amount <= 0) return
     budgetService.updateBuffer(weddingId, amount)
       .then(() => localStorage.setItem(key, '1'))
       .catch(() => { /* ignore */ })
  }, [bufferAmount, totalBudget, weddingId])
 
   const save = async (nextPct: number) => {
     if (!summary || summary.totalBudget <= 0) {
       toast.error('Add a budget first')
       return
     }
     const next = clamp(nextPct, 0, 50)
     setPct(next)
     const amount = Math.round(summary.totalBudget * (next / 100))
     await toast.promise(budgetService.updateBuffer(weddingId, amount), {
       loading: 'Updating buffer…',
       success: 'Buffer updated',
       error: 'Could not update buffer',
     })
   }
 
   return { pct, setPct, computedAmount, save, DEFAULT_BUFFER_PCT }
 }
