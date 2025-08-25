/**
 * Enhanced Inventory Management Component
 * 
 * This component implements the inventory depletion system with:
 * 1. Raw Materials and Prep Items management
 * 2. Prep item production that depletes raw materials
 * 3. Order simulation and processing
 * 4. Real-time inventory status and alerts
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { 
  Package,
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  Clock,
  DollarSign,
  Truck,
  Thermometer,
  Search,
  Filter,
  RefreshCw,
  Plus,
  Edit,
  Activity,
  ShoppingCart,
  CheckCircle,
  XCircle,
  AlertCircle,
  Utensils
} from 'lucide-react';
import { toast } from 'sonner';

import inventoryDepletionService, {
  RawMaterial,
  PrepItem,
  PrepItemRecipe,
  InventoryStatus,
  InventoryAlert,
  PrepItemProductionRequest,
  OrderDepletionRequest,
  OrderItem,
  ProductionResult,
  OrderDepletionResult,
  OrderSimulationResult
} from '@/api/inventoryDepletionService';

export default function EnhancedInventoryManagement() {
  // State management
  const [activeTab, setActiveTab] = useState<'overview' | 'raw-materials' | 'prep-items' | 'production' | 'orders'>('overview');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Data state
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);
  const [prepItems, setPrepItems] = useState<PrepItem[]>([]);
  const [inventoryStatus, setInventoryStatus] = useState<InventoryStatus | null>(null);
  const [alerts, setAlerts] = useState<InventoryAlert[]>([]);
  const [categories, setCategories] = useState<{ raw: string[], prep: string[] }>({ raw: [], prep: [] });

  // Production state
  const [selectedPrepItem, setSelectedPrepItem] = useState<PrepItem | null>(null);
  const [prepItemRecipe, setPrepItemRecipe] = useState<PrepItemRecipe[]>([]);
  const [productionQuantity, setProductionQuantity] = useState<number>(1);
  const [isProducing, setIsProducing] = useState(false);
  const [productionResult, setProductionResult] = useState<ProductionResult | null>(null);

  // Order simulation state
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [simulationResult, setSimulationResult] = useState<OrderSimulationResult | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  // Dialog states
  const [isProductionDialogOpen, setIsProductionDialogOpen] = useState(false);
  const [isOrderSimulationOpen, setIsOrderSimulationOpen] = useState(false);
  const [isStockUpdateOpen, setIsStockUpdateOpen] = useState(false);
  const [stockUpdateItem, setStockUpdateItem] = useState<{ id: number, name: string, type: 'raw' | 'prep' } | null>(null);
  const [newStockValue, setNewStockValue] = useState<number>(0);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [
        rawMaterialsData,
        prepItemsData,
        statusData,
        alertsData,
        rawCategories,
        prepCategories
      ] = await Promise.all([
        inventoryDepletionService.getRawMaterials(),
        inventoryDepletionService.getPrepItems(),
        inventoryDepletionService.getInventoryStatus(),
        inventoryDepletionService.getLowStockAlerts(),
        inventoryDepletionService.getRawMaterialCategories(),
        inventoryDepletionService.getPrepItemCategories()
      ]);

      setRawMaterials(rawMaterialsData);
      setPrepItems(prepItemsData);
      setInventoryStatus(statusData);
      setAlerts(alertsData.alerts);
      setCategories({ raw: rawCategories, prep: prepCategories });
    } catch (error) {
      console.error('Error loading inventory data:', error);
      toast.error('Failed to load inventory data');
    } finally {
      setLoading(false);
    }
  };

  const handlePrepItemProduction = async () => {
    if (!selectedPrepItem || productionQuantity <= 0) {
      toast.error('Please select a prep item and enter a valid quantity');
      return;
    }

    try {
      setIsProducing(true);
      
      const request: PrepItemProductionRequest = {
        prep_item_id: selectedPrepItem.id,
        quantity_produced: productionQuantity,
        employee_id: 1, // TODO: Get from auth context
        location_id: 1
      };

      const result = await inventoryDepletionService.producePrepItem(request);
      setProductionResult(result);
      
      toast.success(`Successfully produced ${result.quantity_produced} ${selectedPrepItem.yield_unit} of ${result.prep_item_name}`);
      
      // Refresh data
      await loadData();
      
    } catch (error) {
      console.error('Error producing prep item:', error);
      toast.error('Failed to produce prep item');
    } finally {
      setIsProducing(false);
    }
  };

  const handleOrderSimulation = async () => {
    if (orderItems.length === 0) {
      toast.error('Please add some menu items to simulate');
      return;
    }

    try {
      setIsSimulating(true);
      
      const request: OrderDepletionRequest = {
        order_items: orderItems
      };

      const result = await inventoryDepletionService.simulateOrder(request);
      setSimulationResult(result);
      
      if (result.can_fulfill) {
        toast.success('Order can be fulfilled successfully');
      } else {
        toast.warning(`Order cannot be fulfilled - ${result.insufficient_items.length} items insufficient`);
      }
      
    } catch (error) {
      console.error('Error simulating order:', error);
      toast.error('Failed to simulate order');
    } finally {
      setIsSimulating(false);
    }
  };

  const handleStockUpdate = async () => {
    if (!stockUpdateItem || newStockValue < 0) {
      toast.error('Please enter a valid stock value');
      return;
    }

    try {
      if (stockUpdateItem.type === 'raw') {
        await inventoryDepletionService.updateRawMaterialStock(
          stockUpdateItem.id,
          newStockValue,
          'manual_update'
        );
      } else {
        await inventoryDepletionService.updatePrepItemStock(
          stockUpdateItem.id,
          newStockValue,
          'manual_update'
        );
      }

      toast.success(`Updated ${stockUpdateItem.name} stock to ${newStockValue}`);
      setIsStockUpdateOpen(false);
      setStockUpdateItem(null);
      setNewStockValue(0);
      
      // Refresh data
      await loadData();
      
    } catch (error) {
      console.error('Error updating stock:', error);
      toast.error('Failed to update stock');
    }
  };

  const openStockUpdate = (id: number, name: string, type: 'raw' | 'prep', currentStock: number) => {
    setStockUpdateItem({ id, name, type });
    setNewStockValue(currentStock);
    setIsStockUpdateOpen(true);
  };

  const filteredRawMaterials = rawMaterials.filter(material => {
    const matchesSearch = material.material_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         material.material_category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || material.material_category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredPrepItems = prepItems.filter(item => {
    const matchesSearch = item.prep_item_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getStockStatusBadge = (currentStock: number, minimumStock: number, reorderPoint?: number) => {
    const status = inventoryDepletionService.getStockStatus(currentStock, minimumStock, reorderPoint);
    
    const colors = {
      critical: 'destructive',
      low: 'secondary',
      normal: 'default',
      overstocked: 'default'
    } as const;

    return (
      <Badge variant={colors[status.status]}>
        {status.status.charAt(0).toUpperCase() + status.status.slice(1)}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading inventory data...</span>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Enhanced Inventory Management</h1>
          <p className="text-muted-foreground">
            Manage raw materials, prep items, production, and order depletion
          </p>
        </div>
        <Button onClick={loadData} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh Data
        </Button>
      </div>

      {/* Overview Cards */}
      {inventoryStatus && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Raw Materials</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{inventoryStatus.raw_materials.total}</div>
              <div className="text-xs text-muted-foreground">
                {inventoryStatus.raw_materials.critical} critical, {inventoryStatus.raw_materials.low} low
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Prep Items</CardTitle>
              <Utensils className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{inventoryStatus.prep_items.total}</div>
              <div className="text-xs text-muted-foreground">
                {inventoryStatus.prep_items.out_of_stock} out of stock, {inventoryStatus.prep_items.low} low
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Critical Alerts</CardTitle>
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{inventoryStatus.alerts.critical_items}</div>
              <div className="text-xs text-muted-foreground">
                Need immediate attention
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Alerts</CardTitle>
              <AlertCircle className="h-4 w-4 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{inventoryStatus.alerts.total_alerts}</div>
              <div className="text-xs text-muted-foreground">
                Require attention
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Critical Alerts */}
      {alerts.length > 0 && (
        <Alert className="border-destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <div className="font-medium mb-2">Critical Inventory Alerts ({alerts.length})</div>
            <div className="space-y-1">
              {alerts.slice(0, 3).map((alert, index) => (
                <div key={index} className="text-sm">
                  • {alert.message}
                </div>
              ))}
              {alerts.length > 3 && (
                <div className="text-sm text-muted-foreground">
                  ...and {alerts.length - 3} more alerts
                </div>
              )}
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={(value: any) => setActiveTab(value)}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="raw-materials">Raw Materials</TabsTrigger>
          <TabsTrigger value="prep-items">Prep Items</TabsTrigger>
          <TabsTrigger value="production">Production</TabsTrigger>
          <TabsTrigger value="orders">Order Simulation</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Recent Alerts */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Alerts</CardTitle>
                <CardDescription>Items requiring immediate attention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {alerts.slice(0, 5).map((alert, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                      <AlertTriangle className={`h-4 w-4 mt-0.5 ${
                        alert.alert_level === 'critical' ? 'text-destructive' : 'text-warning'
                      }`} />
                      <div className="flex-1">
                        <div className="font-medium">{alert.name}</div>
                        <div className="text-sm text-muted-foreground">{alert.message}</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          Current: {inventoryDepletionService.formatStockDisplay(alert.current_stock, alert.unit)}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openStockUpdate(alert.id, alert.name, alert.type, alert.current_stock)}
                      >
                        Update Stock
                      </Button>
                    </div>
                  ))}
                  {alerts.length === 0 && (
                    <div className="text-center text-muted-foreground py-8">
                      <CheckCircle className="h-8 w-8 mx-auto mb-2" />
                      No critical alerts - inventory levels are healthy
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common inventory operations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => setIsProductionDialogOpen(true)}
                >
                  <Utensils className="h-4 w-4 mr-2" />
                  Produce Prep Items
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => setIsOrderSimulationOpen(true)}
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Simulate Order Impact
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => setActiveTab('raw-materials')}
                >
                  <Package className="h-4 w-4 mr-2" />
                  Update Raw Materials
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => setActiveTab('prep-items')}
                >
                  <Activity className="h-4 w-4 mr-2" />
                  Manage Prep Items
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Raw Materials Tab */}
        <TabsContent value="raw-materials">
          <Card>
            <CardHeader>
              <CardTitle>Raw Materials Inventory</CardTitle>
              <CardDescription>
                Base ingredients and materials used in prep items and menu items
              </CardDescription>
              
              {/* Search and Filter */}
              <div className="flex gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="Search raw materials..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-sm"
                  />
                </div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.raw.map(category => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Material</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Current Stock</TableHead>
                    <TableHead>Min/Reorder</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Cost/Unit</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRawMaterials.map((material) => (
                    <TableRow key={material.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{material.material_name}</div>
                          <div className="text-sm text-muted-foreground">{material.material_code}</div>
                        </div>
                      </TableCell>
                      <TableCell>{material.material_category}</TableCell>
                      <TableCell>
                        {inventoryDepletionService.formatStockDisplay(material.current_stock, material.base_unit)}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>Min: {material.minimum_stock}</div>
                          <div>Reorder: {material.reorder_point}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStockStatusBadge(material.current_stock, material.minimum_stock, material.reorder_point)}
                      </TableCell>
                      <TableCell>
                        {material.currency} {material.cost_per_unit.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openStockUpdate(material.id, material.material_name, 'raw', material.current_stock)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Prep Items Tab */}
        <TabsContent value="prep-items">
          <Card>
            <CardHeader>
              <CardTitle>Prep Items Inventory</CardTitle>
              <CardDescription>
                Prepared items made from raw materials
              </CardDescription>
              
              {/* Search and Filter */}
              <div className="flex gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="Search prep items..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-sm"
                  />
                </div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.prep.map(category => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Prep Item</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Current Stock</TableHead>
                    <TableHead>Yield/Batch</TableHead>
                    <TableHead>Prep Time</TableHead>
                    <TableHead>Shelf Life</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPrepItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{item.prep_item_name}</div>
                          <div className="text-sm text-muted-foreground">{item.prep_item_code}</div>
                        </div>
                      </TableCell>
                      <TableCell>{item.category}</TableCell>
                      <TableCell>
                        {inventoryDepletionService.formatStockDisplay(item.current_stock, item.yield_unit)}
                      </TableCell>
                      <TableCell>
                        {item.yield_quantity} {item.yield_unit}
                      </TableCell>
                      <TableCell>
                        {item.prep_time_minutes} min
                      </TableCell>
                      <TableCell>
                        {item.shelf_life_hours}h
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openStockUpdate(item.id, item.prep_item_name, 'prep', item.current_stock)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => {
                              setSelectedPrepItem(item);
                              setIsProductionDialogOpen(true);
                            }}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Production Tab */}
        <TabsContent value="production">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Prep Item Production</CardTitle>
                <CardDescription>
                  Produce prep items and automatically deplete raw materials
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={() => setIsProductionDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Start Production
                </Button>
              </CardContent>
            </Card>

            {/* Production Result Display */}
            {productionResult && (
              <Card>
                <CardHeader>
                  <CardTitle>Recent Production Result</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      <span className="font-medium">
                        Successfully produced {productionResult.quantity_produced} units of {productionResult.prep_item_name}
                      </span>
                    </div>
                    
                    <div>
                      <h4 className="font-medium mb-2">Raw Materials Depleted:</h4>
                      <div className="space-y-2">
                        {productionResult.depletion_details.map((detail, index) => (
                          <div key={index} className="flex justify-between items-center p-2 bg-muted rounded">
                            <span>{detail.material_name}</span>
                            <span className="text-sm">
                              -{detail.usage} {detail.unit} (Remaining: {detail.remaining_stock})
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="text-sm text-muted-foreground">
                      Total Cost: ${productionResult.total_cost.toFixed(2)} | Batch: {productionResult.batch_number}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Order Simulation Tab */}
        <TabsContent value="orders">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Order Impact Simulation</CardTitle>
                <CardDescription>
                  Simulate how orders will impact inventory without actually processing them
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={() => setIsOrderSimulationOpen(true)}>
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Simulate Order
                </Button>
              </CardContent>
            </Card>

            {/* Simulation Result Display */}
            {simulationResult && (
              <Card>
                <CardHeader>
                  <CardTitle>Order Simulation Result</CardTitle>
                  <CardDescription>
                    {simulationResult.can_fulfill ? (
                      <span className="text-green-600">✓ Order can be fulfilled</span>
                    ) : (
                      <span className="text-red-600">✗ Order cannot be fully fulfilled</span>
                    )}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {simulationResult.insufficient_items.length > 0 && (
                      <div>
                        <h4 className="font-medium text-red-600 mb-2">Insufficient Items:</h4>
                        <div className="space-y-2">
                          {simulationResult.insufficient_items.map((item, index) => (
                            <Alert key={index} className="border-red-200">
                              <AlertTriangle className="h-4 w-4" />
                              <AlertDescription>
                                <strong>{item.name}</strong>: Need {item.required}, but only {item.available} available 
                                (Deficit: {item.deficit})
                              </AlertDescription>
                            </Alert>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="grid md:grid-cols-2 gap-4">
                      {simulationResult.prep_items_impact.length > 0 && (
                        <div>
                          <h4 className="font-medium mb-2">Prep Items Impact:</h4>
                          <div className="space-y-2">
                            {simulationResult.prep_items_impact.map((impact, index) => (
                              <div key={index} className="p-2 border rounded">
                                <div className="font-medium">{impact.prep_item_name}</div>
                                <div className="text-sm text-muted-foreground">
                                  Usage: {impact.usage} | Remaining: {impact.remaining_after}
                                  {!impact.sufficient && <span className="text-red-600"> (Insufficient)</span>}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {simulationResult.raw_materials_impact.length > 0 && (
                        <div>
                          <h4 className="font-medium mb-2">Raw Materials Impact:</h4>
                          <div className="space-y-2">
                            {simulationResult.raw_materials_impact.map((impact, index) => (
                              <div key={index} className="p-2 border rounded">
                                <div className="font-medium">{impact.material_name}</div>
                                <div className="text-sm text-muted-foreground">
                                  Usage: {impact.usage} | Remaining: {impact.remaining_after}
                                  {!impact.sufficient && <span className="text-red-600"> (Insufficient)</span>}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Production Dialog */}
      <Dialog open={isProductionDialogOpen} onOpenChange={setIsProductionDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Produce Prep Item</DialogTitle>
            <DialogDescription>
              Select a prep item to produce. Raw materials will be automatically depleted.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="prep-item-select">Prep Item</Label>
              <Select onValueChange={(value) => {
                const item = prepItems.find(p => p.id === parseInt(value));
                setSelectedPrepItem(item || null);
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Select prep item to produce" />
                </SelectTrigger>
                <SelectContent>
                  {prepItems.map(item => (
                    <SelectItem key={item.id} value={item.id.toString()}>
                      {item.prep_item_name} (Yield: {item.yield_quantity} {item.yield_unit})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedPrepItem && (
              <>
                <div>
                  <Label htmlFor="production-quantity">Quantity to Produce</Label>
                  <Input
                    id="production-quantity"
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={productionQuantity}
                    onChange={(e) => setProductionQuantity(parseFloat(e.target.value) || 0)}
                    placeholder={`Enter quantity in ${selectedPrepItem.yield_unit}`}
                  />
                </div>

                <div className="p-4 bg-muted rounded-lg">
                  <h4 className="font-medium mb-2">Production Details:</h4>
                  <div className="text-sm space-y-1">
                    <div>Prep Time: {selectedPrepItem.prep_time_minutes} minutes</div>
                    <div>Shelf Life: {selectedPrepItem.shelf_life_hours} hours</div>
                    <div>Current Stock: {selectedPrepItem.current_stock} {selectedPrepItem.yield_unit}</div>
                  </div>
                </div>
              </>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsProductionDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handlePrepItemProduction}
                disabled={!selectedPrepItem || productionQuantity <= 0 || isProducing}
              >
                {isProducing ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Producing...
                  </>
                ) : (
                  <>
                    <Utensils className="h-4 w-4 mr-2" />
                    Start Production
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Order Simulation Dialog */}
      <Dialog open={isOrderSimulationOpen} onOpenChange={setIsOrderSimulationOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Simulate Order Impact</DialogTitle>
            <DialogDescription>
              Add menu items to see how they would impact inventory
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>Add Menu Item (Simulation)</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Menu Item ID"
                  type="number"
                  className="w-32"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      const menuItemId = parseInt((e.target as HTMLInputElement).value);
                      if (menuItemId) {
                        setOrderItems([...orderItems, { menu_item_id: menuItemId, quantity: 1 }]);
                        (e.target as HTMLInputElement).value = '';
                      }
                    }
                  }}
                />
                <Button variant="outline" onClick={() => {
                  // Add sample menu item for testing
                  setOrderItems([...orderItems, { menu_item_id: 1, quantity: 1 }]);
                }}>
                  Add Sample Item
                </Button>
              </div>
            </div>

            {orderItems.length > 0 && (
              <div>
                <Label>Order Items:</Label>
                <div className="space-y-2">
                  {orderItems.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-2 border rounded">
                      <span>Menu Item {item.menu_item_id} (Qty: {item.quantity})</span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setOrderItems(orderItems.filter((_, i) => i !== index))}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsOrderSimulationOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleOrderSimulation}
                disabled={orderItems.length === 0 || isSimulating}
              >
                {isSimulating ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Simulating...
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Simulate Order
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Stock Update Dialog */}
      <Dialog open={isStockUpdateOpen} onOpenChange={setIsStockUpdateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Stock Level</DialogTitle>
            <DialogDescription>
              Update the stock level for {stockUpdateItem?.name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="new-stock">New Stock Level</Label>
              <Input
                id="new-stock"
                type="number"
                min="0"
                step="0.1"
                value={newStockValue}
                onChange={(e) => setNewStockValue(parseFloat(e.target.value) || 0)}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsStockUpdateOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleStockUpdate}>
                Update Stock
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
