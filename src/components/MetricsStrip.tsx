import type { DailyMetrics } from '../types/reservation';

interface MetricsStripProps {
  metrics: DailyMetrics;
  referenceLabel: string;
}

export function MetricsStrip({ metrics, referenceLabel }: MetricsStripProps) {
  return (
    <section
      aria-label="Resumo operacional de hoje"
      className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="bg-white px-4 py-3.5 sm:px-5 sm:py-4">
        <p className="text-xs font-medium text-slate-500">Ocupação · {referenceLabel}</p>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">
            {metrics.occupiedRooms}/{metrics.totalRooms}
          </span>
          <span className="text-xs font-medium text-slate-600 tabular-nums">
            {metrics.occupancyRate}% ocupado
          </span>
        </div>
      </div>

      <div className="bg-white px-4 py-3.5 sm:px-5 sm:py-4">
        <p className="text-xs font-medium text-slate-500">Quartos Disponíveis</p>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-display text-2xl font-bold text-teal-700 tabular-nums">
            {metrics.availableRooms}
          </span>
          <span className="text-xs text-slate-600">livres para reserva</span>
        </div>
      </div>

      <div className="bg-white px-4 py-3.5 sm:px-5 sm:py-4">
        <p className="text-xs font-medium text-slate-500">Check-ins Previstos</p>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">
            {metrics.checkInsToday}
          </span>
          <span className="text-xs text-slate-600">
            {metrics.checkOutsToday} saídas hoje
          </span>
        </div>
      </div>

      <div className="bg-white px-4 py-3.5 sm:px-5 sm:py-4">
        <p className="text-xs font-medium text-slate-500">Pré-reservas Pendentes</p>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-display text-2xl font-bold text-amber-700 tabular-nums">
            {metrics.pendingReservations}
          </span>
          <span className="text-xs text-slate-600">aguardando confirmação</span>
        </div>
      </div>
    </section>
  );
}
