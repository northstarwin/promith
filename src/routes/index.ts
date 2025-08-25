/**
 * Routes Module Exports
 * Central export point for all routing functionality
 */

export { default as AppRouter } from './AppRouter';
export { ROUTE_PATHS, type RoutePathType } from './constants';
export { type RouteConfig, type RouteGroup, type RouteConfigMap } from './types';
export { adminRoutes } from './admin.routes';
export { staffRoutes } from './staff.routes';
export { publicRoutes, onboardingRoutes, legacyRoutes, specialRoutes } from './public.routes';
