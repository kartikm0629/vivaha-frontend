import { get, post, put, del, patch } from "./api-client";
import type {
  BudgetCategory,
  Expense,
  BudgetSummary,
  CreateExpensePayload,
} from "@/types/budget.types";

export const budgetService = {
  getSummary: (weddingId: string) =>
    get<BudgetSummary>(`/weddings/${weddingId}/budget/summary`),

  getCategories: (weddingId: string) =>
    get<BudgetCategory[]>(`/weddings/${weddingId}/budget/categories`),

  createCategory: (weddingId: string, name: string, amount: number) =>
    post<BudgetCategory>(`/weddings/${weddingId}/budget/categories`, { name, allocatedAmount: amount }),

  getExpenses: (weddingId: string) =>
    get<Expense[]>(`/weddings/${weddingId}/budget/expenses`),

  createExpense: (weddingId: string, payload: CreateExpensePayload) =>
    post<Expense>(`/weddings/${weddingId}/budget/expenses`, payload),

  updateExpense: (weddingId: string, expenseId: string, payload: Partial<CreateExpensePayload>) =>
    put<Expense>(`/weddings/${weddingId}/budget/expenses/${expenseId}`, payload),

  deleteExpense: (weddingId: string, expenseId: string) =>
    del<void>(`/weddings/${weddingId}/budget/expenses/${expenseId}`),

  updateBuffer: (weddingId: string, amount: number) =>
    patch<void>(`/weddings/${weddingId}/budget/buffer`, { amount }),
};
