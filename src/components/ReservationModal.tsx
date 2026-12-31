import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type {
  Reservation,
  ReservationStatus,
  Room,
} from '../types/reservation';
import {
  addDaysIso,
  calculateNights,
  calculateReservationTotal,
  formatCurrencyBrl,
  validateReservationInput,
} from '../utils/calendar';

interface ReservationModalProps {
  isOpen: boolean;
  rooms: Room[];
  existingReservations: Reservation[];
  editingReservation: Reservation | null;
  initialRoomId: number;
  initialCheckIn: string;
  onClose: () => void;
  onSave: (reservation: Reservation) => void;
}

export function ReservationModal({
  isOpen,
  rooms,
  existingReservations,
  editingReservation,
  initialRoomId,
  initialCheckIn,
  onClose,
  onSave,
}: ReservationModalProps) {
  const [roomId, setRoomId] = useState<number>(initialRoomId);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestsCount, setGuestsCount] = useState<number>(2);
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(addDaysIso(initialCheckIn, 1));
  const [status, setStatus] = useState<ReservationStatus>('confirmed');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    if (editingReservation) {
      setRoomId(editingReservation.roomId);
      setGuestName(editingReservation.guestName);
      setGuestPhone(editingReservation.guestPhone);
      setGuestEmail(editingReservation.guestEmail ?? '');
      setGuestsCount(editingReservation.guestsCount);
      setCheckIn(editingReservation.checkIn);
      setCheckOut(editingReservation.checkOut);
      setStatus(editingReservation.status);
      setNotes(editingReservation.notes ?? '');
    } else {
      setRoomId(initialRoomId);
      setGuestName('');
      setGuestPhone('');
      setGuestEmail('');
      const selectedRoom = rooms.find((r) => r.id === initialRoomId);
      setGuestsCount(Math.min(2, selectedRoom?.capacity ?? 2));
      setCheckIn(initialCheckIn);
      setCheckOut(addDaysIso(initialCheckIn, 1));
      setStatus('confirmed');
      setNotes('');
    }
  }, [isOpen, editingReservation, initialRoomId, initialCheckIn, rooms]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedRoom = rooms.find((r) => r.id === roomId);
  const nights = checkIn && checkOut ? calculateNights(checkIn, checkOut) : 0;
  const estimatedTotal = calculateReservationTotal(selectedRoom, checkIn, checkOut);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateReservationInput(existingReservations, {
      id: editingReservation?.id,
      roomId,
      guestName,
      guestPhone,
      checkIn,
      checkOut,
      guestsCount,
    });

    if (!validation.valid) {
      setErrorMsg(validation.error ?? 'Verifique os dados informados.');
      return;
    }

    const saved: Reservation = {
      id: editingReservation?.id ?? `res-${Date.now()}`,
      roomId,
      guestName: guestName.trim(),
      guestPhone: guestPhone.trim(),
      guestEmail: guestEmail.trim() || undefined,
      guestsCount,
      checkIn,
      checkOut,
      status,
      notes: notes.trim() || undefined,
      createdAt: editingReservation?.createdAt ?? new Date().toISOString(),
    };

    onSave(saved);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reservation-modal-title"
    >
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2
              id="reservation-modal-title"
              className="font-display text-base sm:text-lg font-bold text-slate-900"
            >
              {editingReservation ? 'Editar Reserva' : 'Nova Reserva'}
            </h2>
            <p className="text-xs text-slate-500">
              Pousada Pôr do Sol · Barra Nova
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de reserva"
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-5 space-y-4 overflow-y-auto">
          {errorMsg && (
            <div
              role="alert"
              className="p-3 text-xs sm:text-sm text-rose-900 bg-rose-50 border border-rose-200 rounded-lg"
            >
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="res-room"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Quarto (1 a 11)
              </label>
              <select
                id="res-room"
                value={roomId}
                onChange={(e) => {
                  const nextId = Number(e.target.value);
                  setRoomId(nextId);
                  const nextRoom = rooms.find((r) => r.id === nextId);
                  if (nextRoom && guestsCount > nextRoom.capacity) {
                    setGuestsCount(nextRoom.capacity);
                  }
                  setErrorMsg(null);
                }}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              >
                {rooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name} — {room.category} ({formatCurrencyBrl(room.dailyRate)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="res-status"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Status da Reserva
              </label>
              <select
                id="res-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ReservationStatus)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              >
                <option value="confirmed">Confirmada</option>
                <option value="pending">Pré-reserva</option>
                <option value="checked_in">Check-in (Hospedado)</option>
                <option value="checked_out">Check-out (Finalizada)</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="res-guest-name"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Nome do Hóspede *
            </label>
            <input
              id="res-guest-name"
              type="text"
              required
              value={guestName}
              onChange={(e) => {
                setGuestName(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Ex.: Ana Paula Oliveira"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="res-phone"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Telefone / WhatsApp *
              </label>
              <input
                id="res-phone"
                type="tel"
                required
                value={guestPhone}
                onChange={(e) => {
                  setGuestPhone(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="(85) 99999-0000"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
            </div>

            <div>
              <label
                htmlFor="res-guests-count"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Hóspedes (máx. {selectedRoom?.capacity ?? 2})
              </label>
              <input
                id="res-guests-count"
                type="number"
                min={1}
                max={selectedRoom?.capacity ?? 4}
                value={guestsCount}
                onChange={(e) => setGuestsCount(Number(e.target.value) || 1)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="res-checkin"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Data de Check-in *
              </label>
              <input
                id="res-checkin"
                type="date"
                required
                value={checkIn}
                onChange={(e) => {
                  const nextIn = e.target.value;
                  setCheckIn(nextIn);
                  if (nextIn && checkOut <= nextIn) {
                    setCheckOut(addDaysIso(nextIn, 1));
                  }
                  setErrorMsg(null);
                }}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
            </div>

            <div>
              <label
                htmlFor="res-checkout"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Data de Check-out *
              </label>
              <input
                id="res-checkout"
                type="date"
                required
                value={checkOut}
                onChange={(e) => {
                  setCheckOut(e.target.value);
                  setErrorMsg(null);
                }}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="res-notes"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Observações (opcional)
            </label>
            <textarea
              id="res-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Horário de chegada, sinal via Pix, preferências..."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            />
          </div>

          {/* Summary bar */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs sm:text-sm">
            <span className="text-slate-600 tabular-nums">
              {nights > 0
                ? `${nights} ${nights === 1 ? 'diária' : 'diárias'} · ${selectedRoom?.name ?? ''}`
                : 'Selecione um período válido'}
            </span>
            <span className="font-mono font-bold text-slate-900 tabular-nums">
              {formatCurrencyBrl(estimatedTotal)}
            </span>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
            >
              {editingReservation ? 'Salvar Alterações' : 'Confirmar Reserva'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
