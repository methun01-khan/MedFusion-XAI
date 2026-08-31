import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ReactNode } from 'react';

export default function ProtectedRoute({ children, roles }: { children: ReactNode; roles?: string[] }) {
  const { user, profile, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center paper-grain">
        <div className="text-sm text-[color:var(--color-ink-soft)] flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[color:var(--color-primary)] pulse-dot"></span> Initializing secure session…
        </div>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (roles && profile && !roles.includes(profile.role)) return <Navigate to="/app" replace />;
  return <>{children}</>;
}
