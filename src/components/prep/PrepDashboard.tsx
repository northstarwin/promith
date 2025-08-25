import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp,
  Package,
  Timer,
  Thermometer,
  Users
} from 'lucide-react';
import { prepDataService, PrepItem, ProductionLog, InventoryAlert } from '@/api/prepDataService';

interface PrepDashboardData {
  activeItems: PrepItem[];
  todaysProduction: ProductionLog[];
  expiringItems: ProductionLog[];
  inventoryAlerts: InventoryAlert[];
  criticalMaterials: any[];
  efficiency: any[];
}

export default function PrepDashboard() {
  const [dashboardData, setDashboardData] = useState<PrepDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const data = await prepDataService.getPrepDashboardData();
      setDashboardData(data);
      setError(null);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatTimeRemaining = (expiresAt: string): string => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const hoursRemaining = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60));
    
    if (hoursRemaining <= 0) return 'Expired';
    if (hoursRemaining < 24) return `${hoursRemaining}h`;
    return `${Math.ceil(hoursRemaining / 24)}d`;
  };

  const getAlertColor = (priority: string): string => {
    switch (priority.toLowerCase()) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error || !dashboardData) {
    return (
      <Alert className="m-4">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          {error || 'Failed to load dashboard data'}
          <Button 
            variant="outline" 
            size="sm" 
            onClick={loadDashboardData}
            className="ml-2"
          >
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Prep Dashboard</h1>
          <p className="text-muted-foreground">
            Monitor prep items, production, and inventory status
          </p>
        </div>
        <Button onClick={loadDashboardData} variant="outline">
          Refresh Data
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Prep Items</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.activeItems.length}</div>
            <p className="text-xs text-muted-foreground">Items ready for production</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Production</CardTitle>
            <Timer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.todaysProduction.length}</div>
            <p className="text-xs text-muted-foreground">Batches produced today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {dashboardData.expiringItems.length}
            </div>
            <p className="text-xs text-muted-foreground">Items expiring in 24h</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Inventory Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {dashboardData.inventoryAlerts.length}
            </div>
            <p className="text-xs text-muted-foreground">Require attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="production">Today's Production</TabsTrigger>
          <TabsTrigger value="expiring">Expiring Items</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Active Prep Items */}
            <Card>
              <CardHeader>
                <CardTitle>Active Prep Items</CardTitle>
                <CardDescription>Currently available prep items</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {dashboardData.activeItems.slice(0, 5).map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <p className="font-medium">{item.prep_item_name}</p>
                        <p className="text-sm text-muted-foreground">{item.category}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm">£{item.cost_per_portion.toFixed(2)}/portion</p>
                        <Badge variant="outline">{item.portions_per_batch} portions/batch</Badge>
                      </div>
                    </div>
                  ))}
                  {dashboardData.activeItems.length > 5 && (
                    <p className="text-sm text-muted-foreground text-center">
                      +{dashboardData.activeItems.length - 5} more items
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Efficiency Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Production Efficiency</CardTitle>
                <CardDescription>Average performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {dashboardData.efficiency.slice(0, 3).map((item, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{item.prep_item_name}</span>
                        <span className="text-sm text-muted-foreground">
                          {item.total_batches} batches
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>Quality Rating</span>
                          <span>{item.average_quality_rating.toFixed(1)}/5</span>
                        </div>
                        <Progress value={(item.average_quality_rating / 5) * 100} className="h-2" />
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Time Variance</span>
                        <span 
                          className={item.average_time_variance > 0 ? 'text-red-600' : 'text-green-600'}
                        >
                          {item.average_time_variance > 0 ? '+' : ''}{item.average_time_variance.toFixed(0)}min
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="production" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Today's Production Log</CardTitle>
              <CardDescription>All batches produced today</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData.todaysProduction.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    No production recorded today
                  </p>
                ) : (
                  dashboardData.todaysProduction.map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <h3 className="font-medium">{log.prep_item_name}</h3>
                        <p className="text-sm text-muted-foreground">
                          Batch #{log.batch_number} • {log.employee_name} • {log.location_name}
                        </p>
                        <p className="text-sm">
                          {log.quantity_produced} {log.unit} produced
                          <span className="ml-2 text-muted-foreground">
                            ({log.quantity_remaining} remaining)
                          </span>
                        </p>
                      </div>
                      <div className="text-right space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">
                            {log.quality_rating}/5 ⭐
                          </Badge>
                          <Badge 
                            variant={log.utilization_percentage > 80 ? "default" : "secondary"}
                          >
                            {log.utilization_percentage.toFixed(0)}% used
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          £{log.total_production_cost.toFixed(2)} cost
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Expires: {formatTimeRemaining(log.expires_at)}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expiring" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Items Expiring Soon</CardTitle>
              <CardDescription>Prep items expiring within 24 hours</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData.expiringItems.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-2" />
                    <p className="text-muted-foreground">No items expiring soon</p>
                  </div>
                ) : (
                  dashboardData.expiringItems.map((item) => (
                    <Alert key={item.id} className="border-orange-200">
                      <Clock className="h-4 w-4" />
                      <AlertDescription>
                        <div className="flex items-center justify-between">
                          <div>
                            <strong>{item.prep_item_name}</strong>
                            <p className="text-sm">
                              Batch #{item.batch_number} • {item.quantity_remaining} {item.unit} remaining
                            </p>
                          </div>
                          <Badge variant="destructive">
                            {formatTimeRemaining(item.expires_at)}
                          </Badge>
                        </div>
                      </AlertDescription>
                    </Alert>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Inventory Alerts</CardTitle>
              <CardDescription>Critical alerts requiring attention</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData.inventoryAlerts.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-2" />
                    <p className="text-muted-foreground">No active alerts</p>
                  </div>
                ) : (
                  dashboardData.inventoryAlerts.map((alert, index) => (
                    <Alert key={index} variant={getAlertColor(alert.priority) as any}>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{alert.message}</p>
                            <p className="text-xs opacity-70">
                              {new Date(alert.created_at).toLocaleString()}
                            </p>
                          </div>
                          <Badge variant={getAlertColor(alert.priority) as any}>
                            {alert.priority}
                          </Badge>
                        </div>
                      </AlertDescription>
                    </Alert>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
