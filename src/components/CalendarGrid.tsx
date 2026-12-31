import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  X,
} from 'lucide-react';
import type {
  DayColumn,
  Reservation,
  ReservationStatus,
  Room,
} from '../types/reservation';
import {
  STATUS_LABELS,
  formatCurrencyBrl,
  getCellReservation,
} from '../utils/calendar';

interface CalendarGridProps {
  rooms: Room[];
  days: DayColumn[];
  reservations: Reservation[];
  startDate: string;
  daysCount: number;
  searchQuery: string;
  statusFilter: 'all' | ReservationStatus;
  onChangeStartDate: (newStart: string) => void;
  onShiftDays: (delta: number) => void;
  onJumpToday: () => void;
  onChangeDaysCount: (count: number) => void;
  onChangeSearch: (query: string) => void;
  onChangeStatusFilter: (status: 'all' | ReservationStatus) => void;
  onSelectAvailableCell: (roomId: number, isoDate: string) => void;
  onSelectReservation: (reservation: Reservation) => void;
}

const STATUS_CELL_STYLES: Record<
  ReservationStatus,
  { bg: string; text: string; sub: string; border: string }
> = {
  checked_in: {
    bg: 'bg-teal-50 hover:bg-teal-100/90',
    text: 'text-teal-950',
    sub: 'text-teal-800',
    border: 'border-teal-200',
  },
  confirmed: {
    bg: 'bg-sky-50 hover:bg-sky-100/90',
    text: 'text-sky-950',
    sub: 'text-sky-800',
    border: 'border-sky-200',
  },
  pending: {
    bg: 'bg-amber-50 hover:bg-amber-100/90',
    text: 'text-amber-950',
    sub: 'text-amber-800',
    border: 'border-amber-200',
  },
  checked_out: {
    bg: 'bg-slate-100 hover:bg-slate-200/80',
    text: 'text-slate-800',
    sub: 'text-slate-600',
    border: 'border-slate-200',
  },
};

