import { Plus } from 'lucide-react';
import type { Reservation, Room } from '../types/reservation';
import {
  STATUS_LABELS,
  formatCurrencyBrl,
  formatShortDateBr,
  getCellReservation,
} from '../utils/calendar';

interface RoomsViewProps {
  rooms: Room[];
  reservations: Reservation[];
  todayIso: string;
  onReserveRoom: (roomId: number, checkInIso: string) => void;
  onSelectReservation: (reservation: Reservation) => void;
}

export function RoomsView({
  rooms,
  reservations,
  todayIso,
  onReserveRoom,
  onSelectReservation,
}: RoomsViewProps) {
  return (
    <section aria-label="Lista dos 11 quartos da pousada" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Quartos Disponíveis (1 a 11)
          </h2>
          <p className="text-sm text-slate-600">
            Situação atual para hoje ({formatShortDateBr(todayIso)}) na Pousada Pôr do Sol.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {rooms.map((room) => {
          const currentRes = getCellReservation(reservations, room.id, todayIso);
          const isReserved = Boolean(currentRes);

          return (
            <article
              key={room.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900 tabular-nums">
                      {room.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {room.category} · Até {room.capacity} hóspedes
                    </p>
                  </div>
                  <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                    {formatCurrencyBrl(room.dailyRate)}/noite
                  </span>
                </div>

                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  {room.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                {isReserved && currentRes ? (
                  <>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-sky-900 truncate">
                        Reservado · {STATUS_LABELS[currentRes.status]}
                      </p>
                      <p className="text-xs text-slate-600 truncate">
                        {currentRes.guestName} · até {formatShortDateBr(currentRes.checkOut)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectReservation(currentRes)}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Ver Reserva
                    </button>
                  </>
                ) : (
                  <>
                    <div>
                      <p className="text-xs font-semibold text-teal-800">
                        Disponível hoje
                      </p>
                      <p className="text-xs text-slate-500">Pronto para reserva</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onReserveRoom(room.id, todayIso)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reservar</span>
                    </button>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
