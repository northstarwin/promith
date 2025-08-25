import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useOnboarding } from '@/components/contexts/OnboardingContext';
import { Plus, Trash2, Package, Target, DollarSign } from 'lucide-react';

const InventoryStep: React.FC = () => {
  const { data, addInventoryItem, updateInventoryItem, removeInventoryItem } = useOnboarding();
  const { inventoryItems } = data;

  const [newItem, setNewItem] = useState({
    name: '',
    unit: '',
    currentStock: '',
    minStock: '',
    cost: '',
  });

  const handleAddItem = () => {
    if (newItem.name.trim() && newItem.unit && newItem.currentStock && newItem.cost) {
      addInventoryItem({
        name: newItem.name.trim(),
        unit: newItem.unit,
        currentStock: parseFloat(newItem.currentStock),
        minStock: parseFloat(newItem.minStock) || 0,
        cost: parseFloat(newItem.cost),
      });
      setNewItem({
        name: '',
        unit: '',
        currentStock: '',
        minStock: '',
        cost: '',
      });
    }
  };

  const handleUpdateItem = (id: string, field: string, value: any) => {
    updateInventoryItem(id, { [field]: value });
  };

  const commonIngredients = [
    { name: 'Tomatoes', unit: 'kg', suggestedStock: 10, suggestedMin: 2, estimatedCost: 3.50 },
    { name: 'Onions', unit: 'kg', suggestedStock: 8, suggestedMin: 2, estimatedCost: 2.80 },
    { name: 'Garlic', unit: 'kg', suggestedStock: 2, suggestedMin: 0.5, estimatedCost: 8.00 },
    { name: 'Olive Oil', unit: 'L', suggestedStock: 5, suggestedMin: 1, estimatedCost: 12.00 },
    { name: 'Chicken Breast', unit: 'kg', suggestedStock: 15, suggestedMin: 3, estimatedCost: 18.00 },
    { name: 'Ground Beef', unit: 'kg', suggestedStock: 10, suggestedMin: 2, estimatedCost: 22.00 },
    { name: 'Pasta', unit: 'kg', suggestedStock: 20, suggestedMin: 5, estimatedCost: 4.50 },
    { name: 'Rice', unit: 'kg', suggestedStock: 25, suggestedMin: 5, estimatedCost: 3.20 },
    { name: 'Flour', unit: 'kg', suggestedStock: 30, suggestedMin: 5, estimatedCost: 2.50 },
    { name: 'Salt', unit: 'kg', suggestedStock: 5, suggestedMin: 1, estimatedCost: 1.80 },
    { name: 'Black Pepper', unit: 'kg', suggestedStock: 1, suggestedMin: 0.2, estimatedCost: 25.00 },
    { name: 'Cheese (Mozzarella)', unit: 'kg', suggestedStock: 8, suggestedMin: 2, estimatedCost: 15.00 },
  ];

  const units = [
    'kg', 'g', 'L', 'ml', 'pieces', 'dozen', 'bags', 'bottles', 'cans', 'boxes', 'packs'
  ];

  const addCommonIngredient = (ingredient: typeof commonIngredients[0]) => {
    const exists = inventoryItems.some(item => 
      item.name.toLowerCase() === ingredient.name.toLowerCase()
    );
    
    if (!exists) {
      addInventoryItem({
        name: ingredient.name,
        unit: ingredient.unit,
        currentStock: ingredient.suggestedStock,
        minStock: ingredient.suggestedMin,
        cost: ingredient.estimatedCost,
      });
    }
  };

  const progress = Math.min((inventoryItems.length / 10) * 100, 100);
  const totalValue = inventoryItems.reduce((sum, item) => sum + (item.currentStock * item.cost), 0);

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Package className="w-8 h-8 text-purple-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Set Up Your Inventory
        </h2>
        <p className="text-gray-600">
          Add your key ingredients and track your stock levels
        </p>
        
        <div className="mt-4 flex items-center justify-center space-x-4">
          <div className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-medium">
              Goal: At least 10 inventory items
            </span>
          </div>
          <div className="text-sm text-gray-600">
            Progress: {inventoryItems.length}/10 ({Math.round(progress)}%)
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Add New Inventory Item */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <Plus className="w-5 h-5" />
              <span>Add Inventory Item</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="inventory-name">Item Name *</Label>
              <Input
                id="inventory-name"
                placeholder="e.g., Tomatoes, Chicken Breast"
                value={newItem.name}
                onChange={(e) => setNewItem(prev => ({ ...prev, name: e.target.value }))}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="inventory-unit">Unit *</Label>
                <Select
                  value={newItem.unit}
                  onValueChange={(value) => setNewItem(prev => ({ ...prev, unit: value }))}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {units.map((unit) => (
                      <SelectItem key={unit} value={unit}>
                        {unit}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="inventory-cost">Cost per Unit *</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="inventory-cost"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={newItem.cost}
                    onChange={(e) => setNewItem(prev => ({ ...prev, cost: e.target.value }))}
                    className="mt-1 pl-10"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="current-stock">Current Stock *</Label>
                <Input
                  id="current-stock"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0"
                  value={newItem.currentStock}
                  onChange={(e) => setNewItem(prev => ({ ...prev, currentStock: e.target.value }))}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="min-stock">Minimum Stock</Label>
                <Input
                  id="min-stock"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0"
                  value={newItem.minStock}
                  onChange={(e) => setNewItem(prev => ({ ...prev, minStock: e.target.value }))}
                  className="mt-1"
                />
              </div>
            </div>

            <Button
              onClick={handleAddItem}
              disabled={!newItem.name.trim() || !newItem.unit || !newItem.currentStock || !newItem.cost}
              className="w-full"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Item
            </Button>
          </CardContent>
        </Card>

        {/* Quick Add Common Items */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Common Ingredients</CardTitle>
            <p className="text-sm text-gray-600">
              Click to quickly add these common restaurant ingredients with suggested values
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {commonIngredients.map((ingredient) => {
                const exists = inventoryItems.some(item => 
                  item.name.toLowerCase() === ingredient.name.toLowerCase()
                );
                
                return (
                  <div
                    key={ingredient.name}
                    className={`flex justify-between items-center p-2 rounded border ${
                      exists ? 'bg-gray-100 border-gray-300' : 'bg-white border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex-1">
                      <div className="font-medium text-sm">{ingredient.name}</div>
                      <div className="text-xs text-gray-600">
                        {ingredient.suggestedStock} {ingredient.unit} • ${ingredient.estimatedCost}/{ingredient.unit}
                      </div>
                    </div>
                    <Button
                      variant={exists ? "secondary" : "outline"}
                      size="sm"
                      onClick={() => addCommonIngredient(ingredient)}
                      disabled={exists}
                    >
                      {exists ? '✓ Added' : '+ Add'}
                    </Button>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Inventory */}
      {inventoryItems.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex justify-between items-center">
              <span>Your Inventory ({inventoryItems.length} items)</span>
              <div className="text-sm font-normal text-gray-600">
                Total Value: ${totalValue.toFixed(2)}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b">
                  <tr className="text-left">
                    <th className="pb-2">Item Name</th>
                    <th className="pb-2">Current Stock</th>
                    <th className="pb-2">Min Stock</th>
                    <th className="pb-2">Cost/Unit</th>
                    <th className="pb-2">Total Value</th>
                    <th className="pb-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {inventoryItems.map((item) => (
                    <tr key={item.id} className="border-b last:border-b-0">
                      <td className="py-3">
                        <Input
                          value={item.name}
                          onChange={(e) => handleUpdateItem(item.id, 'name', e.target.value)}
                          className="border-0 p-1 text-sm"
                        />
                      </td>
                      <td className="py-3">
                        <div className="flex items-center space-x-1">
                          <Input
                            type="number"
                            step="0.01"
                            value={item.currentStock}
                            onChange={(e) => handleUpdateItem(item.id, 'currentStock', parseFloat(e.target.value))}
                            className="border-0 p-1 text-sm w-20"
                          />
                          <span className="text-xs text-gray-500">{item.unit}</span>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center space-x-1">
                          <Input
                            type="number"
                            step="0.01"
                            value={item.minStock}
                            onChange={(e) => handleUpdateItem(item.id, 'minStock', parseFloat(e.target.value))}
                            className="border-0 p-1 text-sm w-20"
                          />
                          <span className="text-xs text-gray-500">{item.unit}</span>
                        </div>
                      </td>
                      <td className="py-3">
                        <Input
                          type="number"
                          step="0.01"
                          value={item.cost}
                          onChange={(e) => handleUpdateItem(item.id, 'cost', parseFloat(e.target.value))}
                          className="border-0 p-1 text-sm w-20"
                        />
                      </td>
                      <td className="py-3 font-medium">
                        ${(item.currentStock * item.cost).toFixed(2)}
                      </td>
                      <td className="py-3">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeInventoryItem(item.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tips Section */}
      <Card className="bg-purple-50 border-purple-200">
        <CardContent className="p-4">
          <h3 className="font-semibold text-purple-900 mb-2 flex items-center">
            <span className="mr-2">💡</span>
            Inventory Tips
          </h3>
          <ul className="text-sm text-purple-800 space-y-1">
            <li>• Start with your most important ingredients - you can add more later</li>
            <li>• Set minimum stock levels to get alerts when running low</li>
            <li>• Include accurate costs for better profit tracking</li>
            <li>• Use consistent units (kg, L, pieces) for easier management</li>
            <li>• Don't worry about being perfect - you can adjust everything later</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default InventoryStep;