export function CalendarGrid({
  rooms,
  days,
  reservations,
  startDate,
  daysCount,
  searchQuery,
  statusFilter,
  onChangeStartDate,
  onShiftDays,
  onJumpToday,
  onChangeDaysCount,
  onChangeSearch,
  onChangeStatusFilter,
  onSelectAvailableCell,
  onSelectReservation,
}: CalendarGridProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesRoomFilter = (room: Room) => {
    if (!normalizedQuery) return true;
    const roomStr = `${room.name} ${room.code} ${room.category}`.toLowerCase();
    if (roomStr.includes(normalizedQuery)) return true;
    // Also keep room visible if any of its reservations match guest query
    return reservations.some(
      (r) =>
        r.roomId === room.id &&
        (r.guestName.toLowerCase().includes(normalizedQuery) ||
          r.guestPhone.toLowerCase().includes(normalizedQuery))
    );
  };

  const visibleRooms = rooms.filter(matchesRoomFilter);

  const isReservationHighlighted = (res: Reservation): boolean => {
    if (statusFilter !== 'all' && res.status !== statusFilter) return false;
    if (!normalizedQuery) return true;
    const room = rooms.find((r) => r.id === res.roomId);
    const roomStr = room ? `${room.name} ${room.code} ${room.category}`.toLowerCase() : '';
    return (
      res.guestName.toLowerCase().includes(normalizedQuery) ||
      res.guestPhone.toLowerCase().includes(normalizedQuery) ||
      roomStr.includes(normalizedQuery)
    );
  };

  return (
    <section
      aria-label="Calendário de reservas por quarto e dia"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      {/* Controls Toolbar */}
      <div className="p-4 sm:px-5 border-b border-slate-200 flex flex-col gap-3">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Date navigation */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center border border-slate-200 rounded-lg bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => onShiftDays(-7)}
                aria-label="Semana anterior"
                className="p-2 text-slate-700 hover:bg-white hover:text-slate-900 rounded-md transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onJumpToday}
                className="px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Hoje
              </button>
              <button
                type="button"
                onClick={() => onShiftDays(7)}
                aria-label="Próxima semana"
                className="p-2 text-slate-700 hover:bg-white hover:text-slate-900 rounded-md transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <label className="relative inline-flex items-center">
              <span className="sr-only">Selecionar data inicial</span>
              <CalendarIcon
                className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="date"
                aria-label="Data inicial do calendário"
                value={startDate}
                onChange={(e) => {
                  if (e.target.value) onChangeStartDate(e.target.value);
                }}
                className="pl-9 pr-3 py-2 text-xs sm:text-sm font-medium text-slate-800 bg-white border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
            </label>

            <div
              role="group"
              aria-label="Quantidade de dias exibidos"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            >
              {[7, 14, 21].map((count) => {
                const active = daysCount === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => onChangeDaysCount(count)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {count} dias
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search & Status Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onChangeSearch(e.target.value)}
                placeholder="Buscar hóspede ou quarto"
                aria-label="Buscar hóspede ou quarto"
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onChangeSearch('')}
                  aria-label="Limpar busca"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <select
              aria-label="Filtrar por status da reserva"
              value={statusFilter}
              onChange={(e) =>
                onChangeStatusFilter(e.target.value as 'all' | ReservationStatus)
              }
              className="px-3 py-2 text-xs sm:text-sm font-medium text-slate-800 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            >
              <option value="all">Todos os status</option>
              <option value="confirmed">Confirmada</option>
              <option value="checked_in">Check-in (Hospedado)</option>
              <option value="pending">Pré-reserva</option>
              <option value="checked_out">Check-out</option>
            </select>
          </div>
        </div>

        {/* Clean inline legend (zero pills, explicit text + swatches) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-white border border-slate-300 inline-block" aria-hidden="true" />
              <span>Disponível / Reservar</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-sky-100 border border-sky-300 inline-block" aria-hidden="true" />
              <span>Reservado · Confirmada</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-teal-100 border border-teal-300 inline-block" aria-hidden="true" />
              <span>Reservado · Check-in</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-amber-100 border border-amber-300 inline-block" aria-hidden="true" />
              <span>Reservado · Pré-reserva</span>
            </span>
          </div>
          <span className="text-slate-500">
            Toque em uma data livre para criar reserva ou em um bloco reservado para editar
          </span>
        </div>
      </div>

      {/* Horizontal Calendar Matrix */}
      <div className="overflow-x-auto calendar-scroll" data-testid="calendar-matrix-scroll">
        <table className="w-full border-collapse text-left min-w-[780px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th
                scope="col"
                className="sticky left-0 z-20 bg-slate-50 border-r border-slate-200 px-3 sm:px-4 py-3 min-w-[126px] sm:min-w-[196px] align-bottom"
              >
                <span className="block font-display text-xs font-semibold text-slate-800">
                  Quartos (1 a 11)
                </span>
                <span className="block text-[11px] text-slate-500 font-normal mt-0.5">
                  Pousada Pôr do Sol
                </span>
              </th>

              {days.map((day) => (
                <th
                  key={day.isoDate}
                  scope="col"
                  data-date={day.isoDate}
                  className={`min-w-[114px] sm:min-w-[138px] px-2.5 py-2.5 border-r border-slate-200 last:border-r-0 align-bottom ${
                    day.isToday
                      ? 'bg-teal-50/70'
                      : day.isWeekend
                        ? 'bg-slate-100/60'
                        : 'bg-slate-50'
                  }`}
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="font-display text-xs sm:text-[13px] font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                      {day.dayMonthLabel}
                    </span>
                    <div className="flex items-center gap-1.5 text-[11px] whitespace-nowrap">
                      <span
                        className={
                          day.isWeekend
                            ? 'text-slate-700 font-medium'
                            : 'text-slate-500'
                        }
                      >
                        {day.weekdayLabel}
                      </span>
                      {day.isToday && (
                        <>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className="text-teal-700 font-semibold">Hoje</span>
                        </>
                      )}
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {visibleRooms.length === 0 ? (
              <tr>
                <td
                  colSpan={days.length + 1}
                  className="px-6 py-12 text-center text-sm text-slate-500"
                >
                  Nenhum quarto ou reserva corresponde à busca &ldquo;{searchQuery}&rdquo;.
                </td>
              </tr>
            ) : (
              visibleRooms.map((room) => (
                <tr key={room.id} data-room-id={room.id} className="group">
                  {/* Sticky Vertical Room Column (1 to 11) */}
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-white group-hover:bg-slate-50/90 border-r border-slate-200 px-3 sm:px-4 py-2.5 text-left align-middle transition-colors"
                  >
                    <div className="flex flex-col">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display text-xs sm:text-sm font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                          {room.name}
                        </span>
                        <span className="hidden sm:inline text-[11px] font-mono text-slate-500 tabular-nums whitespace-nowrap">
                          {formatCurrencyBrl(room.dailyRate)}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 truncate max-w-[110px] sm:max-w-[165px]">
                        {room.category} · {room.capacity} hósp.
                      </span>
                    </div>
                  </th>

                  {/* Date Cells for this Room */}
                  {days.map((day) => {
                    const reservation = getCellReservation(
                      reservations,
                      room.id,
                      day.isoDate
                    );

                    if (reservation) {
                      const highlighted = isReservationHighlighted(reservation);
                      const styles = STATUS_CELL_STYLES[reservation.status];
                      const isCheckInDay = reservation.checkIn === day.isoDate;
                      const statusLabel = STATUS_LABELS[reservation.status];

                      return (
                        <td
                          key={day.isoDate}
                          className={`p-1 border-r border-slate-200 last:border-r-0 align-stretch ${
                            day.isToday
                              ? 'bg-teal-50/30'
                              : day.isWeekend
                                ? 'bg-slate-50/60'
                                : 'bg-white'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectReservation(reservation)}
                            aria-label={`${room.name}, ${day.dayMonthLabel} ${day.weekdayLabel}: Reservado para ${reservation.guestName} (${statusLabel})`}
                            className={`w-full h-full min-h-[54px] px-2 py-1.5 rounded-md border text-left flex flex-col justify-between transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700 ${
                              styles.bg
                            } ${styles.border} ${
                              highlighted ? 'opacity-100' : 'opacity-35'
                            }`}
                          >
                            <span
                              className={`text-[10px] font-semibold leading-tight truncate ${styles.sub}`}
                            >
                              {isCheckInDay ? `Reservado · ${statusLabel}` : `Reservado`}
                            </span>
                            <span
                              className={`text-xs font-semibold leading-tight truncate mt-0.5 ${styles.text}`}
                            >
                              {reservation.guestName}
                            </span>
                          </button>
                        </td>
                      );
                    }

                    // Available cell ("Reserva" / "Disponível")
                    return (
                      <td
                        key={day.isoDate}
                        className={`p-1 border-r border-slate-200 last:border-r-0 align-stretch ${
                          day.isToday
                            ? 'bg-teal-50/30'
                            : day.isWeekend
                              ? 'bg-slate-50/60'
                              : 'bg-white'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectAvailableCell(room.id, day.isoDate)}
                          aria-label={`${room.name}, ${day.dayMonthLabel} ${day.weekdayLabel}: Disponível para reserva`}
                          className="w-full h-full min-h-[54px] px-2 py-1.5 rounded-md border border-transparent hover:border-teal-300 hover:bg-teal-50/80 text-left flex flex-col justify-center items-center gap-0.5 text-slate-400 hover:text-teal-800 transition-colors cursor-pointer group/cell focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
                        >
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium">
                            <Plus
                              className="w-3 h-3 opacity-70 group-hover/cell:opacity-100"
                              aria-hidden="true"
                            />
                            <span>Reservar</span>
                          </span>
                          <span className="text-[10px] text-slate-400 group-hover/cell:text-teal-700">
                            Livre
                          </span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
