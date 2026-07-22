import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// If allowedRoles is omitted, any authenticated user can access the route.
// If it's provided, the user's role must be included in the list.
const ProtectedRoute = ({ allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  if (!user) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
