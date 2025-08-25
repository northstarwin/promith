import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useStaffPIN } from "@/components/contexts/StaffPINContext";
import { ShoppingBasket, CreditCard, LogOut, ClipboardList, Calendar } from "lucide-react";
import logger from "@/components/utils/logger";

// Import the enhanced time clock component
import EnhancedStaffTimeClock from "@/components/staff/EnhancedStaffTimeClock";

const StaffDashboard = () => {
  const navigate = useNavigate();
  
  // Mock data for authentication-free version
  const user = { name: "Staff User", role: "staff" };
  const isAuthenticated = true;
  const currentRestaurant = { name: "Demo Restaurant" };
  
  const { activeStaff, logoutStaff } = useStaffPIN();

  // Check if staff is logged in
  useEffect(() => {
    const staffLoggedIn = sessionStorage.getItem('staffLoggedIn') === 'true';
    const hasActiveStaff = !!activeStaff;

    logger.debug('Staff authentication check', 'StaffDashboard', {
      staffLoggedIn,
      hasActiveStaff,
      activeStaffId: activeStaff?.id
    });

    // if (!staffLoggedIn && !hasActiveStaff) {
    //   logger.info('No staff logged in, redirecting to staff login', 'StaffDashboard');
    //   navigate('/staff-pin');
    // }
  }, [activeStaff, navigate]);

  // Handle logout
  const handleLogout = () => {
    // Clear staff context
    logoutStaff();

    // Clear session storage
    sessionStorage.removeItem('staffLoggedIn');

    navigate('/staff-pin');
  };

  return (
    <Layout title="Staff Dashboard" requiredRoles={["staff", "waiter", "chef", "hostess", "bartender"]}>
      <div className="space-y-6">
        {/* Staff Time Clock */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1">
            <EnhancedStaffTimeClock />
          </div>

          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-medium">Welcome, {user?.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-6">
                  You have access to the following modules:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Card className="bg-muted/50 hover:bg-muted transition-colors cursor-pointer" onClick={() => navigate('/epos')}>
                    <CardContent className="p-6 flex flex-col items-center text-center">
                      <CreditCard className="h-12 w-12 mb-4 text-primary" />
                      <h3 className="text-lg font-medium mb-2">EPOS System</h3>
                      <p className="text-sm text-muted-foreground">
                        Process orders and payments
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-muted/50 hover:bg-muted transition-colors cursor-pointer" onClick={() => navigate('/staff/inventory')}>
                    <CardContent className="p-6 flex flex-col items-center text-center">
                      <ShoppingBasket className="h-12 w-12 mb-4 text-primary" />
                      <h3 className="text-lg font-medium mb-2">Inventory</h3>
                      <p className="text-sm text-muted-foreground">
                        Check stock levels and inventory
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-muted/50 hover:bg-muted transition-colors cursor-pointer" onClick={() => navigate('/staff/tasks')}>
                    <CardContent className="p-6 flex flex-col items-center text-center">
                      <ClipboardList className="h-12 w-12 mb-4 text-primary" />
                      <h3 className="text-lg font-medium mb-2">Tasks</h3>
                      <p className="text-sm text-muted-foreground">
                        View and complete assigned tasks
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-muted/50 hover:bg-muted transition-colors cursor-pointer" onClick={() => navigate('/staff/leave-request')}>
                    <CardContent className="p-6 flex flex-col items-center text-center">
                      <Calendar className="h-12 w-12 mb-4 text-primary" />
                      <h3 className="text-lg font-medium mb-2">Leave Request</h3>
                      <p className="text-sm text-muted-foreground">
                        Submit time-off requests
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <div className="mt-6 flex justify-center">
                  <Button variant="outline" className="gap-2" onClick={handleLogout}>
                    <LogOut className="h-4 w-4" />
                    Logout
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default StaffDashboard;
