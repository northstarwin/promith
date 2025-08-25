/**
 * Admin Route Configurations
 * All admin-related routes for restaurant management
 */

import { RouteConfig } from './types';
import { ROUTE_PATHS } from './constants';

// Import admin pages
import Dashboard from "../pages/admin/Dashboard";
import AdminDashboard from "../pages/AdminDashboard";
import InventoryManagement from "../pages/admin/InventoryManagement";
import Analytics from "../pages/Analytics";
import TableTurnover from "../pages/TableTurnover";
import Staff from "../pages/Staff";
import StaffDetails from "../pages/StaffDetails";
import Schedule from "../pages/Schedule";
import Settings from "../pages/Settings";
import DiscountManagement from "../pages/admin/DiscountManagement";
import EPOS from "../pages/EPOS";
import MenuManagement from "../pages/admin/MenuManagement";
import TaskManagement from "../pages/admin/TaskManagement";
import Inventory from "../pages/Inventory";
import NewInventoryManagement from "../pages/admin/NewInventoryManagement";

export const adminRoutes: RouteConfig[] = [
  {
    path: ROUTE_PATHS.ADMIN.BASE,
    component: Dashboard,
  },
  {
    path: ROUTE_PATHS.ADMIN.DASHBOARD,
    component: Dashboard,
  },
  {
    path: ROUTE_PATHS.ADMIN.INVENTORY,
    component: InventoryManagement,
  },
  {
    path: ROUTE_PATHS.ADMIN.INVENTORY_OLD,
    component: Inventory,
  },
  {
    path: ROUTE_PATHS.ADMIN.INVENTORY_NEW,
    component: NewInventoryManagement,
  },
  {
    path: ROUTE_PATHS.ADMIN.ANALYTICS,
    component: Analytics,
  },
  {
    path: ROUTE_PATHS.ADMIN.TABLE_TURNOVER,
    component: TableTurnover,
  },
  {
    path: ROUTE_PATHS.ADMIN.STAFF,
    component: Staff,
  },
  {
    path: ROUTE_PATHS.ADMIN.STAFF_DETAIL,
    component: StaffDetails,
  },
  {
    path: ROUTE_PATHS.ADMIN.SCHEDULE,
    component: Schedule,
  },
  {
    path: ROUTE_PATHS.ADMIN.SETTINGS,
    component: Settings,
  },
  {
    path: ROUTE_PATHS.ADMIN.DISCOUNTS,
    component: DiscountManagement,
  },
  {
    path: ROUTE_PATHS.ADMIN.EPOS,
    component: EPOS,
  },
  {
    path: ROUTE_PATHS.ADMIN.MENU,
    component: MenuManagement,
  },
  {
    path: ROUTE_PATHS.ADMIN.TASKS,
    component: TaskManagement,
  },
  {
    path: ROUTE_PATHS.ADMIN.INVENTORY_MANAGEMENT,
    component: InventoryManagement,
  },
  {
    path: ROUTE_PATHS.ADMIN.DASHBOARD_ALT,
    component: AdminDashboard,
  },
];
