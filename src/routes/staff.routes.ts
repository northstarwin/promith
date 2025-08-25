/**
 * Staff Route Configurations
 * All staff-related routes for staff dashboard and functionality
 */

import { RouteConfig } from './types';
import { ROUTE_PATHS } from './constants';

// Import staff pages
import StaffDashboard from "../pages/StaffDashboard";
import StaffSettings from "../pages/StaffSettings";
import StaffTasksPage from "../pages/StaffTasksPage";
import StaffLeaveRequest from "../pages/StaffLeaveRequest";
import Inventory from "../pages/Inventory";
import EPOS from "../pages/EPOS";

export const staffRoutes: RouteConfig[] = [
  {
    path: ROUTE_PATHS.STAFF.DASHBOARD,
    component: StaffDashboard,
  },
  {
    path: ROUTE_PATHS.STAFF.EPOS, // Use the constant
    component: EPOS,
  },
  {
    path: ROUTE_PATHS.STAFF.INVENTORY,
    component: Inventory,
  },
  {
    path: ROUTE_PATHS.STAFF.SETTINGS,
    component: StaffSettings,
  },
  {
    path: ROUTE_PATHS.STAFF.TASKS,
    component: StaffTasksPage,
  },
  {
    path: ROUTE_PATHS.STAFF.LEAVE_REQUEST,
    component: StaffLeaveRequest,
  },
 
];
