export type FamilySide = 'bride' | 'groom' | 'joint'

const KEY = (weddingId: string, expenseId: string) => `vivaha:split:${weddingId}:${expenseId}`

export function getExpenseSide(weddingId: string, expenseId: string): FamilySide {
  if (typeof window === 'undefined') return 'joint'
  return (localStorage.getItem(KEY(weddingId, expenseId)) as FamilySide) ?? 'joint'
}

export function setExpenseSide(weddingId: string, expenseId: string, side: FamilySide) {
  if (typeof window === 'undefined') return
  localStorage.setItem(KEY(weddingId, expenseId), side)
}

export function getAllSplits(weddingId: string, expenseIds: string[]): Record<string, FamilySide> {
  if (typeof window === 'undefined') return {}
  return Object.fromEntries(expenseIds.map(id => [id, getExpenseSide(weddingId, id)]))
}
