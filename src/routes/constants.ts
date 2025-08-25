/**
 * Route Constants for Promith Restaurant Management System
 * Centralized route definitions to prevent typos and improve maintainability
 */

export const ROUTE_PATHS = {
  // Root Routes
  ROOT: '/',
  PIN_ENTRY: '/pin',
  
  // Marketing/Public Routes
  HOME: '/home',
  FEATURES: '/features',
  PRICING: '/pricing',
  CONTACT: '/contact',
  
  // Onboarding Routes
  ONBOARDING: {
    NEW_RESTAURANT: '/onboarding/new-restaurant',
    WIZARD: '/onboarding/wizard',
    SUCCESS: '/onboarding/success',
  },
  
  // Admin Routes
  ADMIN: {
    BASE: '/admin',
    DASHBOARD: '/admin/dashboard',
    INVENTORY: '/admin/inventory',
    INVENTORY_OLD: '/admin/inventory-old',
    ANALYTICS: '/admin/analytics',
    TABLE_TURNOVER: '/admin/table-turnover',
    STAFF: '/admin/staff',
    STAFF_DETAIL: '/admin/staff/:id',
    SCHEDULE: '/admin/schedule',
    SETTINGS: '/admin/settings',
    DISCOUNTS: '/admin/discounts',
    EPOS: '/admin/epos',
    MENU: '/admin/menu',
    TASKS: '/admin/tasks',
    INVENTORY_MANAGEMENT: '/admin/inventory-management',
    INVENTORY_NEW: '/admin/inventory-new',
    DASHBOARD_ALT: '/admin/dashboard-alt',
  },
  
  // Staff Routes
  STAFF: {
    BASE: '/staff',
    DASHBOARD: '/staff/dashboard',
    EPOS: '/staff/epos',
    INVENTORY: '/staff/inventory',
    SETTINGS: '/staff/settings',
    TASKS: '/staff/tasks',
    LEAVE_REQUEST: '/staff/leave-request',
  },
  
  // Legacy/Alternative Routes
  DASHBOARD: '/dashboard',
  EPOS: '/epos',
  STAFF_SIMPLE: '/staff-simple',
  SIGNUP_OLD: '/signup-old',
  STAFF_DASHBOARD_OLD: '/staff-dashboard',
  
  // Special Routes
  NOT_FOUND: '*',
} as const;

export type RoutePathType = typeof ROUTE_PATHS;
