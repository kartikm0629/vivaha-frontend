'use client'
import { useState, useEffect, useCallback } from 'react'
import { budgetService } from '@/services/budget.service'
import type { BudgetCategory, Expense, BudgetSummary, CreateExpensePayload } from '@/types/budget.types'

export function useBudget(weddingId: string) {
  const [categories, setCategories] = useState<BudgetCategory[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [summary, setSummary] = useState<BudgetSummary | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    if (!weddingId) return
    setIsLoading(true)
    try {
      const [cats, exps, sum] = await Promise.all([
        budgetService.getCategories(weddingId),
        budgetService.getExpenses(weddingId),
        budgetService.getSummary(weddingId),
      ])
      setCategories(cats)
      setExpenses(exps)
      setSummary(sum)
    } catch {
      setError('Failed to load budget')
    } finally {
      setIsLoading(false)
    }
  }, [weddingId])

  useEffect(() => { fetch() }, [fetch])

  const addExpense = async (payload: CreateExpensePayload) => {
    const expense = await budgetService.createExpense(weddingId, payload)
    setExpenses(prev => [...prev, expense])
    await fetch()
    return expense
  }

  const updateExpense = async (id: string, payload: Partial<CreateExpensePayload>) => {
    const updated = await budgetService.updateExpense(weddingId, id, payload)
    setExpenses(prev => prev.map(e => e.id === id ? updated : e))
    await fetch()
    return updated
  }

  const removeExpense = async (id: string) => {
    await budgetService.deleteExpense(weddingId, id)
    setExpenses(prev => prev.filter(e => e.id !== id))
    await fetch()
  }

  return { categories, expenses, summary, isLoading, error, addExpense, updateExpense, removeExpense, refresh: fetch }
}
