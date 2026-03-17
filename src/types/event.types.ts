export type EventType = "mehendi" | "haldi" | "sangeet" | "ceremony" | "reception" | "custom";

export interface WeddingEvent {
  id: string;
  weddingId: string;
  name: string;
  type: EventType;
  date: string;
  time: string;
  venue: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEventPayload {
  name: string;
  type: EventType;
  date: string;
  time: string;
  venue: string;
  description?: string;
}

export type UpdateEventPayload = Partial<CreateEventPayload>;
