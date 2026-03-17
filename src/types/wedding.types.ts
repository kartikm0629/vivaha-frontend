export interface Wedding {
  id: string;
  name: string;
  date: string;
  city: string;
  coupleNames: string;
  coverImageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WeddingStats {
  guestCount: number;
  tasksPending: number;
  budgetTotal: number;
  budgetSpent: number;
  daysUntilWedding: number;
}

export interface CreateWeddingPayload {
  name: string;
  date: string;
  city: string;
  coupleNames: string;
}
