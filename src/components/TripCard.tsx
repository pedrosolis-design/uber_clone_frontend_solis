import { Link } from 'react-router-dom';
import type { Trip } from '../types';
import { StatusBadge } from './StatusBadge';
import { initials } from '../utils/format';

export function TripCard({ trip, perspective }: { trip: Trip; perspective: 'PASSENGER' | 'DRIVER' }) {
  const counterpart = perspective === 'PASSENGER' ? trip.driver : trip.passenger;

  return (
    <Link to={`/trips/${trip.id}`} className="trip-card">
      <div className="trip-card-header">
        <span className="trip-card-id mono">Viaje #{trip.id}</span>
        <StatusBadge status={trip.status} />
      </div>
      <div className="stack" style={{ gap: 10 }}>
        <div style={{ fontSize: 14 }}>
          <strong>{trip.pickupAddress}</strong>
          <span style={{ color: 'var(--text-faint)' }}> → </span>
          <strong>{trip.dropoffAddress}</strong>
        </div>
      </div>
      <div className="trip-card-footer">
        <div className="person-row">
          <div className="avatar">{counterpart ? initials(counterpart.firstName, counterpart.lastName) : '?'}</div>
          <span>
            {counterpart
              ? `${counterpart.firstName} ${counterpart.lastName}`
              : perspective === 'PASSENGER'
                ? 'Buscando conductor…'
                : 'Sin pasajero'}
          </span>
        </div>
        {trip.passengerRating && (
          <span className="mono" style={{ color: 'var(--accent)' }}>
            ★ {trip.passengerRating}
          </span>
        )}
      </div>
    </Link>
  );
}
