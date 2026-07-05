import type { TripStatus } from '../types';

export function RouteLine({
  pickup,
  dropoff,
  status,
}: {
  pickup: string;
  dropoff: string;
  status: TripStatus;
}) {
  return (
    <div className="route-line">
      <div className="rail">
        <div className="dot pickup" />
        <div className={`segment ${status === 'IN_PROGRESS' ? 'active' : ''}`} />
        <div className="dot dropoff" />
      </div>
      <div className="addresses">
        <div>
          <div className="addr-label">Origen</div>
          <div className="addr-value">{pickup}</div>
        </div>
        <div>
          <div className="addr-label">Destino</div>
          <div className="addr-value">{dropoff}</div>
        </div>
      </div>
    </div>
  );
}
