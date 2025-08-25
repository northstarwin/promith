import logger from "@/components/utils/logger";

import { ReactNode, useState, useEffect } from "react";
import { cn } from "@/components/lib/utils";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { useIsMobile, useIsTablet, useIsTabletPortrait } from "@/components/hooks/use-mobile";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LayoutProps {
  children: ReactNode;
  title: string;
  requiredRoles?: Array<string>;
}

const Layout = ({ children, title, requiredRoles = ["admin", "staff", "manager"] }: LayoutProps) => {
  // Initialize component logging
  logger.setComponent("Layout");
  logger.info("Component initialized", "Layout");
  
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const isTabletPortrait = useIsTabletPortrait();
  const shouldUseMobileLayout = isMobile || isTablet || isTabletPortrait; // Include tablets and tablet portrait in mobile layout
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLandscapeOrientation, setIsLandscapeOrientation] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('orientation-landscape');
    }
    return false;
  });
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const handler = (e: Event) => {
      setIsLandscapeOrientation(document.documentElement.classList.contains('orientation-landscape'));
    };
    window.addEventListener('promith:orientation', handler);
    return () => {
      window.removeEventListener('promith:orientation', handler);
    };
  }, []);

  logger.debug('Rendering layout', 'Layout', { title });

  // No authentication required - direct access to all features
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  // Close sidebar when clicking outside on mobile/tablet
  const handleContentClick = () => {
    if (shouldUseMobileLayout && sidebarOpen) {
      setSidebarOpen(false);
    }
  };

  if (!isMounted) {
    // Return a loading state or empty fragment until the component is mounted
    // This prevents a flash of UI before we determine mobile status
    return <div className="min-h-screen bg-background"></div>;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile/Tablet overlay - only visible when sidebar is open */}
  {(shouldUseMobileLayout || isLandscapeOrientation) && sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity"
          onClick={toggleSidebar}
          aria-hidden="true"
        />
      )}
      
      {/* Sidebar */}
      <div
        className={cn(
          "app-sidebar fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out",
          (shouldUseMobileLayout || isLandscapeOrientation)
            ? (sidebarOpen ? "translate-x-0" : "-translate-x-full")
            : "translate-x-0"
        )}
      >
        {(() => {
         const getUserRole = () => {
  // Check URL path to determine role
  const path = window.location.pathname;
  
  if (path.startsWith('/staff')) {
    return 'staff';
  } else if (path.startsWith('/admin')) {
    return 'admin';
  }
  
  // Default fallback
  return 'admin';
};

const userRole = getUserRole();

logger.debug('Passing userRole to Sidebar', 'Layout', {
  userRole,
  currentPath: window.location.pathname,
  defaultAccess: true
});
          return <Sidebar userRole={userRole} onCloseMobile={shouldUseMobileLayout ? () => setSidebarOpen(false) : undefined} />;
        })()}
      </div>

      {/* Main content */}
    <div 
        className={cn(
      "app-main flex-1 flex flex-col transition-all duration-300 ease-in-out",
          (shouldUseMobileLayout || isLandscapeOrientation) ? "ml-0" : "ml-64"
        )}
        onClick={handleContentClick}
      >
        <Header title={title}>
          {(shouldUseMobileLayout || isLandscapeOrientation) && (
            <Button
              variant="outline"
              size="icon"
              className="mr-2"
              onClick={toggleSidebar}
              aria-label="Toggle sidebar"
            >
              <Menu className="h-4 w-4" />
            </Button>
          )}
        </Header>
        <main className="flex-1 overflow-auto p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
