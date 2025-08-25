import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Plus, 
  Printer, 
  RefreshCw, 
  Filter,
  Package,
  ChefHat,
  AlertTriangle,
  TrendingDown,
  DollarSign,
  Upload
} from 'lucide-react';
import { toast } from '@/components/ui/sonner';

import { 
  RawMaterial, 
  PrepItem, 
  InventoryFilters, 
  SortOptions, 
  InventoryStats 
} from '@/types/inventory';
import mockInventoryService from '@/services/mockInventoryService';
import RawMaterialsTab from './RawMaterialsTab';
import PrepItemsTab from './PrepItemsTab';
import AddRawMaterialDialog from './AddRawMaterialDialog';
import AddPrepItemDialog from './AddPrepItemDialog';
import InventoryPrintDialog from './InventoryPrintDialog';
import RecordWasteDialog from './RecordWasteDialog';

export default function NewInventoryDashboard() {
  // State management
  const [activeTab, setActiveTab] = useState<'raw-materials' | 'prep-items'>('raw-materials');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Data state
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);
  const [prepItems, setPrepItems] = useState<PrepItem[]>([]);
  const [stats, setStats] = useState<InventoryStats | null>(null);
  
  // UI state
  const [showAddRawMaterial, setShowAddRawMaterial] = useState(false);
  const [showAddPrepItem, setShowAddPrepItem] = useState(false);
  const [showPrintDialog, setShowPrintDialog] = useState(false);
  const [showRecordWaste, setShowRecordWaste] = useState(false);
  
  // Filter and sort state
  const [filters, setFilters] = useState<InventoryFilters>({
    search: '',
    category: 'all',
    status: 'all',
    supplier: 'all',
    location: 'all'
  });
  
  const [sortOptions, setSortOptions] = useState<SortOptions>({
    field: 'item_name',
    direction: 'asc'
  });

  // Load data on mount
  useEffect(() => {
    loadInventoryData();
  }, []);

  const loadInventoryData = async () => {
    try {
      setLoading(true);
      const [rawMaterialsData, prepItemsData] = await Promise.all([
        mockInventoryService.getRawMaterials(),
        mockInventoryService.getPrepItems()
      ]);
      
      setRawMaterials(rawMaterialsData);
      setPrepItems(prepItemsData);
      setStats(mockInventoryService.getInventoryStats());
      
      toast.success('Inventory data loaded successfully');
    } catch (error) {
      console.error('Error loading inventory data:', error);
      toast.error('Failed to load inventory data');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadInventoryData();
    setRefreshing(false);
    toast.success('Inventory data refreshed');
  };

  const handleAddRawMaterial = () => {
    setShowAddRawMaterial(true);
  };

  const handleAddPrepItem = () => {
    setShowAddPrepItem(true);
  };

  const handleRawMaterialAdded = (newMaterial: RawMaterial) => {
    setRawMaterials(prev => [newMaterial, ...prev]);
    setStats(mockInventoryService.getInventoryStats());
    toast.success(`Raw material "${newMaterial.item_name}" added successfully`);
  };

  const handlePrepItemAdded = (newItem: PrepItem) => {
    setPrepItems(prev => [newItem, ...prev]);
    setStats(mockInventoryService.getInventoryStats());
    toast.success(`Prep item "${newItem.item_name}" added successfully`);
  };

  const handleStockUpdate = async (itemId: string, newStock: number, itemType: 'raw_material' | 'prep_item') => {
    try {
      await mockInventoryService.updateStock(itemId, newStock, itemType);
      
      if (itemType === 'raw_material') {
        const updatedMaterials = await mockInventoryService.getRawMaterials();
        setRawMaterials(updatedMaterials);
      } else {
        const updatedItems = await mockInventoryService.getPrepItems();
        setPrepItems(updatedItems);
      }
      
      setStats(mockInventoryService.getInventoryStats());
      toast.success('Stock updated successfully');
    } catch (error) {
      console.error('Error updating stock:', error);
      toast.error('Failed to update stock');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading inventory data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      
      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search items..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="pl-10"
              />
            </div>
            <Select
              value={filters.category}
              onValueChange={(value) => setFilters(prev => ({ ...prev, category: value }))}
            >
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {activeTab === 'raw-materials' ? (
                  <>
                    <SelectItem value="Vegetables">Vegetables</SelectItem>
                    <SelectItem value="Meat">Meat</SelectItem>
                    <SelectItem value="Dairy">Dairy</SelectItem>
                    <SelectItem value="Spices">Spices</SelectItem>
                    <SelectItem value="Herbs">Herbs</SelectItem>
                    <SelectItem value="Cooking Oils">Cooking Oils</SelectItem>
                    <SelectItem value="Grains">Grains</SelectItem>
                    <SelectItem value="Seasonings">Seasonings</SelectItem>
                  </>
                ) : (
                  <>
                    <SelectItem value="Bakery">Bakery</SelectItem>
                    <SelectItem value="Condiments">Condiments</SelectItem>
                    <SelectItem value="Prep Vegetables">Prep Vegetables</SelectItem>
                    <SelectItem value="Meat Prep">Meat Prep</SelectItem>
                    <SelectItem value="Dough">Dough</SelectItem>
                    <SelectItem value="Salads">Salads</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
            <Select
              value={filters.status}
              onValueChange={(value) => setFilters(prev => ({ ...prev, status: value as any }))}
            >
              <SelectTrigger className="w-full sm:w-32">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="overstocked">Overstocked</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleRefresh}
                disabled={refreshing}
                className="whitespace-nowrap"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowPrintDialog(true)}
                className="whitespace-nowrap"
              >
                <Printer className="h-4 w-4 mr-2" />
            
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <TabsList>
            <TabsTrigger value="raw-materials" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Raw Materials ({rawMaterials.length})
            </TabsTrigger>
            <TabsTrigger value="prep-items" className="flex items-center gap-2">
              <ChefHat className="h-4 w-4" />
              Prep Items ({prepItems.length})
            </TabsTrigger>
          </TabsList>
          
          <div className="flex items-center gap-3">
            <Button
              onClick={activeTab === 'raw-materials' ? handleAddRawMaterial : handleAddPrepItem}
              className="bg-blue-100 hover:bg-blue-200 text-blue-700 border border-blue-200"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
            
            <Button
              onClick={() => setShowRecordWaste(true)}
              className="bg-red-100 hover:bg-red-200 text-red-700 border border-red-200"
            >
              <AlertTriangle className="h-4 w-4 mr-2" />
              Record Waste
            </Button>
            
            <Button
              variant="outline"
              onClick={() => {
                // TODO: Handle import functionality
                toast.info('Import functionality coming soon');
              }}
            >
              <Upload className="h-4 w-4 mr-2" />
              Import
            </Button>
          </div>
        </div>

        <TabsContent value="raw-materials">
          <RawMaterialsTab
            materials={rawMaterials}
            filters={filters}
            sortOptions={sortOptions}
            onStockUpdate={handleStockUpdate}
            onSortChange={setSortOptions}
          />
        </TabsContent>

        <TabsContent value="prep-items">
          <PrepItemsTab
            items={prepItems}
            filters={filters}
            sortOptions={sortOptions}
            onStockUpdate={handleStockUpdate}
            onSortChange={setSortOptions}
          />
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <AddRawMaterialDialog
        open={showAddRawMaterial}
        onOpenChange={setShowAddRawMaterial}
        onMaterialAdded={handleRawMaterialAdded}
      />

      <AddPrepItemDialog
        open={showAddPrepItem}
        onOpenChange={setShowAddPrepItem}
        onItemAdded={handlePrepItemAdded}
      />

      <InventoryPrintDialog
        open={showPrintDialog}
        onOpenChange={setShowPrintDialog}
        rawMaterials={rawMaterials}
        prepItems={prepItems}
      />

      <RecordWasteDialog
        open={showRecordWaste}
        onOpenChange={setShowRecordWaste}
        rawMaterials={rawMaterials}
        prepItems={prepItems}
        onWasteRecorded={() => {
          // Refresh data after waste is recorded
          loadInventoryData();
        }}
      />
    </div>
  );
}
