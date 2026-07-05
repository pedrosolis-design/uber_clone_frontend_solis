import { useEffect, useState } from 'react';
import { tripApi } from '../api/endpoints';
import { extractErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { TripCard } from '../components/TripCard';
import type { Trip, TripStatus } from '../types';

type FilterValue = 'ALL' | TripStatus;

const FILTERS: { value: FilterValue; label: string }[] = [
  { value: 'ALL', label: 'Todos' },
  { value: 'PENDING', label: 'Pendientes' },
  { value: 'IN_PROGRESS', label: 'En curso' },
  { value: 'COMPLETED', label: 'Completados' },
];

export function HistoryPage() {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterValue>('ALL');

  useEffect(() => {
    if (!user) return;
    const request = user.role === 'PASSENGER' ? tripApi.myTrips() : tripApi.myAsDriver();
    request
      .then(({ data }) => setTrips(data))
      .catch((err) => setError(extractErrorMessage(err)));
  }, [user]);

  const filtered = trips?.filter((t) => filter === 'ALL' || t.status === filter) ?? [];

  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="stack" style={{ gap: 4 }}>
        <span className="eyebrow">Historial</span>
        <h1>Todos tus viajes</h1>
      </div>

      <div className="filter-tabs">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            className={`filter-tab ${filter === f.value ? 'active' : ''}`}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {trips === null && !error && <p style={{ color: 'var(--text-dim)' }}>Cargando…</p>}

      {trips !== null && filtered.length === 0 && (
        <div className="empty-state card">
          <h3>No hay viajes en este filtro</h3>
          <p>Prueba con otro estado.</p>
        </div>
      )}

      <div className="stack">
        {filtered.map((trip) => (
          <TripCard key={trip.id} trip={trip} perspective={user!.role} />
        ))}
      </div>
    </div>
  );
}
