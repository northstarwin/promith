import { useState, useEffect } from "react";
import Layout from "@/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  Users,
  ShoppingBasket,
  Calendar,
  LogOut,
  Settings,
  FileText,
  CreditCard,
  ChefHat,
  Tag
} from "lucide-react";
import StaffHoursSummary from "@/components/admin/StaffHoursSummary";
import { useSubscriptionAccess } from "@/components/hooks/useSubscriptionAccess";
import { FeatureGate } from "@/components/subscription/FeatureGate";

// Mock staff data
const mockStaffData = [
  {
    id: "1",
    name: "Michael Rodriguez",
    role: "waiter",
    position: "Head Waiter",
    email: "michael.r@restaurant.com",
    phone: "(555) 123-4567",
    status: "active",
    hireDate: "2022-03-15",
    performance: 92,
    assignedHours: 35,
    availableDays: ["mon", "tue", "wed", "thu", "fri"]
  },
  {
    id: "2",
    name: "Jennifer Smith",
    role: "waiter",
    position: "Waiter",
    email: "jennifer.s@restaurant.com",
    phone: "(555) 234-5678",
    status: "active",
    hireDate: "2022-05-20",
    performance: 78,
    assignedHours: 25,
    availableDays: ["mon", "wed", "fri", "sat"]
  },
  {
    id: "3",
    name: "David Chen",
    role: "waiter",
    position: "Waiter",
    email: "david.c@restaurant.com",
    phone: "(555) 345-6789",
    status: "on-leave",
    hireDate: "2022-08-10",
    performance: 65,
    assignedHours: 30,
    availableDays: ["thu", "fri", "sat", "sun"]
  },
  {
    id: "4",
    name: "Maria Lopez",
    role: "chef",
    position: "Head Chef",
    email: "maria.l@restaurant.com",
    phone: "(555) 456-7890",
    status: "active",
    hireDate: "2021-11-05",
    performance: 88,
    assignedHours: 40,
    availableDays: ["wed", "thu", "fri", "sat", "sun"]
  },
  {
    id: "5",
    name: "Robert Johnson",
    role: "manager",
    position: "Floor Manager",
    email: "robert.j@restaurant.com",
    phone: "(555) 567-8901",
    status: "active",
    hireDate: "2021-06-15",
    performance: 95,
    assignedHours: 40,
    availableDays: ["mon", "tue", "wed", "thu", "fri"]
  }
];

const Dashboard = () => {
  const navigate = useNavigate();
  
  // Mock data for authentication-free version
  const user = { 
    name: "Admin User", 
    role: "admin", 
    position: "Restaurant Manager" 
  };
  const currentRestaurant = { 
    name: "Demo Restaurant",
    logo: null,
    address: "123 Demo Street, Demo City",
    phone: "+44 1234 567890",
    email: "demo@restaurant.com",
    vatRate: 20,
    currency: "GBP"
  };
  const hasFeatureAccess = () => true; // All features accessible

  // Handle logout (redirect to dashboard)
  const handleLogout = () => {
    navigate('/');
  };

  return (
    <Layout title="Admin Dashboard">
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {/* Revenue card - always visible */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Today's Revenue
              </CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">£3,245.80</div>
              <p className="text-xs text-muted-foreground">
                +12% from yesterday
              </p>
            </CardContent>
          </Card>

          {/* Customers card - always visible */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Customers Today
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">142</div>
              <p className="text-xs text-muted-foreground">
                +8% from yesterday
              </p>
            </CardContent>
          </Card>

          {/* Inventory card - requires inventory feature */}
          <FeatureGate feature="inventory">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Inventory Items
                </CardTitle>
                <ShoppingBasket className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">245</div>
                <p className="text-xs text-muted-foreground">
                  -3% from last week
                </p>
              </CardContent>
            </Card>
          </FeatureGate>

          {/* Staff card - requires staff management feature */}
          <FeatureGate feature="staff-management">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Staff on Duty
                </CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">8</div>
                <p className="text-xs text-muted-foreground">
                  2 more than scheduled
                </p>
              </CardContent>
            </Card>
          </FeatureGate>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="col-span-1 md:col-span-2 lg:col-span-1">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <FeatureGate feature="basic-epos">
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  onClick={() => navigate('/admin/epos')}
                >
                  <CreditCard className="mr-2 h-4 w-4" />
                  Open EPOS System
                </Button>
              </FeatureGate>

              <FeatureGate feature="inventory">
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  onClick={() => navigate('/admin/inventory')}
                >
                  <ShoppingBasket className="mr-2 h-4 w-4" />
                  Check Inventory
                </Button>
              </FeatureGate>

              <FeatureGate feature="menu-management">
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  onClick={() => navigate('/admin/menu')}
                >
                  <ChefHat className="mr-2 h-4 w-4" />
                  Manage Menu
                </Button>
              </FeatureGate>

              <FeatureGate feature="staff-management">
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  onClick={() => navigate('/admin/staff')}
                >
                  <Users className="mr-2 h-4 w-4" />
                  Manage Staff
                </Button>
              </FeatureGate>

              <FeatureGate feature="advanced-promotions">
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  onClick={() => navigate('/admin/discounts')}
                >
                  <Tag className="mr-2 h-4 w-4" />
                  Discount Management
                </Button>
              </FeatureGate>

              <FeatureGate feature="analytics">
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  onClick={() => navigate('/admin/analytics')}
                >
                  <FileText className="mr-2 h-4 w-4" />
                  View Analytics & Reports
                </Button>
              </FeatureGate>
              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={() => navigate('/admin/settings')}
              >
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Button>
              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={handleLogout}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </CardContent>
          </Card>

          {/* Staff Hours Summary - requires staff management feature */}
          <FeatureGate feature="staff-management">
            <StaffHoursSummary staffData={mockStaffData} />
          </FeatureGate>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Restaurant Information</CardTitle>
            </CardHeader>
            <CardContent>
              {currentRestaurant && (
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    {currentRestaurant.logo ? (
                      <img
                        src={currentRestaurant.logo}
                        alt={currentRestaurant.name}
                        className="h-16 w-16 rounded-md object-contain"
                      />
                    ) : (
                      <div className="h-16 w-16 rounded-md bg-muted flex items-center justify-center">
                        <ShoppingBasket className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                    <div>
                      <h3 className="text-lg font-medium">{currentRestaurant.name}</h3>
                      <p className="text-sm text-muted-foreground">{currentRestaurant.address}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium">Contact</p>
                      <p className="text-sm text-muted-foreground">{currentRestaurant.phone}</p>
                      <p className="text-sm text-muted-foreground">{currentRestaurant.email}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">VAT Rate</p>
                      <p className="text-sm text-muted-foreground">{currentRestaurant.vatRate}%</p>
                      <p className="text-sm font-medium mt-2">Currency</p>
                      <p className="text-sm text-muted-foreground">{currentRestaurant.currency}</p>
                    </div>
                  </div>
                </div>
              )}

              {user && (
                <div className="mt-6 pt-6 border-t">
                  <p className="text-sm font-medium">Logged in as</p>
                  <div className="flex items-center mt-2">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center mr-3">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{user.name}</p>
                      <p className="text-sm text-muted-foreground">{user.position}</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
