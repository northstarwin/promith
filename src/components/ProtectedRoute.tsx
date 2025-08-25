import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/components/contexts/AuthContext';
import { toast } from '@/components/ui/sonner';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: ('admin' | 'staff')[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { userRole, isAuthenticated } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      toast.error("Please enter your PIN to access this area");
    } else if (userRole && !allowedRoles.includes(userRole)) {
      toast.error(`Access denied. This area is for ${allowedRoles.join(' or ')} only.`);
    }
  }, [isAuthenticated, userRole, allowedRoles]);

  // Not authenticated at all
  if (!isAuthenticated) {
    return <Navigate to="/pin" state={{ from: location }} replace />;
  }

  // Authenticated but wrong role
  if (userRole && !allowedRoles.includes(userRole)) {
    // Redirect to appropriate dashboard based on current role
    const redirectPath = userRole === 'admin' ? '/admin/dashboard' : '/staff/dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
