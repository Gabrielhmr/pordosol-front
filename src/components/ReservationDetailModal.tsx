import { useEffect, useState } from 'react';
import { Pencil, Trash2, X } from 'lucide-react';
import type {
  Reservation,
  ReservationStatus,
  Room,
} from '../types/reservation';
import {
  STATUS_LABELS,
  calculateNights,
  calculateReservationTotal,
  formatCurrencyBrl,
  formatDayMonthPt,
  formatWeekdayPt,
} from '../utils/calendar';

interface ReservationDetailModalProps {
  reservation: Reservation | null;
  room: Room | undefined;
  onClose: () => void;
  onEdit: (reservation: Reservation) => void;
  onUpdateStatus: (reservationId: string, nextStatus: ReservationStatus) => void;
  onDelete: (reservationId: string) => void;
}

export function ReservationDetailModal({
  reservation,
  room,
  onClose,
  onEdit,
  onUpdateStatus,
  onDelete,
}: ReservationDetailModalProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    setConfirmingDelete(false);
  }, [reservation]);

  useEffect(() => {
    if (!reservation) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [reservation, onClose]);

  if (!reservation) return null;

  const nights = calculateNights(reservation.checkIn, reservation.checkOut);
  const total = calculateReservationTotal(room, reservation.checkIn, reservation.checkOut);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-teal-800">
              Reservado · {STATUS_LABELS[reservation.status]}
            </p>
            <h2
              id="detail-modal-title"
              className="font-display text-lg font-bold text-slate-900 mt-0.5"
            >
              {reservation.guestName}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {room?.name ?? `Quarto ${reservation.roomId}`} · {room?.category ?? ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes da reserva"
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-sm">
          <dl className="grid grid-cols-2 gap-3 text-xs sm:text-sm">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <dt className="text-xs text-slate-500">Check-in</dt>
              <dd className="font-semibold text-slate-900 mt-0.5 tabular-nums">
                {formatDayMonthPt(reservation.checkIn)}
              </dd>
              <dd className="text-xs text-slate-500">
                {formatWeekdayPt(reservation.checkIn)}
              </dd>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <dt className="text-xs text-slate-500">Check-out</dt>
              <dd className="font-semibold text-slate-900 mt-0.5 tabular-nums">
                {formatDayMonthPt(reservation.checkOut)}
              </dd>
              <dd className="text-xs text-slate-500">
                {formatWeekdayPt(reservation.checkOut)}
              </dd>
            </div>
          </dl>

          <div className="space-y-2 border-t border-slate-100 pt-3">
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Contato</span>
              <span className="font-medium text-slate-900 tabular-nums">
                {reservation.guestPhone}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Hóspedes</span>
              <span className="font-medium text-slate-900 tabular-nums">
                {reservation.guestsCount}{' '}
                {reservation.guestsCount === 1 ? 'pessoa' : 'pessoas'}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Total ({nights} {nights === 1 ? 'diária' : 'diárias'})</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">
                {formatCurrencyBrl(total)}
              </span>
            </div>
          </div>

          {reservation.notes && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 leading-relaxed">
              {reservation.notes}
            </div>
          )}

          {/* Quick Status Actions */}
          <div className="pt-2 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-600 mb-2">
              Atualizar situação
            </p>
            <div className="grid grid-cols-2 gap-2">
              {reservation.status !== 'confirmed' && (
                <button
                  type="button"
                  onClick={() => onUpdateStatus(reservation.id, 'confirmed')}
                  className="px-3 py-2 text-xs font-semibold text-sky-900 bg-sky-50 border border-sky-200 hover:bg-sky-100 rounded-lg transition-colors cursor-pointer"
                >
                  Marcar Confirmada
                </button>
              )}
              {reservation.status !== 'checked_in' && (
                <button
                  type="button"
                  onClick={() => onUpdateStatus(reservation.id, 'checked_in')}
                  className="px-3 py-2 text-xs font-semibold text-teal-900 bg-teal-50 border border-teal-200 hover:bg-teal-100 rounded-lg transition-colors cursor-pointer"
                >
                  Registrar Check-in
                </button>
              )}
              {reservation.status !== 'checked_out' && (
                <button
                  type="button"
                  onClick={() => onUpdateStatus(reservation.id, 'checked_out')}
                  className="px-3 py-2 text-xs font-semibold text-slate-800 bg-slate-100 border border-slate-200 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Registrar Check-out
                </button>
              )}
              {reservation.status !== 'pending' && (
                <button
                  type="button"
                  onClick={() => onUpdateStatus(reservation.id, 'pending')}
                  className="px-3 py-2 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 hover:bg-amber-100 rounded-lg transition-colors cursor-pointer"
                >
                  Mover para Pré-reserva
                </button>
              )}
            </div>
          </div>

          {/* Edit / Cancel Footer */}
          {confirmingDelete ? (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg flex flex-col gap-2.5">
              <p className="text-xs font-medium text-rose-900">
                Deseja cancelar e remover a reserva de {reservation.guestName}? As datas voltarão a ficar disponíveis.
              </p>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
                >
                  Manter Reserva
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(reservation.id)}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-md cursor-pointer"
                >
                  Confirmar Cancelamento
                </button>
              </div>
            </div>
          ) : (
            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>Cancelar Reserva</span>
              </button>

              <button
                type="button"
                onClick={() => onEdit(reservation)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Editar Dados</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
