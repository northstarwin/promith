import React, { useState, useEffect } from 'react';
import { 
  Dialog, 
  DialogContent, 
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
import { 
  ChefHat, 
  Save, 
  X,
  AlertTriangle
} from 'lucide-react';
import { toast } from '@/components/ui/sonner';

import { PrepItem } from '@/types/inventory';
import mockInventoryService from '@/services/mockInventoryService';

interface EditPrepItemModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: PrepItem | null;
  onItemUpdated: (updatedItem: PrepItem) => void;
}

export default function EditPrepItemModal({
  open,
  onOpenChange,
  item,
  onItemUpdated
}: EditPrepItemModalProps) {
  const [formData, setFormData] = useState({
    item_name: '',
    item_number: '',
    category: '',
    cost_per_unit: 0,
    unit: '',
    minimum_threshold: 0,
    maximum_capacity: 0,
    current_stock: 0,
    location: '',
    prep_time_minutes: 0,
    shelf_life_hours: 0
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Initialize form data when item changes
  useEffect(() => {
    if (item) {
      setFormData({
        item_name: item.item_name,
        item_number: item.item_number,
        category: item.category,
        cost_per_unit: item.cost_per_unit,
        unit: item.unit,
        minimum_threshold: item.minimum_threshold,
        maximum_capacity: item.maximum_capacity,
        current_stock: item.current_stock,
        location: item.location || '',
        prep_time_minutes: item.prep_time_minutes,
        shelf_life_hours: item.shelf_life_hours
      });
      setErrors({});
    }
  }, [item]);

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.item_name.trim()) {
      newErrors.item_name = 'Item name is required';
    }

    if (!formData.category.trim()) {
      newErrors.category = 'Category is required';
    }

    if (formData.cost_per_unit <= 0) {
      newErrors.cost_per_unit = 'Cost per unit must be greater than 0';
    }

    if (!formData.unit.trim()) {
      newErrors.unit = 'Unit of measure is required';
    }

    if (formData.minimum_threshold < 0) {
      newErrors.minimum_threshold = 'Minimum threshold cannot be negative';
    }

    if (formData.maximum_capacity <= formData.minimum_threshold) {
      newErrors.maximum_capacity = 'Maximum capacity must be greater than minimum threshold';
    }

    if (formData.current_stock < 0) {
      newErrors.current_stock = 'Current stock cannot be negative';
    }

    if (formData.prep_time_minutes <= 0) {
      newErrors.prep_time_minutes = 'Prep time must be greater than 0';
    }

    if (formData.shelf_life_hours <= 0) {
      newErrors.shelf_life_hours = 'Shelf life must be greater than 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!item || !validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const updatedItem = await mockInventoryService.updatePrepItem(
        item.item_id, 
        formData
      );
      
      onItemUpdated(updatedItem);
      onOpenChange(false);
      toast.success(`Prep item "${formData.item_name}" updated successfully`);
    } catch (error) {
      console.error('Error updating prep item:', error);
      toast.error('Failed to update prep item');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
    setErrors({});
  };

  if (!item) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ChefHat className="h-5 w-5" />
            Edit Prep Item - {item.item_name}
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="item_name">Item Name *</Label>
                <Input
                  id="item_name"
                  value={formData.item_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, item_name: e.target.value }))}
                  className={errors.item_name ? 'border-red-500' : ''}
                />
                {errors.item_name && (
                  <p className="text-sm text-red-500 mt-1">{errors.item_name}</p>
                )}
              </div>

              <div>
                <Label htmlFor="item_number">Item Number</Label>
                <Input
                  id="item_number"
                  value={formData.item_number}
                  onChange={(e) => setFormData(prev => ({ ...prev, item_number: e.target.value }))}
                  placeholder="Auto-generated if empty"
                />
              </div>

              <div>
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger className={errors.category ? 'border-red-500' : ''}>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Bakery">Bakery</SelectItem>
                    <SelectItem value="Condiments">Condiments</SelectItem>
                    <SelectItem value="Prep Vegetables">Prep Vegetables</SelectItem>
                    <SelectItem value="Meat Prep">Meat Prep</SelectItem>
                    <SelectItem value="Dough">Dough</SelectItem>
                    <SelectItem value="Salads">Salads</SelectItem>
                  </SelectContent>
                </Select>
                {errors.category && (
                  <p className="text-sm text-red-500 mt-1">{errors.category}</p>
                )}
              </div>

              <div>
                <Label htmlFor="location">Storage Location</Label>
                <Select
                  value={formData.location}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, location: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select storage location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Walk-in Cooler">Walk-in Cooler</SelectItem>
                    <SelectItem value="Freezer">Freezer</SelectItem>
                    <SelectItem value="Prep Station">Prep Station</SelectItem>
                    <SelectItem value="Hot Hold">Hot Hold</SelectItem>
                    <SelectItem value="Cold Hold">Cold Hold</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Cost & Stock Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Stock & Timing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="cost_per_unit">Cost per Unit (£) *</Label>
                  <Input
                    id="cost_per_unit"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.cost_per_unit}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      cost_per_unit: parseFloat(e.target.value) || 0 
                    }))}
                    className={errors.cost_per_unit ? 'border-red-500' : ''}
                  />
                  {errors.cost_per_unit && (
                    <p className="text-sm text-red-500 mt-1">{errors.cost_per_unit}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="unit">Unit *</Label>
                  <Select
                    value={formData.unit}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, unit: value }))}
                  >
                    <SelectTrigger className={errors.unit ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="portions">Portions</SelectItem>
                      <SelectItem value="kg">Kilograms (kg)</SelectItem>
                      <SelectItem value="g">Grams (g)</SelectItem>
                      <SelectItem value="l">Litres (l)</SelectItem>
                      <SelectItem value="pcs">Pieces (pcs)</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.unit && (
                    <p className="text-sm text-red-500 mt-1">{errors.unit}</p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="current_stock">Current Stock *</Label>
                <Input
                  id="current_stock"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.current_stock}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    current_stock: parseFloat(e.target.value) || 0 
                  }))}
                  className={errors.current_stock ? 'border-red-500' : ''}
                />
                {errors.current_stock && (
                  <p className="text-sm text-red-500 mt-1">{errors.current_stock}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="minimum_threshold">Min Threshold *</Label>
                  <Input
                    id="minimum_threshold"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.minimum_threshold}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      minimum_threshold: parseFloat(e.target.value) || 0 
                    }))}
                    className={errors.minimum_threshold ? 'border-red-500' : ''}
                  />
                  {errors.minimum_threshold && (
                    <p className="text-sm text-red-500 mt-1">{errors.minimum_threshold}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="maximum_capacity">Max Capacity *</Label>
                  <Input
                    id="maximum_capacity"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.maximum_capacity}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      maximum_capacity: parseFloat(e.target.value) || 0 
                    }))}
                    className={errors.maximum_capacity ? 'border-red-500' : ''}
                  />
                  {errors.maximum_capacity && (
                    <p className="text-sm text-red-500 mt-1">{errors.maximum_capacity}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="prep_time_minutes">Prep Time (minutes) *</Label>
                  <Input
                    id="prep_time_minutes"
                    type="number"
                    min="1"
                    value={formData.prep_time_minutes}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      prep_time_minutes: parseInt(e.target.value) || 0 
                    }))}
                    className={errors.prep_time_minutes ? 'border-red-500' : ''}
                  />
                  {errors.prep_time_minutes && (
                    <p className="text-sm text-red-500 mt-1">{errors.prep_time_minutes}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="shelf_life_hours">Shelf Life (hours) *</Label>
                  <Input
                    id="shelf_life_hours"
                    type="number"
                    min="1"
                    value={formData.shelf_life_hours}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      shelf_life_hours: parseInt(e.target.value) || 0 
                    }))}
                    className={errors.shelf_life_hours ? 'border-red-500' : ''}
                  />
                  {errors.shelf_life_hours && (
                    <p className="text-sm text-red-500 mt-1">{errors.shelf_life_hours}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={isSubmitting}
          >
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            <Save className="h-4 w-4 mr-2" />
            {isSubmitting ? 'Updating...' : 'Update Item'}
          </Button>
        </div>

        {Object.keys(errors).length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mt-4">
            <div className="flex">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Please correct the following errors:
                </h3>
                <ul className="mt-2 text-sm text-red-700 list-disc list-inside">
                  {Object.values(errors).map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
