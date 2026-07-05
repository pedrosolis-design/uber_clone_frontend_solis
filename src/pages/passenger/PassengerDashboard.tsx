import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { tripApi } from '../../api/endpoints';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { TripCard } from '../../components/TripCard';
import type { Trip } from '../../types';

export function PassengerDashboard() {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    tripApi
      .myTrips()
      .then(({ data }) => setTrips(data))
      .catch((err) => setError(extractErrorMessage(err)));
  }, []);

  const active = trips?.filter((t) => t.status !== 'COMPLETED') ?? [];
  const recent = trips?.slice(0, 5) ?? [];

  return (
    <div className="stack" style={{ gap: 28 }}>
      <div className="stack" style={{ gap: 4 }}>
        <span className="eyebrow">Bienvenida</span>
        <h1>Hola, {user?.firstName} 👋</h1>
      </div>

      <div className="stat-row">
        <div className="stat-box">
          <div className="stat-value mono">{trips?.length ?? '—'}</div>
          <div className="stat-label">Viajes totales</div>
        </div>
        <div className="stat-box">
          <div className="stat-value mono">{active.length}</div>
          <div className="stat-label">Viajes activos</div>
        </div>
      </div>

      <Link to="/passenger/request" className="btn btn-primary btn-block">
        + Pedir un viaje
      </Link>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="stack">
        <div className="section-title">
          <h2>Mis viajes</h2>
          <Link to="/history" style={{ fontSize: 13, color: 'var(--text-dim)' }}>
            Ver historial completo →
          </Link>
        </div>

        {trips === null && !error && <p style={{ color: 'var(--text-dim)' }}>Cargando…</p>}

        {trips !== null && trips.length === 0 && (
          <div className="empty-state card">
            <h3>Aún no tienes viajes</h3>
            <p>Pide tu primer viaje para empezar a moverte por la ciudad.</p>
          </div>
        )}

        <div className="stack">
          {recent.map((trip) => (
            <TripCard key={trip.id} trip={trip} perspective="PASSENGER" />
          ))}
        </div>
      </div>
    </div>
  );
}
