import React, { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/components/ui/sonner';
import { ChefHat, Clock, DollarSign, MapPin } from 'lucide-react';

import { PrepItem, PrepItemFormData } from '@/types/inventory';
import mockInventoryService from '@/services/mockInventoryService';

interface AddPrepItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onItemAdded: (item: PrepItem) => void;
}

const PREP_CATEGORIES = [
  'Bakery', 'Condiments', 'Prep Vegetables', 'Meat Prep', 
  'Dough', 'Salads', 'Sauces', 'Garnishes', 'Other'
];

const UNITS = [
  'portions', 'kg', 'g', 'L', 'ml', 'pieces', 'dozen', 'trays'
];

export default function AddPrepItemDialog({
  open,
  onOpenChange,
  onItemAdded
}: AddPrepItemDialogProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<PrepItemFormData>({
    item_name: '',
    item_number: '',
    category: '',
    current_stock: '',
    unit: '',
    minimum_threshold: '',
    maximum_capacity: '',
    prep_time_minutes: '',
    shelf_life_hours: '',
    location: '',
    cost_per_unit: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.item_name.trim()) {
      toast.error('Item name is required');
      return;
    }
    
    if (!formData.category) {
      toast.error('Category is required');
      return;
    }
    
    if (!formData.unit) {
      toast.error('Unit is required');
      return;
    }
    
    if (!formData.cost_per_unit || parseFloat(formData.cost_per_unit) <= 0) {
      toast.error('Valid cost per unit is required');
      return;
    }

    if (!formData.prep_time_minutes || parseFloat(formData.prep_time_minutes) <= 0) {
      toast.error('Prep time is required');
      return;
    }

    setLoading(true);
    
    try {
      const newItem = await mockInventoryService.addPrepItemFromForm(formData);
      onItemAdded(newItem);
      onOpenChange(false);
      resetForm();
      toast.success('Prep item added successfully');
    } catch (error) {
      console.error('Error adding prep item:', error);
      toast.error('Failed to add prep item');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      item_name: '',
      item_number: '',
      category: '',
      current_stock: '',
      unit: '',
      minimum_threshold: '',
      maximum_capacity: '',
      prep_time_minutes: '',
      shelf_life_hours: '',
      location: '',
      cost_per_unit: ''
    });
  };

  const handleInputChange = (field: keyof PrepItemFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCancel = () => {
    onOpenChange(false);
    resetForm();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ChefHat className="h-5 w-5" />
            Add New Prep Item
          </DialogTitle>
          <DialogDescription>
            Add a new prep item to your inventory with preparation details and shelf life information.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <ChefHat className="h-4 w-4" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="item_name">
                    Item Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="item_name"
                    value={formData.item_name}
                    onChange={(e) => handleInputChange('item_name', e.target.value)}
                    placeholder="e.g., Garlic Bread"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="item_number">Item Number</Label>
                  <Input
                    id="item_number"
                    value={formData.item_number}
                    onChange={(e) => handleInputChange('item_number', e.target.value)}
                    placeholder="e.g., PREP001"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">
                    Category <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => handleInputChange('category', value)}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {PREP_CATEGORIES.map(category => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="unit">
                    Unit <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.unit}
                    onValueChange={(value) => handleInputChange('unit', value)}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                    <SelectContent>
                      {UNITS.map(unit => (
                        <SelectItem key={unit} value={unit}>
                          {unit}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stock Management */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Stock Management</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="current_stock">Initial Stock</Label>
                  <Input
                    id="current_stock"
                    type="number"
                    value={formData.current_stock}
                    onChange={(e) => handleInputChange('current_stock', e.target.value)}
                    placeholder="0"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div>
                  <Label htmlFor="minimum_threshold">Minimum Threshold</Label>
                  <Input
                    id="minimum_threshold"
                    type="number"
                    value={formData.minimum_threshold}
                    onChange={(e) => handleInputChange('minimum_threshold', e.target.value)}
                    placeholder="5"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div>
                  <Label htmlFor="maximum_capacity">Maximum Capacity</Label>
                  <Input
                    id="maximum_capacity"
                    type="number"
                    value={formData.maximum_capacity}
                    onChange={(e) => handleInputChange('maximum_capacity', e.target.value)}
                    placeholder="50"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Preparation Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Preparation Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="prep_time_minutes">
                    Prep Time (minutes) <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="prep_time_minutes"
                    type="number"
                    value={formData.prep_time_minutes}
                    onChange={(e) => handleInputChange('prep_time_minutes', e.target.value)}
                    placeholder="30"
                    min="1"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="shelf_life_hours">Shelf Life (hours)</Label>
                  <Input
                    id="shelf_life_hours"
                    type="number"
                    value={formData.shelf_life_hours}
                    onChange={(e) => handleInputChange('shelf_life_hours', e.target.value)}
                    placeholder="24"
                    min="1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Financial & Location */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Financial & Location
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="cost_per_unit">
                    Cost per Unit (£) <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="cost_per_unit"
                    type="number"
                    value={formData.cost_per_unit}
                    onChange={(e) => handleInputChange('cost_per_unit', e.target.value)}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="location">Storage Location</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    placeholder="e.g., Prep Area, Cold Storage"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Adding...' : 'Add Prep Item'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
