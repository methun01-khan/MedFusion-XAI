import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Overview from './pages/Overview';
import PatientProfile from './pages/PatientProfile';
import NewAnalysis from './pages/NewAnalysis';
import Reports from './pages/Reports';
import ReportDetail from './pages/ReportDetail';
import DoctorDashboard from './pages/DoctorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Research from './pages/Research';

function AppShell({ children }: { children: React.ReactNode }) {
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <AppShell><Overview /></AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/profile"
            element={
              <ProtectedRoute roles={['patient', 'admin']}>
                <AppShell><PatientProfile /></AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/new"
            element={
              <ProtectedRoute roles={['patient', 'admin', 'doctor']}>
                <AppShell><NewAnalysis /></AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/reports"
            element={
              <ProtectedRoute>
                <AppShell><Reports /></AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/reports/:id"
            element={
              <ProtectedRoute>
                <AppShell><ReportDetail /></AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/doctor"
            element={
              <ProtectedRoute roles={['doctor', 'admin']}>
                <AppShell><DoctorDashboard /></AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <AppShell><AdminDashboard /></AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/research"
            element={
              <ProtectedRoute>
                <AppShell><Research /></AppShell>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
