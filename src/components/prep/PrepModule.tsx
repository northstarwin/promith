import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  LayoutDashboard, 
  Package,
  ChefHat,
  ClipboardList,
  TrendingUp,
  Clock,
  AlertTriangle
} from 'lucide-react';

// Import the prep components
import PrepDashboard from './PrepDashboard';
import PrepItemsManagement from './PrepItemsManagement';
import InventoryManagement from './InventoryManagement';
import ProductionPlanning from './ProductionPlanning';

export default function PrepModule() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const tabItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      description: 'Overview of prep operations',
      component: PrepDashboard
    },
    {
      id: 'prep-items',
      label: 'Prep Items',
      icon: ChefHat,
      description: 'Manage prep items and recipes',
      component: PrepItemsManagement
    },
    {
      id: 'inventory',
      label: 'Inventory',
      icon: Package,
      description: 'Raw materials and stock',
      component: InventoryManagement
    },
    {
      id: 'production',
      label: 'Production',
      icon: ClipboardList,
      description: 'Plan and track production',
      component: ProductionPlanning
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Prep Management</h1>
              <p className="text-gray-600">
                Comprehensive prep items, inventory, and production management
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Real-time Data
              </Badge>
              <Badge variant="outline" className="flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                Analytics Ready
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="bg-white border-b">
          <div className="px-6">
            <TabsList className="grid w-full grid-cols-4 lg:w-[600px]">
              {tabItems.map((tab) => {
                const Icon = tab.icon;
                return (
                  <TabsTrigger
                    key={tab.id}
                    value={tab.id}
                    className="flex items-center gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"
                  >
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </div>
        </div>

        {/* Tab Content */}
        <div className="flex-1">
          {tabItems.map((tab) => {
            const Component = tab.component;
            return (
              <TabsContent 
                key={tab.id} 
                value={tab.id} 
                className="mt-0 focus-visible:outline-none"
              >
                <Component />
              </TabsContent>
            );
          })}
        </div>
      </Tabs>

      {/* Quick Help Section */}
      <div className="fixed bottom-4 right-4 z-50">
        <Card className="w-80 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-blue-500" />
              Quick Guide
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="space-y-1">
              <p><strong>Dashboard:</strong> Real-time overview of prep operations</p>
              <p><strong>Prep Items:</strong> Manage recipes and item details</p>
              <p><strong>Inventory:</strong> Monitor raw materials and stock levels</p>
              <p><strong>Production:</strong> Plan and track prep batches</p>
            </div>
            <div className="pt-2 border-t">
              <p className="text-muted-foreground">
                All data is loaded from JSON files for frontend-only operation
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Export individual components for direct use if needed
export {
  PrepDashboard,
  PrepItemsManagement,
  InventoryManagement,
  ProductionPlanning
};
