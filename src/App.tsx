import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedLayout } from './components/ProtectedLayout';
import { AuthPage } from './pages/AuthPage';
import { PassengerDashboard } from './pages/passenger/PassengerDashboard';
import { RequestTripPage } from './pages/passenger/RequestTripPage';
import { DriverDashboard } from './pages/driver/DriverDashboard';
import { TripDetailPage } from './pages/TripDetailPage';
import { HistoryPage } from './pages/HistoryPage';

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'PASSENGER' ? '/passenger' : '/driver'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<AuthPage />} />

        <Route element={<ProtectedLayout />}>
          <Route path="/passenger" element={<PassengerDashboard />} />
          <Route path="/passenger/request" element={<RequestTripPage />} />
          <Route path="/driver" element={<DriverDashboard />} />
          <Route path="/trips/:id" element={<TripDetailPage />} />
          <Route path="/history" element={<HistoryPage />} />
        </Route>

        <Route path="/" element={<HomeRedirect />} />
        <Route path="*" element={<HomeRedirect />} />
      </Routes>
    </AuthProvider>
  );
}
