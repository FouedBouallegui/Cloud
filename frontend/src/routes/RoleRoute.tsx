import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import type { Role } from '../types';

export function RoleRoute({ roles }: { roles: Role[] }) {
  const user = useAuthStore((state) => state.user);
  return user && roles.includes(user.role) ? <Outlet /> : <Navigate to="/dashboard" replace />;
}
