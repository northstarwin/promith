import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Badge } from './ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { Package, AlertTriangle, Plus, Filter, Flag, CheckCircle } from 'lucide-react';
import { InventoryItem } from '../data/types';

const InventoryTab = () => {
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([
    {
      id: '1',
      name: 'Pizza Base',
      category: 'Prep Items',
      currentStock: 25,
      unit: 'pieces',
      minimumThreshold: 20,
      maximumCapacity: 100,
      supplier: 'In-house',
      costPerUnit: 2.50,
      lastRestocked: '2025-08-11T08:00:00Z',
      location: 'Cold Storage',
      createdAt: '2025-08-01T00:00:00Z',
      updatedAt: '2025-08-11T08:00:00Z',
      isPrepItem: true,
      relatedTaskId: '3',
      flagged: true,
      flagReason: 'Low stock - below minimum threshold'
    },
    {
      id: '2',
      name: 'Boiled Rice',
      category: 'Prep Items',
      currentStock: 5,
      unit: 'kg',
      minimumThreshold: 10,
      maximumCapacity: 50,
      supplier: 'In-house',
      costPerUnit: 1.25,
      lastRestocked: '2025-08-10T06:00:00Z',
      location: 'Hot Hold',
      createdAt: '2025-08-01T00:00:00Z',
      updatedAt: '2025-08-10T06:00:00Z',
      isPrepItem: true,
      flagged: true,
      flagReason: 'Critical low - immediate prep required'
    },
    {
      id: '3',
      name: 'Tomatoes',
      category: 'Vegetables',
      currentStock: 15,
      unit: 'kg',
      minimumThreshold: 10,
      maximumCapacity: 50,
      supplier: 'Fresh Foods Ltd',
      costPerUnit: 3.20,
      lastRestocked: '2025-08-10T00:00:00Z',
      location: 'Walk-in Cooler',
      createdAt: '2025-08-01T00:00:00Z',
      updatedAt: '2025-08-10T00:00:00Z',
      isPrepItem: false
    },
    {
      id: '4',
      name: 'Pasta Sauce',
      category: 'Prep Items',
      currentStock: 8,
      unit: 'liters',
      minimumThreshold: 5,
      maximumCapacity: 25,
      supplier: 'In-house',
      costPerUnit: 4.50,
      lastRestocked: '2025-08-11T07:00:00Z',
      location: 'Cold Storage',
      createdAt: '2025-08-01T00:00:00Z',
      updatedAt: '2025-08-11T07:00:00Z',
      isPrepItem: true
    }
  ]);

  const [filters, setFilters] = useState({
    category: '',
    location: '',
    flagged: '',
    isPrepItem: ''
  });

  const [newItem, setNewItem] = useState<Partial<InventoryItem>>({
    name: '',
    category: '',
    currentStock: 0,
    unit: '',
    minimumThreshold: 0,
    maximumCapacity: 0,
    supplier: '',
    costPerUnit: 0,
    location: '',
    isPrepItem: false
  });

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const categories = ['Prep Items', 'Vegetables', 'Meat', 'Dairy', 'Dry Goods', 'Beverages', 'Condiments'];
  const locations = ['Walk-in Cooler', 'Freezer', 'Dry Storage', 'Cold Storage', 'Hot Hold', 'Bar'];
  const units = ['kg', 'liters', 'pieces', 'grams', 'ml', 'boxes', 'cans'];

  const filteredItems = inventoryItems.filter(item => {
    return (
      (!filters.category || item.category === filters.category) &&
      (!filters.location || item.location === filters.location) &&
      (!filters.flagged || (filters.flagged === 'true' ? item.flagged : !item.flagged)) &&
      (!filters.isPrepItem || (filters.isPrepItem === 'true' ? item.isPrepItem : !item.isPrepItem))
    );
  });

  const handleCreateItem = () => {
    if (newItem.name && newItem.category && newItem.unit) {
      const item: InventoryItem = {
        id: Date.now().toString(),
        name: newItem.name,
        category: newItem.category,
        currentStock: newItem.currentStock || 0,
        unit: newItem.unit,
        minimumThreshold: newItem.minimumThreshold || 0,
        maximumCapacity: newItem.maximumCapacity || 100,
        supplier: newItem.supplier || '',
        costPerUnit: newItem.costPerUnit || 0,
        location: newItem.location || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isPrepItem: newItem.isPrepItem || false,
        flagged: (newItem.currentStock || 0) < (newItem.minimumThreshold || 0),
        flagReason: (newItem.currentStock || 0) < (newItem.minimumThreshold || 0) ? 'Below minimum threshold' : undefined
      };
      setInventoryItems([...inventoryItems, item]);
      setNewItem({
        name: '',
        category: '',
        currentStock: 0,
        unit: '',
        minimumThreshold: 0,
        maximumCapacity: 0,
        supplier: '',
        costPerUnit: 0,
        location: '',
        isPrepItem: false
      });
      setIsCreateDialogOpen(false);
    }
  };

  const handleUpdateStock = (itemId: string, newStock: number) => {
    setInventoryItems(items => items.map(item => {
      if (item.id === itemId) {
        const updated = {
          ...item,
          currentStock: newStock,
          updatedAt: new Date().toISOString(),
          flagged: newStock < item.minimumThreshold,
          flagReason: newStock < item.minimumThreshold ? 'Below minimum threshold' : undefined
        };
        return updated;
      }
      return item;
    }));
  };

  const handleTaskCompletion = (taskId: string, producedAmount: number) => {
    // This function would be called when a prep task is completed
    // It updates the inventory based on the task completion
    setInventoryItems(items => items.map(item => {
      if (item.relatedTaskId === taskId) {
        const newStock = item.currentStock + producedAmount;
        return {
          ...item,
          currentStock: newStock,
          updatedAt: new Date().toISOString(),
          flagged: newStock < item.minimumThreshold,
          flagReason: newStock < item.minimumThreshold ? 'Below minimum threshold' : undefined
        };
      }
      return item;
    }));
  };

  const clearFlag = (itemId: string) => {
    setInventoryItems(items => items.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          flagged: false,
          flagReason: undefined,
          updatedAt: new Date().toISOString()
        };
      }
      return item;
    }));
  };

  const getStockLevelColor = (item: InventoryItem) => {
    if (item.flagged) return 'text-red-600';
    if (item.currentStock <= item.minimumThreshold * 1.2) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getStockLevelBadge = (item: InventoryItem) => {
    if (item.flagged) return <Badge variant="destructive">Low Stock</Badge>;
    if (item.currentStock <= item.minimumThreshold * 1.2) return <Badge variant="secondary">Warning</Badge>;
    return <Badge variant="default" className="bg-green-100 text-green-800">Good</Badge>;
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Inventory Management</h2>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Item
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Inventory Item</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Item Name</Label>
                <Input
                  id="name"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  placeholder="Item name"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select value={newItem.category} onValueChange={(value) => setNewItem({ ...newItem, category: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(category => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="unit">Unit</Label>
                  <Select value={newItem.unit} onValueChange={(value) => setNewItem({ ...newItem, unit: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                    <SelectContent>
                      {units.map(unit => (
                        <SelectItem key={unit} value={unit}>
                          {unit}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="currentStock">Current Stock</Label>
                  <Input
                    id="currentStock"
                    type="number"
                    value={newItem.currentStock}
                    onChange={(e) => setNewItem({ ...newItem, currentStock: parseFloat(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="costPerUnit">Cost per Unit</Label>
                  <Input
                    id="costPerUnit"
                    type="number"
                    step="0.01"
                    value={newItem.costPerUnit}
                    onChange={(e) => setNewItem({ ...newItem, costPerUnit: parseFloat(e.target.value) })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="minimumThreshold">Minimum Threshold</Label>
                  <Input
                    id="minimumThreshold"
                    type="number"
                    value={newItem.minimumThreshold}
                    onChange={(e) => setNewItem({ ...newItem, minimumThreshold: parseFloat(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="maximumCapacity">Maximum Capacity</Label>
                  <Input
                    id="maximumCapacity"
                    type="number"
                    value={newItem.maximumCapacity}
                    onChange={(e) => setNewItem({ ...newItem, maximumCapacity: parseFloat(e.target.value) })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="supplier">Supplier</Label>
                  <Input
                    id="supplier"
                    value={newItem.supplier}
                    onChange={(e) => setNewItem({ ...newItem, supplier: e.target.value })}
                    placeholder="Supplier name"
                  />
                </div>
                <div>
                  <Label htmlFor="location">Location</Label>
                  <Select value={newItem.location} onValueChange={(value) => setNewItem({ ...newItem, location: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent>
                      {locations.map(location => (
                        <SelectItem key={location} value={location}>
                          {location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isPrepItem"
                  checked={newItem.isPrepItem || false}
                  onChange={(e) => setNewItem({ ...newItem, isPrepItem: e.target.checked })}
                />
                <Label htmlFor="isPrepItem">This is a prep item</Label>
              </div>
              <Button onClick={handleCreateItem} className="w-full">
                Add Item
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label>Category</Label>
              <Select value={filters.category} onValueChange={(value) => setFilters({ ...filters, category: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All categories</SelectItem>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Location</Label>
              <Select value={filters.location} onValueChange={(value) => setFilters({ ...filters, location: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="All locations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All locations</SelectItem>
                  {locations.map(location => (
                    <SelectItem key={location} value={location}>
                      {location}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Prep Items</Label>
              <Select value={filters.isPrepItem} onValueChange={(value) => setFilters({ ...filters, isPrepItem: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="All items" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All items</SelectItem>
                  <SelectItem value="true">Prep items only</SelectItem>
                  <SelectItem value="false">Non-prep items</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={filters.flagged} onValueChange={(value) => setFilters({ ...filters, flagged: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All statuses</SelectItem>
                  <SelectItem value="true">Flagged items</SelectItem>
                  <SelectItem value="false">Normal items</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Flagged Items Alert */}
      {inventoryItems.some(item => item.flagged) && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">
            You have {inventoryItems.filter(item => item.flagged).length} items that need attention.
          </AlertDescription>
        </Alert>
      )}

      {/* Inventory Items */}
      <div className="grid gap-4">
        {filteredItems.map((item) => (
          <Card key={item.id} className={`hover:shadow-md transition-shadow ${item.flagged ? 'border-red-200' : ''}`}>
            <CardContent className="p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Package className="w-5 h-5 text-gray-600" />
                    <h3 className="font-semibold">{item.name}</h3>
                    <Badge variant="outline">{item.category}</Badge>
                    {item.isPrepItem && <Badge className="bg-orange-100 text-orange-800">Prep Item</Badge>}
                    {getStockLevelBadge(item)}
                    {item.flagged && (
                      <Flag className="w-4 h-4 text-red-600" />
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Current Stock</p>
                      <p className={`font-medium ${getStockLevelColor(item)}`}>
                        {item.currentStock} {item.unit}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">Min Threshold</p>
                      <p className="font-medium">{item.minimumThreshold} {item.unit}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Location</p>
                      <p className="font-medium">{item.location}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Cost per Unit</p>
                      <p className="font-medium">${item.costPerUnit.toFixed(2)}</p>
                    </div>
                  </div>

                  {item.flagged && item.flagReason && (
                    <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded">
                      <p className="text-red-800 text-sm font-medium">
                        <AlertTriangle className="w-4 h-4 inline mr-1" />
                        {item.flagReason}
                      </p>
                    </div>
                  )}

                  {item.isPrepItem && item.relatedTaskId && (
                    <div className="mt-2 p-2 bg-orange-50 border border-orange-200 rounded">
                      <p className="text-orange-800 text-sm">
                        <Package className="w-4 h-4 inline mr-1" />
                        Related to prep task #{item.relatedTaskId}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 flex-col">
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      placeholder="New stock"
                      className="w-24"
                      onBlur={(e) => {
                        const value = parseFloat(e.target.value);
                        if (!isNaN(value) && value >= 0) {
                          handleUpdateStock(item.id, value);
                          e.target.value = '';
                        }
                      }}
                    />
                    <Button size="sm" variant="outline">
                      Update
                    </Button>
                  </div>
                  {item.flagged && (
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => clearFlag(item.id)}
                      className="text-green-600 border-green-600 hover:bg-green-50"
                    >
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Clear Flag
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No inventory items found matching the current filters.
        </div>
      )}
    </div>
  );
};

export default InventoryTab;
