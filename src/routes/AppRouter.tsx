/**
 * New Refactored AppRouter using Separated Route Configuration
 * Follows best practices with organized route definitions
 */

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Import route configurations
import { adminRoutes } from './admin.routes';
import { staffRoutes } from './staff.routes';
import { publicRoutes, onboardingRoutes, legacyRoutes, specialRoutes } from './public.routes';
import { ROUTE_PATHS } from './constants';
import { RouteConfig } from './types';
import ProtectedRoute from '@/components/ProtectedRoute';

/**
 * Helper function to render routes from configuration
 */
const renderRoutes = (routes: RouteConfig[]) => {
  return routes.map((route) => (
    <Route
      key={route.path}
      path={route.path}
      element={<route.component />}
    />
  ));
};

/**
 * Helper function to render protected routes
 */
const renderProtectedRoutes = (routes: RouteConfig[], allowedRoles: ('admin' | 'staff')[]) => {
  return routes.map((route) => (
    <Route
      key={route.path}
      path={route.path}
      element={
        <ProtectedRoute allowedRoles={allowedRoles}>
          <route.component />
        </ProtectedRoute>
      }
    />
  ));
};

const AppRouter: React.FC = () => {
  return (
    <Routes>
      {/* Public Routes (Marketing, PIN Entry, Root) */}
      {renderRoutes(publicRoutes)}
      
      {/* Onboarding Routes */}
      {renderRoutes(onboardingRoutes)}
      
      {/* Protected Admin Routes */}
      {renderProtectedRoutes(adminRoutes, ['admin'])}
      
      {/* Protected Staff Routes */}
      {renderProtectedRoutes(staffRoutes, ['staff'])}
      
      {/* Legacy Routes */}
      {renderRoutes(legacyRoutes)}
      
      {/* Redirect Routes */}
      <Route path={ROUTE_PATHS.STAFF.BASE} element={<Navigate to={ROUTE_PATHS.STAFF.DASHBOARD} replace />} />
      <Route path={ROUTE_PATHS.STAFF_DASHBOARD_OLD} element={<Navigate to={ROUTE_PATHS.STAFF.DASHBOARD} replace />} />
      
      {/* 404 Route - Must be last */}
      {renderRoutes(specialRoutes)}
    </Routes>
  );
};

export default AppRouter;
