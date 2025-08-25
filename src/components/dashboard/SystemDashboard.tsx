/**
 * System Dashboard Component
 * 
 * Main dashboard that provides an overview of the entire
 * inventory depletion system with real-time monitoring.
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Area, AreaChart
} from 'recharts';
import { 
  Package,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Clock,
  Activity,
  Users,
  ChefHat,
  ShoppingCart,
  RefreshCw,
  Eye,
  CheckCircle,
  XCircle,
  Settings
} from 'lucide-react';
import { toast } from 'sonner';

import inventoryDepletionService, {
  RawMaterial,
  PrepItem
} from '@/api/inventoryDepletionService';

// Define missing interfaces locally
interface StockAlert {
  id: number;
  item_name: string;
  message: string;
  alert_type: string;
  created_at: string;
}

interface DepletionLog {
  id: number;
  item_name: string;
  operation_type: string;
  quantity_depleted: number;
  unit: string;
  cost_impact?: number;
  timestamp: string;
}

// Import other components
import EnhancedInventoryManagement from '@/components/inventory/EnhancedInventoryManagement';
import EPOSInventoryIntegration from '@/components/epos/EPOSInventoryIntegration';
import ProductionManagement from '@/components/production/ProductionManagement';

interface DashboardStats {
  total_raw_materials: number;
  total_prep_items: number;
  low_stock_materials: number;
  low_stock_prep_items: number;
  total_inventory_value: number;
  daily_production_cost: number;
  weekly_depletion_rate: number;
  active_orders: number;
}

interface StockLevelData {
  name: string;
  current: number;
  minimum: number;
  status: 'healthy' | 'warning' | 'critical';
}

interface DepletionTrendData {
  date: string;
  raw_materials: number;
  prep_items: number;
  total_cost: number;
}

export default function SystemDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboardStats, setDashboardStats] = useState<DashboardStats>({
    total_raw_materials: 0,
    total_prep_items: 0,
    low_stock_materials: 0,
    low_stock_prep_items: 0,
    total_inventory_value: 0,
    daily_production_cost: 0,
    weekly_depletion_rate: 0,
    active_orders: 0
  });

  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);
  const [prepItems, setPrepItems] = useState<PrepItem[]>([]);
  const [stockAlerts, setStockAlerts] = useState<StockAlert[]>([]);
  const [depletionLogs, setDepletionLogs] = useState<DepletionLog[]>([]);
  const [stockLevelData, setStockLevelData] = useState<StockLevelData[]>([]);
  const [depletionTrendData, setDepletionTrendData] = useState<DepletionTrendData[]>([]);
  const [loading, setLoading] = useState(true);

  const generateMockAlerts = (materials: RawMaterial[], prepItems: PrepItem[]): StockAlert[] => {
    const alerts: StockAlert[] = [];
    
    materials.forEach(m => {
      if (m.current_stock <= m.minimum_stock) {
        alerts.push({
          id: m.id,
          item_name: m.material_name,
          message: `Stock level below minimum (${m.current_stock} < ${m.minimum_stock})`,
          alert_type: m.current_stock === 0 ? 'critical' : 'warning',
          created_at: new Date().toISOString()
        });
      }
    });

    prepItems.forEach(p => {
      if (p.current_stock <= 5) { // Default minimum for prep items
        alerts.push({
          id: p.id + 1000,
          item_name: p.prep_item_name,
          message: `Prep item stock is low (${p.current_stock} units)`,
          alert_type: p.current_stock === 0 ? 'critical' : 'warning',
          created_at: new Date().toISOString()
        });
      }
    });

    return alerts;
  };

  const generateMockLogs = (): DepletionLog[] => {
    const logs: DepletionLog[] = [];
    const operations = ['production', 'order', 'adjustment'];
    const items = ['Flour', 'Butter', 'Sugar', 'Eggs', 'Pizza Dough', 'Pasta Base'];
    
    for (let i = 0; i < 20; i++) {
      const date = new Date();
      date.setHours(date.getHours() - i);
      
      logs.push({
        id: i + 1,
        item_name: items[Math.floor(Math.random() * items.length)],
        operation_type: operations[Math.floor(Math.random() * operations.length)],
        quantity_depleted: Math.floor(Math.random() * 50) + 1,
        unit: ['kg', 'pieces', 'litres'][Math.floor(Math.random() * 3)],
        cost_impact: Math.random() * 100,
        timestamp: date.toISOString()
      });
    }

    return logs;
  };

  useEffect(() => {
    loadDashboardData();
    // Set up auto-refresh every 30 seconds
    const interval = setInterval(loadDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load all data in parallel
      const [rawMaterialsData, prepItemsData] = await Promise.all([
        inventoryDepletionService.getRawMaterials(),
        inventoryDepletionService.getPrepItems()
      ]);

      // Generate mock data for alerts and logs since APIs don't exist yet
      const alertsData: StockAlert[] = generateMockAlerts(rawMaterialsData, prepItemsData);
      const logsData: DepletionLog[] = generateMockLogs();

      setRawMaterials(rawMaterialsData);
      setPrepItems(prepItemsData);
      setStockAlerts(alertsData);
      setDepletionLogs(logsData);

      // Calculate dashboard stats
      const stats = calculateDashboardStats(rawMaterialsData, prepItemsData, alertsData, logsData);
      setDashboardStats(stats);

      // Prepare chart data
      const stockData = prepareStockLevelData(rawMaterialsData, prepItemsData);
      setStockLevelData(stockData);

      const trendData = prepareDepletionTrendData(logsData);
      setDepletionTrendData(trendData);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const calculateDashboardStats = (
    materials: RawMaterial[], 
    prepItems: PrepItem[], 
    alerts: StockAlert[], 
    logs: DepletionLog[]
  ): DashboardStats => {
    const lowStockMaterials = materials.filter(m => 
      m.current_stock <= m.minimum_stock
    ).length;
    
    const lowStockPrepItems = prepItems.filter(p => 
      p.current_stock <= 5 // Default minimum for prep items
    ).length;

    const totalInventoryValue = materials.reduce((total, m) => 
      total + (m.current_stock * m.cost_per_unit), 0
    );

    const todayLogs = logs.filter(log => {
      const logDate = new Date(log.timestamp);
      const today = new Date();
      return logDate.toDateString() === today.toDateString();
    });

    const dailyProductionCost = todayLogs
      .filter(log => log.operation_type === 'production')
      .reduce((total, log) => total + (log.cost_impact || 0), 0);

    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const weeklyLogs = logs.filter(log => 
      new Date(log.timestamp) >= weekAgo
    );

    const weeklyDepletionRate = weeklyLogs.length;

    return {
      total_raw_materials: materials.length,
      total_prep_items: prepItems.length,
      low_stock_materials: lowStockMaterials,
      low_stock_prep_items: lowStockPrepItems,
      total_inventory_value: totalInventoryValue,
      daily_production_cost: dailyProductionCost,
      weekly_depletion_rate: weeklyDepletionRate,
      active_orders: 0 // This would come from orders system
    };
  };

  const prepareStockLevelData = (materials: RawMaterial[], prepItems: PrepItem[]): StockLevelData[] => {
    const materialData = materials.slice(0, 10).map(m => ({
      name: m.material_name,
      current: m.current_stock,
      minimum: m.minimum_stock,
      status: getStockStatus(m.current_stock, m.minimum_stock)
    }));

    const prepItemData = prepItems.slice(0, 5).map(p => ({
      name: p.prep_item_name,
      current: p.current_stock,
      minimum: 5, // Default minimum for prep items
      status: getStockStatus(p.current_stock, 5)
    }));

    return [...materialData, ...prepItemData];
  };

  const getStockStatus = (current: number, minimum: number): 'healthy' | 'warning' | 'critical' => {
    if (current <= minimum) return 'critical';
    if (current <= minimum * 1.5) return 'warning';
    return 'healthy';
  };

  const prepareDepletionTrendData = (logs: DepletionLog[]): DepletionTrendData[] => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => {
      const dayLogs = logs.filter(log => 
        log.timestamp.startsWith(date)
      );

      const rawMaterialDepletions = dayLogs.filter(log => 
        log.operation_type === 'production' || log.operation_type === 'order'
      ).length;

      const prepItemDepletions = dayLogs.filter(log => 
        log.operation_type === 'order'
      ).length;

      const totalCost = dayLogs.reduce((total, log) => 
        total + (log.cost_impact || 0), 0
      );

      return {
        date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        raw_materials: rawMaterialDepletions,
        prep_items: prepItemDepletions,
        total_cost: totalCost
      };
    });
  };

  const getAlertSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'info': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'warning': return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'critical': return <XCircle className="h-4 w-4 text-red-600" />;
      default: return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const CHART_COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading dashboard...</span>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">RestroManage Dashboard</h1>
          <p className="text-muted-foreground">
            Real-time inventory depletion system monitoring
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={loadDashboardData} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button>
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="production">Production</TabsTrigger>
          <TabsTrigger value="epos">EPOS</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Critical Alerts */}
          {stockAlerts.length > 0 && (
            <Alert className="border-red-200 bg-red-50">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                <strong>{stockAlerts.length} active alerts</strong> - Some items are running low on stock
              </AlertDescription>
            </Alert>
          )}

          {/* Key Metrics */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Raw Materials</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboardStats.total_raw_materials}</div>
                <div className="text-xs text-muted-foreground">
                  {dashboardStats.low_stock_materials} low stock
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Prep Items</CardTitle>
                <ChefHat className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboardStats.total_prep_items}</div>
                <div className="text-xs text-muted-foreground">
                  {dashboardStats.low_stock_prep_items} low stock
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Inventory Value</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${dashboardStats.total_inventory_value.toFixed(0)}
                </div>
                <div className="text-xs text-muted-foreground">Total current value</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Daily Production</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${dashboardStats.daily_production_cost.toFixed(0)}
                </div>
                <div className="text-xs text-muted-foreground">Cost today</div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Stock Levels Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Stock Levels Overview</CardTitle>
                <CardDescription>Current vs minimum stock levels</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={stockLevelData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="name" 
                      angle={-45}
                      textAnchor="end"
                      height={80}
                      interval={0}
                    />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="current" fill="#0088FE" name="Current Stock" />
                    <Bar dataKey="minimum" fill="#FF8042" name="Minimum Required" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Depletion Trends */}
            <Card>
              <CardHeader>
                <CardTitle>7-Day Depletion Trends</CardTitle>
                <CardDescription>Daily depletion patterns and costs</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={depletionTrendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Area 
                      type="monotone" 
                      dataKey="raw_materials" 
                      stackId="1" 
                      stroke="#8884d8" 
                      fill="#8884d8" 
                      name="Raw Materials"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="prep_items" 
                      stackId="1" 
                      stroke="#82ca9d" 
                      fill="#82ca9d" 
                      name="Prep Items"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity and Alerts */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Recent Depletions */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest inventory movements</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {depletionLogs.slice(0, 8).map(log => (
                    <div key={log.id} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex-1">
                        <div className="font-medium">{log.item_name}</div>
                        <div className="text-sm text-muted-foreground">
                          {log.operation_type} - {log.quantity_depleted} {log.unit}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">
                          {log.cost_impact ? `$${log.cost_impact.toFixed(2)}` : '-'}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(log.timestamp).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Stock Alerts */}
            <Card>
              <CardHeader>
                <CardTitle>Stock Alerts</CardTitle>
                <CardDescription>Items requiring attention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {stockAlerts.length === 0 ? (
                    <div className="text-center text-muted-foreground py-4">
                      <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-600" />
                      All stock levels are healthy
                    </div>
                  ) : (
                    stockAlerts.slice(0, 8).map(alert => (
                      <div key={alert.id} className={`p-3 border rounded ${getAlertSeverityColor(alert.alert_type)}`}>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="font-medium">{alert.item_name}</div>
                            <div className="text-sm">{alert.message}</div>
                          </div>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(alert.alert_type)}
                            <Badge variant="outline" className="text-xs">
                              {alert.alert_type}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Inventory Tab */}
        <TabsContent value="inventory">
          <EnhancedInventoryManagement />
        </TabsContent>

        {/* Production Tab */}
        <TabsContent value="production">
          <ProductionManagement />
        </TabsContent>

        {/* EPOS Tab */}
        <TabsContent value="epos">
          <EPOSInventoryIntegration />
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports">
          <Card>
            <CardHeader>
              <CardTitle>Reports & Analytics</CardTitle>
              <CardDescription>Detailed inventory and cost reports</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Button variant="outline" className="h-24 flex-col">
                  <TrendingUp className="h-6 w-6 mb-2" />
                  Inventory Report
                </Button>
                <Button variant="outline" className="h-24 flex-col">
                  <DollarSign className="h-6 w-6 mb-2" />
                  Cost Analysis
                </Button>
                <Button variant="outline" className="h-24 flex-col">
                  <Activity className="h-6 w-6 mb-2" />
                  Depletion Report
                </Button>
                <Button variant="outline" className="h-24 flex-col">
                  <ChefHat className="h-6 w-6 mb-2" />
                  Production Report
                </Button>
                <Button variant="outline" className="h-24 flex-col">
                  <AlertTriangle className="h-6 w-6 mb-2" />
                  Alert History
                </Button>
                <Button variant="outline" className="h-24 flex-col">
                  <Clock className="h-6 w-6 mb-2" />
                  Time-based Analysis
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
