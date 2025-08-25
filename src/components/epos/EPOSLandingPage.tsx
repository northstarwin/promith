import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  ShoppingBag, 
  Settings, 
  Users, 
  Clock,
  UtensilsCrossed,
  ArrowRight,
  Maximize,
  Minimize
} from "lucide-react";
import { useStaffPIN } from "@/components/contexts/StaffPINContext";
import { useSubscriptionAccess } from "@/components/hooks/useSubscriptionAccess";

interface EPOSLandingPageProps {
  onSelectDineIn: () => void;
  onSelectTakeaway: () => void;
}

const EPOSLandingPage: React.FC<EPOSLandingPageProps> = ({
  onSelectDineIn,
  onSelectTakeaway
}) => {
  // Mock restaurant data
  const currentRestaurant = { id: 'rest1', name: 'Demo Restaurant', branding: { primaryColor: '#4f46e5' } };
  const { activeStaff } = useStaffPIN();
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!isFullscreen) {
      // Enter fullscreen mode - hide sidebar and expand content
      // Try multiple selector approaches for the sidebar
      const sidebarSelectors = [
        '.peer.hidden.md\\:block',
        '[data-state="expanded"]',
        '.fixed.inset-y-0.left-0.z-50.w-64',
        '.group.peer.hidden.md\\:block'
      ];
      
      let sidebarContainer: HTMLElement | null = null;
      for (const selector of sidebarSelectors) {
        sidebarContainer = document.querySelector(selector) as HTMLElement;
        if (sidebarContainer) break;
      }
      
      // Try multiple selector approaches for main content
      const contentSelectors = [
        '.flex-1.flex.flex-col',
        'main',
        '[role="main"]',
        '.main-content'
      ];
      
      let mainContentContainer: HTMLElement | null = null;
      for (const selector of contentSelectors) {
        mainContentContainer = document.querySelector(selector) as HTMLElement;
        if (mainContentContainer) break;
      }
      
      if (sidebarContainer) {
        sidebarContainer.style.display = 'none';
        console.log('Sidebar hidden');
      }
      
      if (mainContentContainer) {
        mainContentContainer.style.marginLeft = '0';
        mainContentContainer.style.width = '100%';
        console.log('Content expanded');
      }
    } else {
      // Exit fullscreen mode - show sidebar and restore content
      const sidebarSelectors = [
        '.peer.hidden.md\\:block',
        '[data-state="expanded"]',
        '.fixed.inset-y-0.left-0.z-50.w-64',
        '.group.peer.hidden.md\\:block'
      ];
      
      let sidebarContainer: HTMLElement | null = null;
      for (const selector of sidebarSelectors) {
        sidebarContainer = document.querySelector(selector) as HTMLElement;
        if (sidebarContainer) break;
      }
      
      const contentSelectors = [
        '.flex-1.flex.flex-col',
        'main',
        '[role="main"]',
        '.main-content'
      ];
      
      let mainContentContainer: HTMLElement | null = null;
      for (const selector of contentSelectors) {
        mainContentContainer = document.querySelector(selector) as HTMLElement;
        if (mainContentContainer) break;
      }
      
      if (sidebarContainer) {
        sidebarContainer.style.display = '';
        console.log('Sidebar shown');
      }
      
      if (mainContentContainer) {
        mainContentContainer.style.marginLeft = '';
        mainContentContainer.style.width = '';
        console.log('Content restored');
      }
    }
    
    setIsFullscreen(!isFullscreen);
  };
  const { hasFeatureAccess, currentPlanName } = useSubscriptionAccess();

  const getCurrentTime = () => {
    return new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  const getCurrentDate = () => {
    return new Date().toLocaleDateString('en-GB', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-8 relative">
          {/* Fullscreen Toggle Button */}
          <Button
            onClick={toggleFullscreen}
            variant="ghost"
            size="sm"
            className="absolute top-0 right-0 backdrop-blur-lg bg-white/20 dark:bg-white/10 hover:bg-white/30 dark:hover:bg-white/20 border border-white/20 rounded-xl transition-all duration-300"
          >
            {isFullscreen ? (
              <Minimize className="w-4 h-4" />
            ) : (
              <Maximize className="w-4 h-4" />
            )}
          </Button>
          
          <div className="flex items-center justify-center gap-3 mb-4">
            <UtensilsCrossed className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            <h1 className="text-4xl font-bold text-foreground">EPOS System</h1>
          </div>
          <p className="text-xl text-muted-foreground mb-2">
            Welcome to {currentRestaurant?.name || 'Your Restaurant'}
          </p>
          <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
            <span>{getCurrentDate()}</span>
            <span>•</span>
            <span>{getCurrentTime()}</span>
          </div>
        </div>

        {/* Staff Info */}
        {activeStaff && (
          <div className="bg-card rounded-lg shadow-sm border p-4 mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <div>
                  <p className="font-medium text-card-foreground">
                    Logged in as: {activeStaff.name}
                  </p>
                  <p className="text-sm text-muted-foreground capitalize">
                    Role: {activeStaff.role}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>Session active</span>
              </div>
            </div>
          </div>
        )}

        {/* Main Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Dine-In Card */}
          <Card className="group hover:shadow-2xl transition-all duration-500 cursor-pointer border border-border/30 hover:border-border/50 backdrop-blur-xl bg-background/60 dark:bg-background/70 shadow-2xl hover:shadow-blue-500/20 dark:hover:shadow-blue-400/20 rounded-2xl overflow-hidden min-h-[280px]">
            <div className="absolute inset-0 bg-gradient-to-br from-muted/20 via-muted/5 to-transparent pointer-events-none"></div>
            <CardHeader className="text-center pb-6 pt-8 relative">
              <div className="mx-auto w-20 h-20 bg-blue-500/20 dark:bg-blue-400/20 backdrop-blur-lg rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-500/30 dark:group-hover:bg-blue-400/30 transition-all duration-300 shadow-lg">
                <Table className="w-10 h-10 text-blue-600 dark:text-blue-400" />
              </div>
              <CardTitle className="text-2xl text-foreground font-semibold">Dine-In Service</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-6 relative px-8 pb-8">
              <Button
                onClick={onSelectDineIn}
                className="w-full bg-blue-500/80 hover:bg-blue-500/90 dark:bg-blue-500/70 dark:hover:bg-blue-500/80 text-white backdrop-blur-lg transition-all duration-300 rounded-xl shadow-lg hover:shadow-xl border border-white/20 py-6 text-lg"
                size="lg"
              >
                Start Dine-In Service
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </CardContent>
          </Card>

          {/* Takeaway Card */}
          <Card className="group hover:shadow-2xl transition-all duration-500 cursor-pointer border border-border/30 hover:border-border/50 backdrop-blur-xl bg-background/60 dark:bg-background/70 shadow-2xl hover:shadow-green-500/20 dark:hover:shadow-green-400/20 rounded-2xl overflow-hidden min-h-[280px]">
            <div className="absolute inset-0 bg-gradient-to-br from-muted/20 via-muted/5 to-transparent pointer-events-none"></div>
            <CardHeader className="text-center pb-6 pt-8 relative">
              <div className="mx-auto w-20 h-20 bg-green-500/20 dark:bg-green-400/20 backdrop-blur-lg rounded-2xl flex items-center justify-center mb-6 group-hover:bg-green-500/30 dark:group-hover:bg-green-400/30 transition-all duration-300 shadow-lg">
                <ShoppingBag className="w-10 h-10 text-green-600 dark:text-green-400" />
              </div>
              <CardTitle className="text-2xl text-foreground font-semibold">Takeaway Orders</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-6 relative px-8 pb-8">
              <Button
                onClick={onSelectTakeaway}
                className="w-full bg-green-500/80 hover:bg-green-500/90 dark:bg-green-500/70 dark:hover:bg-green-500/80 text-white backdrop-blur-lg transition-all duration-300 rounded-xl shadow-lg hover:shadow-xl border border-white/20 py-6 text-lg"
                size="lg"
              >
                Start Takeaway Service
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EPOSLandingPage;
