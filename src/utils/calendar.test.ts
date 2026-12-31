import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ROOMS,
  addDaysIso,
  calculateDailyMetrics,
  calculateNights,
  calculateReservationTotal,
  createSeedReservations,
  filterReservations,
  formatDayMonthPt,
  formatHeaderDatePt,
  formatWeekdayPt,
  generateDayColumns,
  getCellReservation,
  hasReservationConflict,
  validateReservationInput,
} from './calendar';

test('ROOMS contains exactly 11 rooms numbered 1 to 11', () => {
  assert.equal(ROOMS.length, 11);
  assert.deepEqual(
    ROOMS.map((r) => r.id),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
  );
});

test('Portuguese date header formatting matches "20 de Janeiro sexta" pattern', () => {
  // 2023-01-20 was a Friday (sexta)
  assert.equal(formatDayMonthPt('2023-01-20'), '20 de Janeiro');
  assert.equal(formatWeekdayPt('2023-01-20'), 'sexta');
  assert.equal(formatHeaderDatePt('2023-01-20'), '20 de Janeiro sexta');
});

test('generateDayColumns produces sequential days with correct weekend and today flags', () => {
  const cols = generateDayColumns('2026-01-19', 7, '2026-01-20');
  assert.equal(cols.length, 7);
  assert.equal(cols[0].dayMonthLabel, '19 de Janeiro');
  assert.equal(cols[0].weekdayLabel, 'segunda');
  assert.equal(cols[1].isToday, true);
  assert.equal(cols[5].weekdayLabel, 'sábado');
  assert.equal(cols[5].isWeekend, true);
  assert.equal(cols[6].weekdayLabel, 'domingo');
  assert.equal(cols[6].isWeekend, true);
});

test('calculateNights and calculateReservationTotal compute nights and BRL value accurately', () => {
  assert.equal(calculateNights('2026-01-20', '2026-01-23'), 3);
  assert.equal(calculateNights('2026-01-20', '2026-01-20'), 0);
  const room11 = ROOMS.find((r) => r.id === 11);
  assert.equal(calculateReservationTotal(room11, '2026-01-20', '2026-01-23'), 1560);
});

test('getCellReservation marks check-in through night before check-out as reserved, leaving check-out day free', () => {
  const seed = createSeedReservations('2026-01-20');
  // res-seed-1 is Room 1 from 2026-01-19 to 2026-01-22
  assert.ok(getCellReservation(seed, 1, '2026-01-19'));
  assert.ok(getCellReservation(seed, 1, '2026-01-20'));
  assert.ok(getCellReservation(seed, 1, '2026-01-21'));
  assert.equal(getCellReservation(seed, 1, '2026-01-22'), undefined);
});

test('hasReservationConflict allows back-to-back check-out/check-in and rejects overlapping nights', () => {
  const existing = createSeedReservations('2026-01-20');
  // Room 1 is booked 2026-01-19 to 2026-01-22
  const backToBack = hasReservationConflict(existing, {
    roomId: 1,
    checkIn: '2026-01-22',
    checkOut: '2026-01-24',
  });
  assert.equal(backToBack, undefined);

  const overlapping = hasReservationConflict(existing, {
    roomId: 1,
    checkIn: '2026-01-21',
    checkOut: '2026-01-23',
  });
  assert.ok(overlapping);
  assert.equal(overlapping.guestName, 'Mariana Costa');
});

test('validateReservationInput enforces required fields, capacity, and conflicts', () => {
  const existing = createSeedReservations('2026-01-20');

  const missingName = validateReservationInput(existing, {
    roomId: 3,
    guestName: '  ',
    guestPhone: '(85) 99999-0000',
    checkIn: '2026-01-20',
    checkOut: '2026-01-22',
    guestsCount: 2,
  });
  assert.equal(missingName.valid, false);

  const overCapacity = validateReservationInput(existing, {
    roomId: 3, // capacity 2
    guestName: 'João Pedro',
    guestPhone: '(85) 99999-0000',
    checkIn: '2026-01-20',
    checkOut: '2026-01-22',
    guestsCount: 4,
  });
  assert.equal(overCapacity.valid, false);

  const validBooking = validateReservationInput(existing, {
    roomId: 3,
    guestName: 'João Pedro',
    guestPhone: '(85) 99999-0000',
    checkIn: '2026-01-20',
    checkOut: '2026-01-22',
    guestsCount: 2,
  });
  assert.equal(validBooking.valid, true);
});

test('calculateDailyMetrics accurately summarizes occupied and available rooms', () => {
  const seed = createSeedReservations('2026-01-20');
  const metrics = calculateDailyMetrics(seed, '2026-01-20');
  // Occupied on anchor day (offset 0): Room 1 (-1..2), Room 4 (0..3), Room 5 (-2..1), Room 8 (0..2), Room 9 (-1..3) = 5 rooms
  assert.equal(metrics.totalRooms, 11);
  assert.equal(metrics.occupiedRooms, 5);
  assert.equal(metrics.availableRooms, 6);
  assert.equal(metrics.checkInsToday, 2);
  assert.equal(metrics.pendingReservations, 2);
  assert.equal(addDaysIso('2026-01-31', 1), '2026-02-01');
});

test('filterReservations matches guest name, room number, and status', () => {
  const seed = createSeedReservations('2026-01-20');
  const byGuest = filterReservations(seed, 'Mariana', 'all');
  assert.equal(byGuest.length, 1);
  assert.equal(byGuest[0].roomId, 1);

  const byPending = filterReservations(seed, '', 'pending');
  assert.equal(byPending.length, 2);

  const byRoom = filterReservations(seed, 'Quarto 11', 'all');
  assert.equal(byRoom.length, 1);
});
