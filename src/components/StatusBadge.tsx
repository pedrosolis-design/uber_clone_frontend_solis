import type { TripStatus } from '../types';

const LABELS: Record<TripStatus, string> = {
  PENDING: 'Pendiente',
  IN_PROGRESS: 'En curso',
  COMPLETED: 'Completado',
};

const CLASSES: Record<TripStatus, string> = {
  PENDING: 'badge-pending',
  IN_PROGRESS: 'badge-progress',
  COMPLETED: 'badge-completed',
};

export function StatusBadge({ status }: { status: TripStatus }) {
  return <span className={`badge ${CLASSES[status]}`}>{LABELS[status]}</span>;
}
