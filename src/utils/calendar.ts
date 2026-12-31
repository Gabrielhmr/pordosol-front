import type {
  DailyMetrics,
  DayColumn,
  Reservation,
  ReservationStatus,
  Room,
  ValidationResult,
} from '../types/reservation';

export const MONTHS_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const;

export const WEEKDAYS_PT = [
  'domingo',
  'segunda',
  'terça',
  'quarta',
  'quinta',
  'sexta',
  'sábado',
] as const;

export const ROOMS: Room[] = [
  {
    id: 1,
    code: '01',
    name: 'Quarto 01',
    category: 'Standard Jardim',
    capacity: 2,
    dailyRate: 280,
    description: 'Cama casal, varanda térrea com rede voltada para o jardim.',
  },
  {
    id: 2,
    code: '02',
    name: 'Quarto 02',
    category: 'Standard Jardim',
    capacity: 2,
    dailyRate: 280,
    description: 'Cama casal, ar-condicionado split e frigobar.',
  },
  {
    id: 3,
    code: '03',
    name: 'Quarto 03',
    category: 'Standard Jardim',
    capacity: 2,
    dailyRate: 280,
    description: 'Duas camas de solteiro ou casal reversível, térreo.',
  },
  {
    id: 4,
    code: '04',
    name: 'Quarto 04',
    category: 'Standard Jardim',
    capacity: 2,
    dailyRate: 280,
    description: 'Cama casal, acesso próximo à área do café da manhã.',
  },
  {
    id: 5,
    code: '05',
    name: 'Quarto 05',
    category: 'Vista Mar',
    capacity: 3,
    dailyRate: 360,
    description: 'Piso superior com varanda e vista para o mar de Barra Nova.',
  },
  {
    id: 6,
    code: '06',
    name: 'Quarto 06',
    category: 'Vista Mar',
    capacity: 3,
    dailyRate: 360,
    description: 'Cama casal + solteiro, brisa constante e varanda privativa.',
  },
  {
    id: 7,
    code: '07',
    name: 'Quarto 07',
    category: 'Vista Mar',
    capacity: 3,
    dailyRate: 360,
    description: 'Vista lateral para a foz do rio e dunas de Barra Nova.',
  },
  {
    id: 8,
    code: '08',
    name: 'Quarto 08',
    category: 'Vista Mar',
    capacity: 3,
    dailyRate: 360,
    description: 'Piso superior, cama queen + auxiliar e ducha aquecida.',
  },
  {
    id: 9,
    code: '09',
    name: 'Quarto 09',
    category: 'Família Brisa',
    capacity: 4,
    dailyRate: 440,
    description: 'Ambiente amplo com cama casal, beliche e varanda com rede.',
  },
  {
    id: 10,
    code: '10',
    name: 'Quarto 10',
    category: 'Família Brisa',
    capacity: 4,
    dailyRate: 440,
    description: 'Ideal para famílias, dois ambientes integrados e copa básica.',
  },
  {
    id: 11,
    code: '11',
    name: 'Quarto 11',
    category: 'Suíte Pôr do Sol',
    capacity: 2,
    dailyRate: 520,
    description: 'Suíte master na cobertura com vista panorâmica do pôr do sol.',
  },
];

export const STATUS_LABELS: Record<ReservationStatus, string> = {
  confirmed: 'Confirmada',
  pending: 'Pré-reserva',
  checked_in: 'Check-in',
  checked_out: 'Check-out',
};

export function parseIsoDate(isoDate: string): { year: number; month: number; day: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    throw new Error(`Data inválida: ${isoDate}`);
  }
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
}

