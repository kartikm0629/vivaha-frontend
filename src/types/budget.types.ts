export type ExpenseStatus = "pending" | "advance_paid" | "paid" | "overdue";

export interface BudgetCategory {
  id: string;
  weddingId: string;
  name: string;
  allocatedAmount: number;
  color?: string;
}

export interface Expense {
  id: string;
  weddingId: string;
  categoryId: string;
  vendorName: string;
  amount: number;
  amountPaid: number;
  dueDate?: string;
  status: ExpenseStatus;
  notes?: string;
  category?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetSummary {
  totalBudget: number;
  totalSpent: number;
  totalPaid: number;
  totalPending: number;
  bufferAmount: number;
  categories: (BudgetCategory & { spent: number })[];
}

export interface CreateExpensePayload {
  categoryId: string;
  vendorName: string;
  amount: number;
  amountPaid?: number;
  dueDate?: string;
  status?: ExpenseStatus;
  notes?: string;
}
