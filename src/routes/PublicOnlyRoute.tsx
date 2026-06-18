import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { isLoggedIn, isLoading } = useAuth();

  if (isLoading) return null;

  if (isLoggedIn) {
    return <Navigate to="/profile" replace />;
  }

  return <>{children}</>;
}
