import type { Reservation } from '../types/reservation';
import { createSeedReservations, getTodayIso } from './calendar';

const STORAGE_KEY = 'pousada_por_do_sol_reservations_v1';

export function loadReservations(): Reservation[] {
  if (typeof window === 'undefined') {
    return createSeedReservations();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedReservations(getTodayIso());
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Fallback to seed if storage is unavailable or corrupted
  }
  return createSeedReservations(getTodayIso());
}

export function saveReservations(reservations: Reservation[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reservations));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetToDemoReservations(): Reservation[] {
  const seed = createSeedReservations(getTodayIso());
  saveReservations(seed);
  return seed;
}
