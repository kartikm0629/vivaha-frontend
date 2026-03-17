export type GiftType = "cash" | "gift" | "envelope" | "other";

export interface Shagun {
  id: string;
  weddingId: string;
  giverName: string;
  amount?: number;
  giftType: GiftType;
  eventId?: string;
  eventName?: string;
  ceremony?: string;
  cashAmount?: number;
  returnGift?: string;
  returnGiftGiven?: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateShagunPayload {
  giverName: string;
  amount?: number;
  giftType: GiftType;
  eventId?: string;
  returnGift?: string;
  notes?: string;
}
