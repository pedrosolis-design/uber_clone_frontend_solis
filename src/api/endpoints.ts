import { api } from './client';
import type {
  CreateTripRequest,
  LoginRequest,
  RateTripRequest,
  RegisterRequest,
  Trip,
  User,
} from '../types';

export const authApi = {
  login: (body: LoginRequest) => api.post<{ token: string }>('/auth/login', body),
  register: (body: RegisterRequest) => api.post<{ token: string }>('/auth/register', body),
};

export const userApi = {
  me: () => api.get<User>('/users/me'),
  availableDrivers: () => api.get<User[]>('/drivers/available'),
};

export const tripApi = {
  create: (body: CreateTripRequest) => api.post<Trip>('/trips', body),
  myTrips: () => api.get<Trip[]>('/trips'),
  pending: () => api.get<Trip[]>('/trips/pending'),
  myAsDriver: () => api.get<Trip[]>('/trips/my'),
  detail: (id: number) => api.get<Trip>(`/trips/${id}`),
  accept: (id: number) => api.patch<Trip>(`/trips/${id}/accept`),
  complete: (id: number) => api.patch<Trip>(`/trips/${id}/complete`),
  rate: (id: number, body: RateTripRequest) => api.post<Trip>(`/trips/${id}/rate`, body),
};
