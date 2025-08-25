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
  RefreshCw
} from 'lucide-react';
import { prepDataService, RawMaterial, InventoryStatus, InventoryAlert } from '@/api/prepDataService';

export default function InventoryManagement() {
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);
  const [inventoryStatus, setInventoryStatus] = useState<InventoryStatus | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  useEffect(() => {
    loadInventoryData();
  }, []);

  const loadInventoryData = async () => {
    try {
      setLoading(true);
      const [materials, status, cats] = await Promise.all([
        prepDataService.getRawMaterials(),
        prepDataService.getInventoryStatus(),
        prepDataService.getRawMaterialCategories()
      ]);
      setRawMaterials(materials);
      setInventoryStatus(status);
      setCategories(cats);
    } catch (error) {
      console.error('Error loading inventory data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStockStatus = (material: RawMaterial): {
    status: 'critical' | 'low' | 'normal' | 'overstocked';
    percentage: number;
    color: string;
  } => {
    const stockLevel = material.current_stock;
    const min = material.minimum_stock;
    const max = material.maximum_stock;
    const reorder = material.reorder_point;

    let status: 'critical' | 'low' | 'normal' | 'overstocked';
    let color: string;

    if (stockLevel <= 0) {
      status = 'critical';
      color = 'bg-red-500';
    } else if (stockLevel <= reorder) {
      status = 'critical';
      color = 'bg-red-500';
    } else if (stockLevel <= min) {
      status = 'low';
      color = 'bg-orange-500';
    } else if (stockLevel >= max) {
      status = 'overstocked';
      color = 'bg-purple-500';
    } else {
      status = 'normal';
      color = 'bg-green-500';
    }

    const percentage = Math.min((stockLevel / max) * 100, 100);

    return { status, percentage, color };
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'critical': return 'destructive';
      case 'low': return 'destructive';
      case 'normal': return 'default';
      case 'overstocked': return 'secondary';
      default: return 'outline';
    }
  };

  const getAlertPriorityColor = (priority: string): string => {
    switch (priority.toLowerCase()) {
      case 'critical': return 'text-red-600';
      case 'high': return 'text-orange-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  const filteredMaterials = rawMaterials.filter(material => {
    const matchesSearch = material.material_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         material.material_code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || material.material_category === selectedCategory;
    
    let matchesStatus = true;
    if (selectedStatus !== 'all') {
      const stockStatus = getStockStatus(material);
      matchesStatus = stockStatus.status === selectedStatus;
    }

    return matchesSearch && matchesCategory && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">Loading inventory data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventory Management</h1>
          <p className="text-muted-foreground">
            Monitor raw materials, stock levels, and reorder points
          </p>
        </div>
        <Button onClick={loadInventoryData}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh Data
        </Button>
      </div>

      {/* Summary Cards */}
      {inventoryStatus && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Materials</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{inventoryStatus.summary.total_materials}</div>
              <p className="text-xs text-muted-foreground">Active raw materials</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Critical Items</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{inventoryStatus.summary.critical_count}</div>
              <p className="text-xs text-muted-foreground">Require immediate attention</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
              <TrendingDown className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{inventoryStatus.summary.low_count}</div>
              <p className="text-xs text-muted-foreground">Below minimum levels</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Normal Stock</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{inventoryStatus.summary.normal_count}</div>
              <p className="text-xs text-muted-foreground">Healthy stock levels</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Alerts Section */}
      {inventoryStatus && inventoryStatus.alerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              Critical Alerts
            </CardTitle>
            <CardDescription>Issues requiring immediate attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {inventoryStatus.alerts.slice(0, 5).map((alert, index) => (
                <Alert key={index} variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="flex items-center justify-between">
                      <span>{alert.message}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={getAlertPriorityColor(alert.priority)}>
                          {alert.priority}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(alert.created_at).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </AlertDescription>
                </Alert>
              ))}
              {inventoryStatus.alerts.length > 5 && (
                <p className="text-sm text-muted-foreground text-center">
                  +{inventoryStatus.alerts.length - 5} more alerts
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <Label htmlFor="search">Search Materials</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  id="search"
                  placeholder="Search by name or code..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-48">
              <Label htmlFor="category">Category</Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-48">
              <Label htmlFor="status">Stock Status</Label>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="low">Low Stock</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="overstocked">Overstocked</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Materials Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredMaterials.map((material) => {
          const stockStatus = getStockStatus(material);
          return (
            <Card key={material.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{material.material_name}</CardTitle>
                    <CardDescription>{material.description}</CardDescription>
                  </div>
                  <Badge variant="outline">{material.material_code}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Category and Status */}
                <div className="flex gap-2">
                  <Badge>{material.material_category}</Badge>
                  <Badge variant={getStatusBadgeVariant(stockStatus.status) as any}>
                    {stockStatus.status}
                  </Badge>
                </div>

                {/* Stock Level */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Stock Level</span>
                    <span className="font-medium">
                      {material.current_stock} {material.base_unit}
                    </span>
                  </div>
                  <Progress 
                    value={stockStatus.percentage} 
                    className="h-2"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Min: {material.minimum_stock}</span>
                    <span>Reorder: {material.reorder_point}</span>
                    <span>Max: {material.maximum_stock}</span>
                  </div>
                </div>

                {/* Supplier Info */}
                <div className="bg-muted/50 p-3 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Truck className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Supplier</span>
                  </div>
                  <p className="text-sm">{material.supplier_info.supplier_name}</p>
                  <p className="text-xs text-muted-foreground">
                    Code: {material.supplier_info.supplier_code}
                  </p>
                </div>

                {/* Cost Information */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <DollarSign className="h-3 w-3" />
                      Cost/Unit
                    </div>
                    <p className="font-medium">
                      £{material.cost_per_unit.toFixed(2)}/{material.base_unit}
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      Shelf Life
                    </div>
                    <p className="font-medium">{material.shelf_life_days} days</p>
                  </div>
                </div>

                {/* Storage Requirements */}
                <div className="text-xs">
                  <div className="flex items-center gap-1 text-muted-foreground mb-1">
                    <Thermometer className="h-3 w-3" />
                    Storage
                  </div>
                  <p>{material.storage_requirements}</p>
                </div>

                {/* Allergens */}
                {material.allergen_info.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2">Allergens:</p>
                    <div className="flex flex-wrap gap-1">
                      {material.allergen_info.map((allergen) => (
                        <Badge key={allergen} variant="destructive" className="text-xs">
                          {allergen}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Nutritional Info */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="text-center p-2 bg-muted/30 rounded">
                    <p className="font-medium">{material.calories_per_unit}</p>
                    <p className="text-muted-foreground">kcal</p>
                  </div>
                  <div className="text-center p-2 bg-muted/30 rounded">
                    <p className="font-medium">{material.protein_per_unit}g</p>
                    <p className="text-muted-foreground">protein</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    disabled={stockStatus.status !== 'critical' && stockStatus.status !== 'low'}
                  >
                    Reorder
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="flex-1"
                  >
                    Update Stock
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* No Results */}
      {filteredMaterials.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No materials found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your search terms or filters
            </p>
            <Button onClick={() => { setSearchTerm(''); setSelectedCategory('all'); setSelectedStatus('all'); }}>
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