export function toIsoDateUtc(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayIso(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(isoDate: string, days: number): string {
  const { year, month, day } = parseIsoDate(isoDate);
  const utc = new Date(Date.UTC(year, month - 1, day + days));
  return toIsoDateUtc(utc);
}

export function diffDaysIso(startIso: string, endIso: string): number {
  const s = parseIsoDate(startIso);
  const e = parseIsoDate(endIso);
  const msStart = Date.UTC(s.year, s.month - 1, s.day);
  const msEnd = Date.UTC(e.year, e.month - 1, e.day);
  return Math.round((msEnd - msStart) / 86_400_000);
}

export function formatDayMonthPt(isoDate: string): string {
  const { month, day } = parseIsoDate(isoDate);
  return `${day} de ${MONTHS_PT[month - 1]}`;
}

export function formatWeekdayPt(isoDate: string): string {
  const { year, month, day } = parseIsoDate(isoDate);
  const utc = new Date(Date.UTC(year, month - 1, day));
  return WEEKDAYS_PT[utc.getUTCDay()];
}

export function formatHeaderDatePt(isoDate: string): string {
  return `${formatDayMonthPt(isoDate)} ${formatWeekdayPt(isoDate)}`;
}

export function formatShortDateBr(isoDate: string): string {
  const { year, month, day } = parseIsoDate(isoDate);
  return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
}

export function formatCurrencyBrl(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
}

export function generateDayColumns(
  startIso: string,
  count: number,
  todayIso: string = getTodayIso()
): DayColumn[] {
  const columns: DayColumn[] = [];
  for (let i = 0; i < count; i++) {
    const isoDate = addDaysIso(startIso, i);
    const { month, day, year } = parseIsoDate(isoDate);
    const utc = new Date(Date.UTC(year, month - 1, day));
    const dayOfWeek = utc.getUTCDay();
    columns.push({
      isoDate,
      dayNumber: day,
      monthName: MONTHS_PT[month - 1],
      dayMonthLabel: `${day} de ${MONTHS_PT[month - 1]}`,
      weekdayLabel: WEEKDAYS_PT[dayOfWeek],
      isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
      isToday: isoDate === todayIso,
    });
  }
  return columns;
}

export function isDateInReservation(isoDate: string, reservation: Reservation): boolean {
  return isoDate >= reservation.checkIn && isoDate < reservation.checkOut;
}

export function getCellReservation(
  reservations: Reservation[],
  roomId: number,
  isoDate: string
): Reservation | undefined {
  return reservations.find(
    (res) => res.roomId === roomId && isDateInReservation(isoDate, res)
  );
}

export function calculateNights(checkIn: string, checkOut: string): number {
  const nights = diffDaysIso(checkIn, checkOut);
  return nights > 0 ? nights : 0;
}

export function calculateReservationTotal(
  room: Room | undefined,
  checkIn: string,
  checkOut: string
): number {
  if (!room) return 0;
  return room.dailyRate * calculateNights(checkIn, checkOut);
}

export function hasReservationConflict(
  reservations: Reservation[],
  candidate: { roomId: number; checkIn: string; checkOut: string; id?: string }
): Reservation | undefined {
  return reservations.find((existing) => {
    if (candidate.id && existing.id === candidate.id) return false;
    if (existing.roomId !== candidate.roomId) return false;
    // Standard hotel overlap: [A_start, A_end) overlaps [B_start, B_end) iff A_start < B_end && B_start < A_end
    return candidate.checkIn < existing.checkOut && existing.checkIn < candidate.checkOut;
  });
}

export function validateReservationInput(
  reservations: Reservation[],
  input: {
    id?: string;
    roomId: number;
    guestName: string;
    guestPhone: string;
    checkIn: string;
    checkOut: string;
    guestsCount: number;
  }
): ValidationResult {
  if (!input.guestName.trim()) {
    return { valid: false, error: 'Informe o nome do hóspede.' };
  }
  if (!input.guestPhone.trim()) {
    return { valid: false, error: 'Informe o telefone ou WhatsApp de contato.' };
  }
  if (!input.checkIn || !input.checkOut) {
    return { valid: false, error: 'Selecione as datas de check-in e check-out.' };
  }
  const nights = diffDaysIso(input.checkIn, input.checkOut);
  if (nights <= 0) {
    return { valid: false, error: 'A data de check-out deve ser posterior ao check-in.' };
  }
  const room = ROOMS.find((r) => r.id === input.roomId);
  if (!room) {
    return { valid: false, error: 'Quarto inválido.' };
  }
  if (input.guestsCount < 1 || input.guestsCount > room.capacity) {
    return {
      valid: false,
      error: `O ${room.name} comporta no máximo ${room.capacity} hóspedes.`,
    };
  }
  const conflict = hasReservationConflict(reservations, {
    id: input.id,
    roomId: input.roomId,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
  });
  if (conflict) {
    return {
      valid: false,
      error: `Conflito no ${room.name}: já existe reserva para ${conflict.guestName} (${formatShortDateBr(conflict.checkIn)} a ${formatShortDateBr(conflict.checkOut)}).`,
      conflictingReservation: conflict,
    };
  }
  return { valid: true };
}

export function calculateDailyMetrics(
  reservations: Reservation[],
  referenceIso: string = getTodayIso()
): DailyMetrics {
  const totalRooms = ROOMS.length;
  const occupiedRoomIds = new Set<number>();

  for (const res of reservations) {
    if (isDateInReservation(referenceIso, res)) {
      occupiedRoomIds.add(res.roomId);
    }
  }

  const occupiedRooms = occupiedRoomIds.size;
  const availableRooms = totalRooms - occupiedRooms;
  const pendingReservations = reservations.filter((r) => r.status === 'pending').length;
  const checkInsToday = reservations.filter(
    (r) => r.checkIn === referenceIso && r.status !== 'checked_out'
  ).length;
  const checkOutsToday = reservations.filter(
    (r) => r.checkOut === referenceIso && r.status !== 'checked_out'
  ).length;
  const occupancyRate = Math.round((occupiedRooms / totalRooms) * 100);

  return {
    totalRooms,
    occupiedRooms,
    availableRooms,
    pendingReservations,
    checkInsToday,
    checkOutsToday,
    occupancyRate,
  };
}

export function filterReservations(
  reservations: Reservation[],
  query: string,
  statusFilter: 'all' | ReservationStatus
): Reservation[] {
  const q = query.trim().toLowerCase();
  return reservations.filter((res) => {
    if (statusFilter !== 'all' && res.status !== statusFilter) return false;
    if (!q) return true;
    const room = ROOMS.find((r) => r.id === res.roomId);
    const roomText = room ? `${room.name} ${room.code} ${room.category}`.toLowerCase() : '';
    return (
      res.guestName.toLowerCase().includes(q) ||
      res.guestPhone.toLowerCase().includes(q) ||
      roomText.includes(q)
    );
  });
}

export function createSeedReservations(anchorIso: string = getTodayIso()): Reservation[] {
  const d = (offset: number) => addDaysIso(anchorIso, offset);
  const nowStamp = `${anchorIso}T10:00:00.000Z`;

  return [
    {
      id: 'res-seed-1',
      roomId: 1,
      guestName: 'Mariana Costa',
      guestPhone: '(85) 99812-3401',
      guestEmail: 'mariana.costa@email.com',
      guestsCount: 2,
      checkIn: d(-1),
      checkOut: d(2),
      status: 'checked_in',
      notes: 'Chegada confirmada pela manhã. Café sem lactose.',
      createdAt: nowStamp,
    },
    {
      id: 'res-seed-2',
      roomId: 2,
      guestName: 'Rafael Almeida',
      guestPhone: '(85) 99144-7820',
      guestsCount: 2,
      checkIn: d(1),
      checkOut: d(4),
      status: 'confirmed',
      notes: 'Sinal de 50% pago via Pix.',
      createdAt: nowStamp,
    },
    {
      id: 'res-seed-3',
      roomId: 4,
      guestName: 'Juliana Ferreira',
      guestPhone: '(85) 98765-1102',
      guestsCount: 2,
      checkIn: d(0),
      checkOut: d(3),
      status: 'confirmed',
      notes: 'Check-in previsto às 14h.',
      createdAt: nowStamp,
    },
    {
      id: 'res-seed-4',
      roomId: 5,
      guestName: 'Carlos Eduardo Lima',
      guestPhone: '(88) 99603-4519',
      guestsCount: 3,
      checkIn: d(-2),
      checkOut: d(1),
      status: 'checked_in',
      notes: 'Solicitou passeio de buggy em Barra Nova.',
      createdAt: nowStamp,
    },
    {
      id: 'res-seed-5',
      roomId: 6,
      guestName: 'Beatriz & Thiago',
      guestPhone: '(85) 99931-6240',
      guestsCount: 2,
      checkIn: d(2),
      checkOut: d(6),
      status: 'pending',
      notes: 'Aguardando comprovante do sinal até 18h.',
      createdAt: nowStamp,
    },
    {
      id: 'res-seed-6',
      roomId: 8,
      guestName: 'Fernanda Rocha',
      guestPhone: '(11) 98422-9015',
      guestsCount: 2,
      checkIn: d(0),
      checkOut: d(2),
      status: 'pending',
      notes: 'Transfer do aeroporto de Fortaleza solicitado.',
      createdAt: nowStamp,
    },
    {
      id: 'res-seed-7',
      roomId: 9,
      guestName: 'Família Menezes',
      guestPhone: '(85) 99740-2288',
      guestsCount: 4,
      checkIn: d(-1),
      checkOut: d(3),
      status: 'checked_in',
      notes: '2 adultos e 2 crianças.',
      createdAt: nowStamp,
    },
    {
      id: 'res-seed-8',
      roomId: 11,
      guestName: 'Lucas & Camila',
      guestPhone: '(85) 99418-5500',
      guestsCount: 2,
      checkIn: d(1),
      checkOut: d(5),
      status: 'confirmed',
      notes: 'Aniversário de casamento — preparar decoração simples.',
      createdAt: nowStamp,
    },
  ];
}
