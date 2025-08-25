import logger from "@/components/utils/logger";

import { useState, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/components/lib/utils";
import {
  BarChart3,
  Calendar,
  ClipboardList,
  Home,
  Settings,
  Users,
  ShoppingBasket,
  ChefHat,
  Bell,
  Table,
  CreditCard,
  X,
  CheckSquare,
  MessageSquare,
  Tag,
  type LucideIcon
} from "lucide-react";
import { useIsMobile } from "@/components/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import { useSubscriptionAccess } from "@/components/hooks/useSubscriptionAccess";
import { type FeatureKey } from "@/data/subscriptionPlans";
import { isSubscriptionGatingEnabled, isDebugLoggingEnabled } from "@/data/featureFlags";

interface SidebarItemProps {
  icon: LucideIcon;
  title: string;
  to: string;
  isActive: boolean;
  hasNotification?: boolean;
}

interface MenuItem {
  icon: LucideIcon;
  title: string;
  to: string;
  roles: string[];
  hasNotification?: boolean;
  requiredFeature?: FeatureKey; // Feature required to access this menu item
}

const SidebarItem: React.FC<SidebarItemProps> = ({ icon: Icon, title, to, isActive, hasNotification }) => {
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 relative group text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 ${
        isActive 
          ? 'bg-muted/50 border border-border/50 shadow-sm font-medium text-gray-900 dark:text-gray-100' 
          : 'hover:bg-muted/30'
      }`}
    >
      <Icon size={18} />
      <span className="text-sm font-medium">{title}</span>
      {hasNotification && (
        <div className="absolute right-2 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-pink-300 dark:bg-pink-400" />
      )}
    </Link>
  );
};

interface SidebarProps {
  userRole: string;
  onCloseMobile?: () => void;
}

const Sidebar = ({ userRole, onCloseMobile }: SidebarProps) => {
  // Initialize component logging
  logger.setComponent("Sidebar");
  logger.info("Component initialized", "Sidebar");
  const location = useLocation();
  const isMobile = useIsMobile();
  const { hasFeatureAccess } = useSubscriptionAccess();

  logger.debug('Rendering sidebar', 'Sidebar', {
    userRole,
    directAccess: true
  });
  logger.debug('Current path', 'Sidebar', { path: location.pathname });

  // Direct access mode - no user authentication required
  const isActive = (path: string) => location.pathname === path;

  // Admin menu items with feature requirements
  const adminMenuItems: MenuItem[] = [
    { icon: Home, title: "Dashboard", to: "/admin", roles: ["admin", "manager"] },
    { icon: BarChart3, title: "Analytics", to: "/admin/analytics", roles: ["admin", "manager"], requiredFeature: "analytics" },
    { icon: ShoppingBasket, title: "Inventory", to: "/admin/inventory-new", hasNotification: true, roles: ["admin", "manager"], requiredFeature: "inventory" },
    { icon: Table, title: "Table Turnover", to: "/admin/table-turnover", roles: ["admin", "manager"], requiredFeature: "table-turnover-analytics" },
    { icon: CreditCard, title: "EPOS", to: "/admin/epos", roles: ["admin", "manager"], requiredFeature: "basic-epos" },
    { icon: ChefHat, title: "Menu", to: "/admin/menu", roles: ["admin", "manager"], requiredFeature: "menu-management" },
    { icon: Tag, title: "Discounts", to: "/admin/discounts", roles: ["admin", "manager"], requiredFeature: "advanced-promotions" },
    { icon: CheckSquare, title: "Tasks", to: "/admin/tasks", roles: ["admin", "manager"], requiredFeature: "task-management" },
    { icon: Bell, title: "Notifications", to: "/admin/notification-test", hasNotification: true, roles: ["admin", "manager"] },
    { icon: Users, title: "Staff", to: "/admin/staff", roles: ["admin", "manager"], requiredFeature: "staff-management" },
    { icon: Calendar, title: "Schedule", to: "/admin/schedule", roles: ["admin", "manager"], requiredFeature: "staff-scheduling" },
    { icon: Settings, title: "Settings", to: "/admin/settings", roles: ["admin", "manager"] },
  ];

  // Staff menu items (limited access) with feature requirements
  const staffMenuItems: MenuItem[] = [
    { icon: Home, title: "Dashboard", to: "/staff/dashboard", roles: ["staff", "waiter", "chef", "hostess", "bartender"] },
    { icon: CreditCard, title: "EPOS", to: "/staff/epos", roles: ["staff", "waiter", "chef", "hostess", "bartender"], requiredFeature: "basic-epos" },
    { icon: ShoppingBasket, title: "Inventory", to: "/staff/inventory", hasNotification: true, roles: ["staff", "waiter", "chef", "hostess", "bartender"], requiredFeature: "inventory" },
    { icon: ClipboardList, title: "Tasks", to: "/staff/tasks", roles: ["staff", "waiter", "chef", "hostess", "bartender"] },
    { icon: Settings, title: "Settings", to: "/staff/settings", roles: ["staff", "waiter", "chef", "hostess", "bartender"] },
  ];

  // Performance optimization: Memoize menu filtering
  const filterMenuItemsByAccess = useMemo(() => {
    return (items: MenuItem[]) => {
      const DEBUG_MENU = process.env.NODE_ENV === 'development' &&
        (typeof window !== 'undefined' && window.localStorage.getItem('menu_debug') !== 'false');

      // Debug menu filtering disabled for production

      const filteredItems = items.filter((item) => {
        // 🔓 TEMPORARY SUBSCRIPTION DISABLING
        // If subscription gating is disabled, show ALL menu items
        if (!isSubscriptionGatingEnabled()) {
          return true;
        }

        // 🔒 ORIGINAL SUBSCRIPTION LOGIC (Preserved for future re-enablement)
        // If no feature requirement, always show
        if (!item.requiredFeature) {
          logger.debug('Menu item has no feature requirement, showing', 'Sidebar', {
            title: item.title,
            to: item.to
          });
          return true;
        }

        // Check if user has access to the required feature
        const hasAccess = hasFeatureAccess(item.requiredFeature);

        logger.debug('Menu item feature access check', 'Sidebar', {
          title: item.title,
          to: item.to,
          requiredFeature: item.requiredFeature,
          hasAccess,
          directAccess: true
        });

        return hasAccess;
      });

      // Menu filtering completed

      return filteredItems;
    };
  }, [hasFeatureAccess]);

  // Select menu items based on user role
  const lowerRole = userRole.toLowerCase();
  const isAdminOrManager = lowerRole === "admin" || lowerRole === "manager";
  const baseMenuItems = isAdminOrManager ? adminMenuItems : staffMenuItems;

  // Filter menu items based on subscription access
  const menuItems = filterMenuItemsByAccess(baseMenuItems);

  // Performance optimization: Only log in debug mode
  const DEBUG_MENU_RESULTS = process.env.NODE_ENV === 'development' &&
    (typeof window !== 'undefined' && window.localStorage.getItem('menu_results_debug') !== 'false');

  // Menu filtering results disabled for production

  logger.debug('Menu selection', 'Sidebar', { userRole, menuType: isAdminOrManager ? 'admin' : 'staff' });

  logger.debug('Menu selection logic', 'Sidebar', {
    userRole,
    lowerRole,
    isAdminOrManager,
    menuType: isAdminOrManager ? 'admin' : 'staff',
    baseMenuCount: baseMenuItems.length,
    filteredMenuCount: menuItems.length,
    directAccess: true
  });

  return (
    <div className="h-screen flex flex-col bg-background border-r border-border">
      <div className="flex flex-col h-full">
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img 
              src="/logo.png" 
              alt="Promith Logo" 
              className="w-6 h-6 object-contain"
            />
            <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">
              Promith
            </h1>
          </div>
          {isMobile && onCloseMobile && (
            <Button
              variant="ghost"
              size="sm"
              className="-mr-1 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </Button>
          )}
        </div>

        <div className="flex-1 overflow-auto py-2 px-3 space-y-1">
          {menuItems.map((item) => (
            <SidebarItem
              key={item.to}
              icon={item.icon}
              title={item.title}
              to={item.to}
              isActive={isActive(item.to)}
              hasNotification={item.hasNotification}
            />
          ))}
        </div>

        <div className="p-4 mt-auto border-t border-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-muted">
              <Users size={16} className="text-gray-600 dark:text-gray-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">
                {isAdminOrManager ? "Restaurant Admin" : "Staff Member"}
              </p>
              <p className="text-xs text-muted-foreground">
                {isAdminOrManager ? "Full Access" : "Limited Access"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
