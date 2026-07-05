import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { tripApi } from '../api/endpoints';
import { extractErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { RouteLine } from '../components/RouteLine';
import { StatusBadge } from '../components/StatusBadge';
import { StarRatingInput } from '../components/StarRatingInput';
import { initials, formatDateTime, formatRating } from '../utils/format';
import type { Trip } from '../types';

const POLL_MS = 4000;

export function TripDetailPage() {
  const { id } = useParams<{ id: string }>();
  const tripId = Number(id);
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await tripApi.detail(tripId);
      setTrip(data);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }, [tripId]);

  useEffect(() => {
    load();
  }, [load]);

  const shouldPoll = trip && (trip.status === 'PENDING' || trip.status === 'IN_PROGRESS');
  const pollRef = useRef(load);
  pollRef.current = load;

  useEffect(() => {
    if (!shouldPoll) return;
    const interval = setInterval(() => pollRef.current(), POLL_MS);
    return () => clearInterval(interval);
  }, [shouldPoll]);

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  if (!trip || !user) {
    return <p style={{ color: 'var(--text-dim)' }}>Cargando…</p>;
  }

  const isPassenger = user.role === 'PASSENGER' && trip.passenger.id === user.id;
  const isDriver = user.role === 'DRIVER' && trip.driver?.id === user.id;
  const counterpart = isPassenger ? trip.driver : trip.passenger;

  async function handleComplete() {
    setBusy(true);
    setActionError(null);
    try {
      await tripApi.complete(tripId);
      await refreshUser();
      await load();
    } catch (err) {
      setActionError(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleRate(e: React.FormEvent) {
    e.preventDefault();
    if (rating < 1) {
      setActionError('Elige de 1 a 5 estrellas.');
      return;
    }
    setBusy(true);
    setActionError(null);
    try {
      await tripApi.rate(tripId, { rating, comment: comment.trim() || undefined });
      await load();
    } catch (err) {
      setActionError(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack" style={{ gap: 24 }}>
      <button
        onClick={() => navigate(-1)}
        className="btn btn-ghost"
        style={{ alignSelf: 'flex-start', padding: '6px 12px', fontSize: 12 }}
      >
        ← Volver
      </button>

      <div className="stack" style={{ gap: 4 }}>
        <div className="section-title">
          <span className="eyebrow">Viaje #{trip.id}</span>
          <StatusBadge status={trip.status} />
        </div>
        <h1>Detalle del viaje</h1>
      </div>

      <div className="card">
        <RouteLine pickup={trip.pickupAddress} dropoff={trip.dropoffAddress} status={trip.status} />
      </div>

      <div className="card stack" style={{ gap: 10 }}>
        <span className="eyebrow">{isPassenger ? 'Conductor' : 'Pasajero'}</span>
        {counterpart ? (
          <div className="person-row">
            <div className="avatar">{initials(counterpart.firstName, counterpart.lastName)}</div>
            <div>
              <div style={{ fontWeight: 600 }}>
                {counterpart.firstName} {counterpart.lastName}
              </div>
              {isPassenger && (
                <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>★ {formatRating(counterpart.rating)}</div>
              )}
            </div>
          </div>
        ) : (
          <p style={{ color: 'var(--text-dim)' }}>Buscando conductor…</p>
        )}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Solicitado
          </div>
          <div className="mono" style={{ fontSize: 13 }}>
            {formatDateTime(trip.requestedAt)}
          </div>
        </div>
        <div className="card">
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            {trip.status === 'COMPLETED' ? 'Completado' : 'Aceptado'}
          </div>
          <div className="mono" style={{ fontSize: 13 }}>
            {formatDateTime(trip.status === 'COMPLETED' ? trip.completedAt : trip.acceptedAt)}
          </div>
        </div>
      </div>

      {actionError && <div className="alert alert-danger">{actionError}</div>}

      {isDriver && trip.status === 'IN_PROGRESS' && (
        <button className="btn btn-primary btn-block" onClick={handleComplete} disabled={busy}>
          {busy && <span className="spinner" />}
          Completar viaje
        </button>
      )}

      {isPassenger && trip.status === 'COMPLETED' && trip.passengerRating === null && (
        <form onSubmit={handleRate} className="card stack">
          <h3 style={{ fontSize: 15 }}>Califica tu viaje</h3>
          <StarRatingInput value={rating} onChange={setRating} />
          <div className="field">
            <label htmlFor="comment">Comentario (opcional)</label>
            <textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="¿Cómo estuvo el viaje?"
            />
          </div>
          <button className="btn btn-primary btn-block" disabled={busy} type="submit">
            {busy && <span className="spinner" />}
            Enviar calificación
          </button>
        </form>
      )}

      {isPassenger && trip.status === 'COMPLETED' && trip.passengerRating !== null && (
        <div className="card stack" style={{ gap: 6 }}>
          <span className="eyebrow">Tu calificación</span>
          <div style={{ fontSize: 20, color: 'var(--accent)' }}>{'★'.repeat(trip.passengerRating)}</div>
          {trip.ratingComment && <p style={{ color: 'var(--text-dim)', fontSize: 13 }}>{trip.ratingComment}</p>}
        </div>
      )}

      {trip.status === 'COMPLETED' && isDriver && (
        <div className="alert alert-success">
          Viaje completado {trip.passengerRating ? `— calificado con ${trip.passengerRating} ★` : '— esperando calificación del pasajero'}.
        </div>
      )}
    </div>
  );
}
