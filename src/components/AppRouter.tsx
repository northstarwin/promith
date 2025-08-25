import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
// import Layout from './layout/Layout'; // Removed unused import to fix error

// Import pages - Direct access to all features
import Index from "../pages/Index";
import NotFound from "../pages/NotFound";
import Dashboard from "../pages/admin/Dashboard";
import AdminDashboard from "../pages/AdminDashboard";
import Inventory from "../pages/Inventory";
import Analytics from "../pages/Analytics";
import TableTurnover from "../pages/TableTurnover";
import Staff from "../pages/Staff";
import StaffDetails from "../pages/StaffDetails";
import Schedule from "../pages/Schedule";
import Settings from "../pages/Settings";
import EPOS from "../pages/EPOS";
import StaffDashboard from "../pages/StaffDashboard";
import StaffSettings from "../pages/StaffSettings";
import StaffTasksPage from "../pages/StaffTasksPage";
import StaffLeaveRequest from "../pages/StaffLeaveRequest";
import MenuManagement from "../pages/admin/MenuManagement";
import TaskManagement from "../pages/admin/TaskManagement";
import InventoryManagement from "../pages/admin/InventoryManagement";
import DiscountManagement from "../pages/admin/DiscountManagement";
import StaffSimple from "../pages/StaffSimple";
import SignUp from "../pages/SignUp";
import StaffPINEntry from "../pages/StaffPINEntry";
// Marketing Pages
import Home from "../pages/marketing/Home";
import Features from "../pages/marketing/Features";
import Pricing from "../pages/marketing/Pricing";
import Contact from "../pages/marketing/Contact";
import MainDashboard from "../pages/Dashboard";
import NewRestaurantOnboarding from "../pages/onboarding/NewRestaurantOnboarding";
import OnboardingWizardPage from "../pages/onboarding/OnboardingWizardPage";
import OnboardingSuccess from "../pages/onboarding/OnboardingSuccess";

const AppRouter: React.FC = () => {
  return (
    <Routes>
      {/* Root Route - Direct to Full Admin Dashboard (already has Layout) */}
      <Route path="/" element={<Dashboard />} />
      
      {/* PIN Entry Route (Optional - for staff PIN entry) */}
      <Route path="/pin" element={<StaffPINEntry />} />
      
      {/* Marketing/Public Routes */}
      <Route path="/home" element={<Home />} />
      <Route path="/features" element={<Features />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/contact" element={<Contact />} />

      {/* Onboarding Routes (No Auth Required) */}
      <Route path="/onboarding/new-restaurant" element={<NewRestaurantOnboarding />} />
      <Route path="/onboarding/wizard" element={<OnboardingWizardPage />} />
      <Route path="/onboarding/success" element={<OnboardingSuccess />} />

      {/* Main Application Routes - With Layout (Sidebar + Header) */}
      {/* Admin Routes */}
      <Route path="/admin" element={<Dashboard />} />
      <Route path="/admin/dashboard" element={<Dashboard />} />
      <Route path="/admin/inventory" element={<InventoryManagement />} />
      <Route path="/admin/inventory-old" element={<Inventory />} />
      <Route path="/admin/analytics" element={<Analytics />} />
      <Route path="/admin/table-turnover" element={<TableTurnover />} />
      <Route path="/admin/staff" element={<Staff />} />
      <Route path="/staff" element={<Navigate to="/staff/dashboard" replace />} />
      <Route path="/admin/staff/:id" element={<StaffDetails />} />
      <Route path="/admin/schedule" element={<Schedule />} />
      <Route path="/admin/settings" element={<Settings />} />
      <Route path="/admin/discounts" element={<DiscountManagement />} />
      <Route path="/admin/epos" element={<EPOS />} />
      <Route path="/epos" element={<EPOS />} />
      <Route path="/admin/menu" element={<MenuManagement />} />
      <Route path="/admin/tasks" element={<TaskManagement />} />
      <Route path="/admin/inventory-management" element={<InventoryManagement />} />

      {/* Staff Dashboard Routes - Check if they have Layout */}
      <Route path="/staff/dashboard" element={<StaffDashboard />} />
      <Route path="/staff/inventory" element={<Inventory />} />
      <Route path="/staff/settings" element={<StaffSettings />} />
      <Route path="/staff/tasks" element={<StaffTasksPage />} />
      <Route path="/staff/leave-request" element={<StaffLeaveRequest />} />

      {/* Redirect old staff route to new structure */}
      <Route path="/staff-dashboard" element={<Navigate to="/staff/dashboard" replace />} />

      {/* Main Dashboard Access */}
      <Route path="/dashboard" element={<Dashboard />} />

      {/* Active Routes Only */}
      <Route path="/staff-simple" element={<StaffSimple />} />
      <Route path="/signup-old" element={<SignUp />} />
      <Route path="/admin/dashboard-alt" element={<AdminDashboard />} />

      {/* 404 Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRouter;
