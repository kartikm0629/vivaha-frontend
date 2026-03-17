export interface Accommodation {
  id: string;
  weddingId: string;
  guestId?: string;
  guestName?: string;
  hotelName: string;
  roomNumber?: string;
  checkIn: string;
  checkOut: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAccommodationPayload {
  guestId?: string;
  guestName?: string;
  hotelName: string;
  roomNumber?: string;
  checkIn: string;
  checkOut: string;
}
