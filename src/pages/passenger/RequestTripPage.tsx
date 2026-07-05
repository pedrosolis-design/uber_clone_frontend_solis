import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { tripApi, userApi } from '../../api/endpoints';
import { extractErrorMessage } from '../../api/client';
import { initials, formatRating } from '../../utils/format';
import type { User } from '../../types';

export function RequestTripPage() {
  const [drivers, setDrivers] = useState<User[] | null>(null);
  const [pickupAddress, setPickup] = useState('');
  const [dropoffAddress, setDropoff] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    userApi
      .availableDrivers()
      .then(({ data }) => setDrivers(data))
      .catch((err) => setError(extractErrorMessage(err)));
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const { data } = await tripApi.create({ pickupAddress, dropoffAddress });
      navigate(`/trips/${data.id}`, { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <div className="stack" style={{ gap: 28 }}>
      <div className="stack" style={{ gap: 4 }}>
        <span className="eyebrow">Nuevo viaje</span>
        <h1>¿A dónde vamos?</h1>
      </div>

      <div className="stack">
        <div className="section-title">
          <h2>Conductores disponibles</h2>
        </div>
        {drivers === null && <p style={{ color: 'var(--text-dim)' }}>Cargando…</p>}
        {drivers !== null && drivers.length === 0 && (
          <div className="card empty-state">
            <h3>No hay conductores disponibles</h3>
            <p>Puedes intentar pedir el viaje de todas formas; se asignará cuando alguno acepte.</p>
          </div>
        )}
        {drivers && drivers.length > 0 && (
          <div className="stack" style={{ gap: 10 }}>
            {drivers.map((d) => (
              <div key={d.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14 }}>
                <div className="avatar">{initials(d.firstName, d.lastName)}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>
                    {d.firstName} {d.lastName}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>★ {formatRating(d.rating)}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="card stack">
        <div className="field">
          <label htmlFor="pickup">Origen</label>
          <input
            id="pickup"
            value={pickupAddress}
            onChange={(e) => setPickup(e.target.value)}
            placeholder="Av. Javier Prado 100"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="dropoff">Destino</label>
          <input
            id="dropoff"
            value={dropoffAddress}
            onChange={(e) => setDropoff(e.target.value)}
            placeholder="Miraflores, Lima"
            required
          />
        </div>
        {error && <div className="alert alert-danger">{error}</div>}
        <button className="btn btn-primary btn-block" disabled={submitting} type="submit">
          {submitting && <span className="spinner" />}
          Confirmar viaje
        </button>
      </form>
    </div>
  );
}
