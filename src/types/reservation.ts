export type ReservationStatus =
  | 'confirmed'
  | 'pending'
  | 'checked_in'
  | 'checked_out';

export type RoomCategory = 'Standard Jardim' | 'Vista Mar' | 'Família Brisa' | 'Suíte Pôr do Sol';

export interface Room {
  id: number; // 1 to 11
  code: string; // "01" to "11"
  name: string; // "Quarto 01" to "Quarto 11"
  category: RoomCategory;
  capacity: number;
  dailyRate: number; // in BRL
  description: string;
}

export interface Reservation {
  id: string;
  roomId: number;
  guestName: string;
  guestPhone: string;
  guestEmail?: string;
  guestsCount: number;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD (exclusive of night occupied)
  status: ReservationStatus;
  notes?: string;
  createdAt: string;
}

export interface DayColumn {
  isoDate: string; // YYYY-MM-DD
  dayNumber: number;
  monthName: string; // e.g., "Janeiro"
  dayMonthLabel: string; // e.g., "20 de Janeiro"
  weekdayLabel: string; // e.g., "sexta"
  isWeekend: boolean;
  isToday: boolean;
}

export interface DailyMetrics {
  totalRooms: number;
  occupiedRooms: number;
  availableRooms: number;
  pendingReservations: number;
  checkInsToday: number;
  checkOutsToday: number;
  occupancyRate: number;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  conflictingReservation?: Reservation;
}
