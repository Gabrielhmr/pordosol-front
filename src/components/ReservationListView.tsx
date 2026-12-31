import { Search, X } from 'lucide-react';
import type { Reservation, ReservationStatus, Room } from '../types/reservation';
import {
  STATUS_LABELS,
  calculateNights,
  calculateReservationTotal,
  filterReservations,
  formatCurrencyBrl,
  formatShortDateBr,
} from '../utils/calendar';

interface ReservationListViewProps {
  rooms: Room[];
  reservations: Reservation[];
  searchQuery: string;
  statusFilter: 'all' | ReservationStatus;
  onChangeSearch: (query: string) => void;
  onChangeStatusFilter: (status: 'all' | ReservationStatus) => void;
  onSelectReservation: (reservation: Reservation) => void;
  onNewReservation: () => void;
}

export function ReservationListView({
  rooms,
  reservations,
  searchQuery,
  statusFilter,
  onChangeSearch,
  onChangeStatusFilter,
  onSelectReservation,
  onNewReservation,
}: ReservationListViewProps) {
  const filtered = filterReservations(reservations, searchQuery, statusFilter).sort((a, b) =>
    a.checkIn.localeCompare(b.checkIn)
  );

  return (
    <section
      aria-label="Lista completa de reservas"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="p-4 sm:px-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
            Todas as Reservas
          </h2>
          <p className="text-xs text-slate-500 tabular-nums">
            {filtered.length} {filtered.length === 1 ? 'reserva exibida' : 'reservas exibidas'}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="relative sm:w-60">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder="Buscar hóspede ou quarto..."
              aria-label="Buscar na lista de reservas"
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
            aria-label="Filtrar lista por status"
            value={statusFilter}
            onChange={(e) =>
              onChangeStatusFilter(e.target.value as 'all' | ReservationStatus)
            }
            className="px-3 py-2 text-xs sm:text-sm font-medium text-slate-800 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
          >
            <option value="all">Todos os status</option>
            <option value="confirmed">Confirmada</option>
            <option value="checked_in">Check-in</option>
            <option value="pending">Pré-reserva</option>
            <option value="checked_out">Check-out</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm text-slate-600">
            Nenhuma reserva encontrada para os filtros selecionados.
          </p>
          <button
            type="button"
            onClick={onNewReservation}
            className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
          >
            Criar Nova Reserva
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th scope="col" className="px-4 py-3">Quarto</th>
                <th scope="col" className="px-4 py-3">Hóspede</th>
                <th scope="col" className="px-4 py-3">Período</th>
                <th scope="col" className="px-4 py-3 text-right">Diárias</th>
                <th scope="col" className="px-4 py-3 text-right">Valor Est.</th>
                <th scope="col" className="px-4 py-3">Situação</th>
                <th scope="col" className="px-4 py-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filtered.map((res) => {
                const room = rooms.find((r) => r.id === res.roomId);
                const nights = calculateNights(res.checkIn, res.checkOut);
                const total = calculateReservationTotal(room, res.checkIn, res.checkOut);

                return (
                  <tr
                    key={res.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="px-4 py-3 font-display font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {room?.name ?? `Quarto ${res.roomId}`}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{res.guestName}</p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {res.guestPhone} · {res.guestsCount}{' '}
                        {res.guestsCount === 1 ? 'hóspede' : 'hóspedes'}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-700 tabular-nums whitespace-nowrap">
                      {formatShortDateBr(res.checkIn)} a {formatShortDateBr(res.checkOut)}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-700 tabular-nums">
                      {nights}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-medium text-slate-900 tabular-nums">
                      {formatCurrencyBrl(total)}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-800 whitespace-nowrap">
                      {STATUS_LABELS[res.status]}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectReservation(res)}
                        className="px-3 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Gerenciar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
