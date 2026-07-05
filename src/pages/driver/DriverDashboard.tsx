import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { tripApi } from '../../api/endpoints';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { TripCard } from '../../components/TripCard';
import { formatRating } from '../../utils/format';
import type { Trip } from '../../types';

export function DriverDashboard() {
  const { user, refreshUser } = useAuth();
  const [pending, setPending] = useState<Trip[] | null>(null);
  const [mine, setMine] = useState<Trip[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [acceptingId, setAcceptingId] = useState<number | null>(null);
  const navigate = useNavigate();

  const loadAll = useCallback(async () => {
    try {
      const [pendingRes, mineRes] = await Promise.all([tripApi.pending(), tripApi.myAsDriver()]);
      setPending(pendingRes.data);
      setMine(mineRes.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const activeTrip = mine?.find((t) => t.status === 'IN_PROGRESS') ?? null;
  const completedCount = mine?.filter((t) => t.status === 'COMPLETED').length ?? 0;

  async function handleAccept(id: number) {
    setAcceptingId(id);
    setError(null);
    try {
      await tripApi.accept(id);
      await refreshUser();
      navigate(`/trips/${id}`);
    } catch (err) {
      setError(extractErrorMessage(err));
      setAcceptingId(null);
      loadAll();
    }
  }

  return (
    <div className="stack" style={{ gap: 28 }}>
      <div className="stack" style={{ gap: 4 }}>
        <span className="eyebrow">Panel de conductor</span>
        <h1>Hola, {user?.firstName} 👋</h1>
      </div>

      <div className="stat-row">
        <div className="stat-box">
          <div className="stat-value mono">★ {user ? formatRating(user.rating) : '—'}</div>
          <div className="stat-label">Tu calificación</div>
        </div>
        <div className="stat-box">
          <div className="stat-value mono">{user?.available ? 'Sí' : 'No'}</div>
          <div className="stat-label">Disponible</div>
        </div>
        <div className="stat-box">
          <div className="stat-value mono">{completedCount}</div>
          <div className="stat-label">Completados</div>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {activeTrip && (
        <div className="stack">
          <div className="section-title">
            <h2>Viaje activo</h2>
          </div>
          <TripCard trip={activeTrip} perspective="DRIVER" />
        </div>
      )}

      <div className="stack">
        <div className="section-title">
          <h2>Viajes pendientes</h2>
        </div>

        {pending === null && !error && <p style={{ color: 'var(--text-dim)' }}>Cargando…</p>}

        {pending !== null && pending.length === 0 && (
          <div className="empty-state card">
            <h3>No hay viajes pendientes</h3>
            <p>Cuando un pasajero pida un viaje, aparecerá aquí.</p>
          </div>
        )}

        <div className="stack">
          {pending?.map((trip) => (
            <div key={trip.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ flex: 1 }}>
                <div className="trip-card-id mono" style={{ marginBottom: 6 }}>
                  Viaje #{trip.id}
                </div>
                <div style={{ fontSize: 14 }}>
                  <strong>{trip.pickupAddress}</strong>
                  <span style={{ color: 'var(--text-faint)' }}> → </span>
                  <strong>{trip.dropoffAddress}</strong>
                </div>
              </div>
              <button
                className="btn btn-primary"
                disabled={!user?.available || acceptingId === trip.id}
                onClick={() => handleAccept(trip.id)}
              >
                {acceptingId === trip.id && <span className="spinner" />}
                Aceptar
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
