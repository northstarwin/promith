/**
 * Public Route Configurations
 * Marketing pages, onboarding, and other public routes
 */

import { RouteConfig } from './types';
import { ROUTE_PATHS } from './constants';

// Import public pages
import Dashboard from "../pages/admin/Dashboard";
import StaffPINEntry from "../pages/StaffPINEntry";
import Home from "../pages/marketing/Home";
import Features from "../pages/marketing/Features";
import Pricing from "../pages/marketing/Pricing";
import Contact from "../pages/marketing/Contact";
import NewRestaurantOnboarding from "../pages/onboarding/NewRestaurantOnboarding";
import OnboardingWizardPage from "../pages/onboarding/OnboardingWizardPage";
import OnboardingSuccess from "../pages/onboarding/OnboardingSuccess";
import StaffSimple from "../pages/StaffSimple";
import SignUp from "../pages/SignUp";
import EPOS from "../pages/EPOS";
import NotFound from "../pages/NotFound";

export const publicRoutes: RouteConfig[] = [
  // Root Route - Redirect to PIN Entry
  {
    path: ROUTE_PATHS.ROOT,
    component: StaffPINEntry,
  },
  
  // PIN Entry Route
  {
    path: ROUTE_PATHS.PIN_ENTRY,
    component: StaffPINEntry,
  },
  
  // Marketing/Public Routes
  {
    path: ROUTE_PATHS.HOME,
    component: Home,
  },
  {
    path: ROUTE_PATHS.FEATURES,
    component: Features,
  },
  {
    path: ROUTE_PATHS.PRICING,
    component: Pricing,
  },
  {
    path: ROUTE_PATHS.CONTACT,
    component: Contact,
  },
];

export const onboardingRoutes: RouteConfig[] = [
  {
    path: ROUTE_PATHS.ONBOARDING.NEW_RESTAURANT,
    component: NewRestaurantOnboarding,
  },
  {
    path: ROUTE_PATHS.ONBOARDING.WIZARD,
    component: OnboardingWizardPage,
  },
  {
    path: ROUTE_PATHS.ONBOARDING.SUCCESS,
    component: OnboardingSuccess,
  },
];

export const legacyRoutes: RouteConfig[] = [
  // Main Dashboard Access
  {
    path: ROUTE_PATHS.DASHBOARD,
    component: Dashboard,
  },
  
  // Legacy EPOS Route
  {
    path: ROUTE_PATHS.EPOS,
    component: EPOS,
  },
  
  // Active Routes Only
  {
    path: ROUTE_PATHS.STAFF_SIMPLE,
    component: StaffSimple,
  },
  {
    path: ROUTE_PATHS.SIGNUP_OLD,
    component: SignUp,
  },
];

export const specialRoutes: RouteConfig[] = [
  // 404 Route
  {
    path: ROUTE_PATHS.NOT_FOUND,
    component: NotFound,
  },
];
