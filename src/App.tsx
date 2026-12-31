import { useMemo, useState } from 'react';
import { CalendarGrid } from './components/CalendarGrid';
import { MetricsStrip } from './components/MetricsStrip';
import { ReservationDetailModal } from './components/ReservationDetailModal';
import { ReservationListView } from './components/ReservationListView';
import { ReservationModal } from './components/ReservationModal';
import { RoomsView } from './components/RoomsView';
import { TopBar, type ActiveView } from './components/TopBar';
import type { Reservation, ReservationStatus } from './types/reservation';
import {
  ROOMS,
  addDaysIso,
  calculateDailyMetrics,
  formatDayMonthPt,
  formatWeekdayPt,
  generateDayColumns,
  getTodayIso,
} from './utils/calendar';
import {
  loadReservations,
  resetToDemoReservations,
  saveReservations,
} from './utils/storage';

export default function App() {
  const todayIso = useMemo(() => getTodayIso(), []);
  const [reservations, setReservations] = useState<Reservation[]>(() =>
    loadReservations()
  );
  const [activeView, setActiveView] = useState<ActiveView>('calendar');

  // Start calendar 1 day before today so today and upcoming week are immediately visible
  const [startDate, setStartDate] = useState<string>(() =>
    addDaysIso(getTodayIso(), -1)
  );
  const [daysCount, setDaysCount] = useState<number>(14);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | ReservationStatus>('all');

  // Booking / Edit modal state
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [editingReservation, setEditingReservation] = useState<Reservation | null>(
    null
  );
  const [draftRoomId, setDraftRoomId] = useState<number>(1);
  const [draftCheckIn, setDraftCheckIn] = useState<string>(todayIso);

  // Detail modal state
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(
    null
  );

  const dayColumns = useMemo(
    () => generateDayColumns(startDate, daysCount, todayIso),
    [startDate, daysCount, todayIso]
  );

  const metrics = useMemo(
    () => calculateDailyMetrics(reservations, todayIso),
    [reservations, todayIso]
  );

  const updateReservations = (next: Reservation[]) => {
    setReservations(next);
    saveReservations(next);
  };

  const handleOpenNewReservation = (roomId: number = 1, checkInIso: string = todayIso) => {
    setEditingReservation(null);
    setDraftRoomId(roomId);
    setDraftCheckIn(checkInIso);
    setBookingModalOpen(true);
  };

  const handleSaveReservation = (saved: Reservation) => {
    const exists = reservations.some((r) => r.id === saved.id);
    const next = exists
      ? reservations.map((r) => (r.id === saved.id ? saved : r))
      : [...reservations, saved];
    updateReservations(next);
    setBookingModalOpen(false);
    setEditingReservation(null);
    if (selectedReservation?.id === saved.id) {
      setSelectedReservation(saved);
    }
  };

  const handleUpdateStatus = (
    reservationId: string,
    nextStatus: ReservationStatus
  ) => {
    const next = reservations.map((r) =>
      r.id === reservationId ? { ...r, status: nextStatus } : r
    );
    updateReservations(next);
    const updated = next.find((r) => r.id === reservationId) ?? null;
    setSelectedReservation(updated);
  };

  const handleDeleteReservation = (reservationId: string) => {
    const next = reservations.filter((r) => r.id !== reservationId);
    updateReservations(next);
    setSelectedReservation(null);
  };

  const handleResetDemo = () => {
    const fresh = resetToDemoReservations();
    setReservations(fresh);
    setSelectedReservation(null);
  };

  const todayFormatted = `${formatDayMonthPt(todayIso)} · ${formatWeekdayPt(todayIso)}`;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-slate-900">
      <TopBar
        activeView={activeView}
        onChangeView={setActiveView}
        onNewReservation={() => handleOpenNewReservation(1, todayIso)}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-5">
        {/* Workspace Header + Mobile View Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Barra Nova · {todayFormatted}
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mt-0.5 text-balance">
              Gerenciamento de Reservas
            </h1>
          </div>

          {/* Mobile segmented view switcher (keeps sticky TopBar <= 15% mobile height) */}
          <div
            role="tablist"
            aria-label="Alternar visualização"
            className="flex md:hidden items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start"
          >
            {(
              [
                { id: 'calendar', label: 'Calendário' },
                { id: 'rooms', label: 'Quartos' },
                { id: 'list', label: 'Reservas' },
              ] as const
            ).map((tab) => {
              const active = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveView(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <MetricsStrip metrics={metrics} referenceLabel={formatDayMonthPt(todayIso)} />

        {activeView === 'calendar' && (
          <CalendarGrid
            rooms={ROOMS}
            days={dayColumns}
            reservations={reservations}
            startDate={startDate}
            daysCount={daysCount}
            searchQuery={searchQuery}
            statusFilter={statusFilter}
            onChangeStartDate={setStartDate}
            onShiftDays={(delta) => setStartDate((prev) => addDaysIso(prev, delta))}
            onJumpToday={() => setStartDate(addDaysIso(todayIso, -1))}
            onChangeDaysCount={setDaysCount}
            onChangeSearch={setSearchQuery}
            onChangeStatusFilter={setStatusFilter}
            onSelectAvailableCell={(roomId, isoDate) =>
              handleOpenNewReservation(roomId, isoDate)
            }
            onSelectReservation={(res) => setSelectedReservation(res)}
          />
        )}

        {activeView === 'rooms' && (
          <RoomsView
            rooms={ROOMS}
            reservations={reservations}
            todayIso={todayIso}
            onReserveRoom={(roomId, isoDate) =>
              handleOpenNewReservation(roomId, isoDate)
            }
            onSelectReservation={(res) => setSelectedReservation(res)}
          />
        )}

        {activeView === 'list' && (
          <ReservationListView
            rooms={ROOMS}
            reservations={reservations}
            searchQuery={searchQuery}
            statusFilter={statusFilter}
            onChangeSearch={setSearchQuery}
            onChangeStatusFilter={setStatusFilter}
            onSelectReservation={(res) => setSelectedReservation(res)}
            onNewReservation={() => handleOpenNewReservation(1, todayIso)}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>Pousada Pôr do Sol · Barra Nova · Quartos 1 a 11</span>
          <button
            type="button"
            onClick={handleResetDemo}
            className="text-slate-600 hover:text-slate-900 underline underline-offset-2 cursor-pointer"
          >
            Restaurar reservas iniciais
          </button>
        </div>
      </footer>

      <ReservationModal
        isOpen={bookingModalOpen}
        rooms={ROOMS}
        existingReservations={reservations}
        editingReservation={editingReservation}
        initialRoomId={draftRoomId}
        initialCheckIn={draftCheckIn}
        onClose={() => {
          setBookingModalOpen(false);
          setEditingReservation(null);
        }}
        onSave={handleSaveReservation}
      />

      <ReservationDetailModal
        reservation={selectedReservation}
        room={
          selectedReservation
            ? ROOMS.find((r) => r.id === selectedReservation.roomId)
            : undefined
        }
        onClose={() => setSelectedReservation(null)}
        onEdit={(res) => {
          setSelectedReservation(null);
          setEditingReservation(res);
          setBookingModalOpen(true);
        }}
        onUpdateStatus={handleUpdateStatus}
        onDelete={handleDeleteReservation}
      />
    </div>
  );
}
