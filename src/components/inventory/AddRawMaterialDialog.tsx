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
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/sonner';
import { Package, DollarSign, Truck, MapPin } from 'lucide-react';

import { RawMaterial, RawMaterialFormData } from '@/types/inventory';
import mockInventoryService from '@/services/mockInventoryService';

interface AddRawMaterialDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onMaterialAdded: (material: RawMaterial) => void;
}

const CATEGORIES = [
  'Vegetables', 'Meat', 'Dairy', 'Spices', 'Herbs', 
  'Cooking Oils', 'Grains', 'Seasonings', 'Beverages', 'Other'
];

const UNITS = [
  'kg', 'g', 'lbs', 'oz', 'L', 'ml', 'pieces', 'dozen', 'cases'
];

const VAT_RATES = [
  { value: 0, label: '0% (Zero-rated)' },
  { value: 5, label: '5% (Reduced rate)' },
  { value: 20, label: '20% (Standard rate)' }
];

export default function AddRawMaterialDialog({
  open,
  onOpenChange,
  onMaterialAdded
}: AddRawMaterialDialogProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<RawMaterialFormData>({
    item_name: '',
    item_number: '',
    category: '',
    current_stock: '',
    unit: '',
    minimum_threshold: '',
    maximum_capacity: '',
    cost_per_unit: '',
    vat_rate: '',
    supplier: '',
    supplier_contact: '',
    location: '',
    expiry_date: ''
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

    setLoading(true);
    
    try {
      const newMaterial = await mockInventoryService.addRawMaterialFromForm(formData);
      onMaterialAdded(newMaterial);
      onOpenChange(false);
      resetForm();
      toast.success('Raw material added successfully');
    } catch (error) {
      console.error('Error adding raw material:', error);
      toast.error('Failed to add raw material');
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
      cost_per_unit: '',
      vat_rate: '',
      supplier: '',
      supplier_contact: '',
      location: '',
      expiry_date: ''
    });
  };

  const handleInputChange = (field: keyof RawMaterialFormData, value: string) => {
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
            <Package className="h-5 w-5" />
            Add New Raw Material
          </DialogTitle>
         
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="h-4 w-4" />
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
                    placeholder="e.g., Organic Tomatoes"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="item_number">Item Number / Barcode</Label>
                  <Input
                    id="item_number"
                    value={formData.item_number}
                    onChange={(e) => handleInputChange('item_number', e.target.value)}
                    placeholder="e.g., RAW001 or barcode"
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
                      {CATEGORIES.map(category => (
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
                    placeholder="10"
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
                    placeholder="100"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Financial Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Financial Information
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
                  <Label htmlFor="vat_rate">VAT Rate</Label>
                  <Select
                    value={formData.vat_rate}
                    onValueChange={(value) => handleInputChange('vat_rate', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select VAT rate" />
                    </SelectTrigger>
                    <SelectContent>
                      {VAT_RATES.map(rate => (
                        <SelectItem key={rate.value} value={rate.value.toString()}>
                          {rate.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Supplier & Location */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Truck className="h-4 w-4" />
                Supplier & Location
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="supplier">Supplier</Label>
                  <Input
                    id="supplier"
                    value={formData.supplier}
                    onChange={(e) => handleInputChange('supplier', e.target.value)}
                    placeholder="e.g., Fresh Farm Supplies"
                  />
                </div>
                <div>
                  <Label htmlFor="supplier_contact">Supplier Contact</Label>
                  <Input
                    id="supplier_contact"
                    value={formData.supplier_contact}
                    onChange={(e) => handleInputChange('supplier_contact', e.target.value)}
                    placeholder="e.g., sales@freshfarm.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="location">Storage Location</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    placeholder="e.g., Cold Storage A"
                  />
                </div>
                <div>
                  <Label htmlFor="expiry_date">Expiry Date</Label>
                  <Input
                    id="expiry_date"
                    type="date"
                    value={formData.expiry_date}
                    onChange={(e) => handleInputChange('expiry_date', e.target.value)}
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
              {loading ? 'Adding...' : 'Add Raw Material'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
