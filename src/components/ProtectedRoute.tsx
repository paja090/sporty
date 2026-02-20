import { Navigate } from 'react-router-dom';
import { useAuth } from '../providers/AuthProvider';

export const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="card">Loading...</div>;
  if (!user) return <Navigate to="/auth" replace />;
  return children;
};
