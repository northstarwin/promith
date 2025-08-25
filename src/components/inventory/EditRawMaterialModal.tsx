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
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Package, 
  Save, 
  X,
  AlertTriangle,
  Trash2
} from 'lucide-react';
import { toast } from '@/components/ui/sonner';

import { RawMaterial, StockBatch, RawMaterialFormData } from '@/types/inventory';
import mockInventoryService from '@/services/mockInventoryService';

interface EditRawMaterialModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  material: RawMaterial | null;
  selectedBatch?: StockBatch | null;
  onMaterialUpdated: (updatedMaterial: RawMaterial) => void;
}

export default function EditRawMaterialModal({
  open,
  onOpenChange,
  material,
  selectedBatch,
  onMaterialUpdated
}: EditRawMaterialModalProps) {
  const [formData, setFormData] = useState({
    item_name: '',
    item_number: '',
    category: '',
    supplier: '',
    cost_per_unit: 0,
    unit: '',
    minimum_threshold: 0,
    maximum_capacity: 0,
    current_stock: 0,
    location: '',
    vat_rate: 20,
    supplier_contact: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Initialize form data when material or selectedBatch changes
  useEffect(() => {
    if (material) {
      // If a specific batch is selected, use its data; otherwise use material data
      if (selectedBatch) {
        setFormData({
          item_name: material.item_name,
          item_number: selectedBatch.item_number,
          category: material.category,
          supplier: selectedBatch.supplier_name,
          cost_per_unit: Number(selectedBatch.cost_per_unit),
          unit: material.unit,
          minimum_threshold: Number(material.minimum_threshold),
          maximum_capacity: Number(material.maximum_capacity),
          current_stock: Number(selectedBatch.stock_quantity),
          location: selectedBatch.location,
          vat_rate: Number(selectedBatch.vat_rate),
          supplier_contact: material.supplier_contact || ''
        });
      } else {
        setFormData({
          item_name: material.item_name,
          item_number: material.item_number,
          category: material.category,
          supplier: material.supplier,
          cost_per_unit: Number(material.cost_per_unit),
          unit: material.unit,
          minimum_threshold: Number(material.minimum_threshold),
          maximum_capacity: Number(material.maximum_capacity),
          current_stock: Number(material.current_stock),
          location: material.location || '',
          vat_rate: Number(material.vat_rate) || 20,
          supplier_contact: material.supplier_contact || ''
        });
      }
      setErrors({});
    }
  }, [material, selectedBatch]);

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.item_name.trim()) {
      newErrors.item_name = 'Item name is required';
    }

    if (!formData.category.trim()) {
      newErrors.category = 'Category is required';
    }

    if (!formData.supplier.trim()) {
      newErrors.supplier = 'Supplier is required';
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

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!material || !validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      if (selectedBatch) {
        // Update specific batch with all fields
        const updateData = {
          stock_quantity: formData.current_stock,
          cost_per_unit: formData.cost_per_unit,
          supplier_name: formData.supplier,
          location: formData.location,
          vat_rate: formData.vat_rate,
          // Only include expiry_date if it's different from current
          ...(selectedBatch.expiry_date !== undefined && { expiry_date: selectedBatch.expiry_date })
        };
        
        const updatedBatch = await mockInventoryService.updateStockBatchComplete(
          selectedBatch.batch_id,
          updateData
        );
        
        // Get the updated material (stock will be recalculated automatically)
        const updatedMaterial = await mockInventoryService.getRawMaterialById(material.item_id);
        
        onMaterialUpdated(updatedMaterial);
        onOpenChange(false);
        toast.success(`Stock batch "${formData.item_number}" updated successfully`);
      } else {
        // Update main material
        const updatedMaterial = await mockInventoryService.updateRawMaterial(
          material.item_id, 
          formData
        );
        
        onMaterialUpdated(updatedMaterial);
        onOpenChange(false);
        toast.success(`Raw material "${formData.item_name}" updated successfully`);
      }
    } catch (error) {
      console.error('Error updating raw material:', error);
      toast.error('Failed to update raw material');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
    setErrors({});
  };

  const handleDelete = async () => {
    if (!selectedBatch) {
      toast.error('No batch selected for deletion');
      return;
    }

    setIsDeleting(true);
    
    try {
      await mockInventoryService.deleteStockBatch(selectedBatch.batch_id);
      
      // Get the updated material (stock will be recalculated automatically)
      const updatedMaterial = await mockInventoryService.getRawMaterialById(material.item_id);
      
      onMaterialUpdated(updatedMaterial);
      onOpenChange(false);
      setShowDeleteConfirm(false);
      toast.success(`Stock batch "${selectedBatch.item_number}" deleted successfully`);
    } catch (error) {
      console.error('Error deleting stock batch:', error);
      toast.error('Failed to delete stock batch');
    } finally {
      setIsDeleting(false);
    }
  };

  if (!material) return null;

  return (
    <>
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Edit Raw Material - {material.item_name}
            {selectedBatch && (
              <Badge variant="outline" className="ml-2">
                Item #{selectedBatch.item_number}
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        {/* Batch Information Banner */}
        {selectedBatch && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Package className="h-4 w-4 text-blue-600" />
              <span className="font-medium text-blue-900">Editing Specific Batch</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Batch ID:</span>
                <p className="font-medium">{selectedBatch.batch_id}</p>
              </div>
              <div>
                <span className="text-gray-600">Received:</span>
                <p className="font-medium">{new Date(selectedBatch.received_date).toLocaleDateString()}</p>
              </div>
              <div>
                <span className="text-gray-600">Expiry:</span>
                <p className="font-medium">
                  {selectedBatch.expiry_date ? new Date(selectedBatch.expiry_date).toLocaleDateString() : 'N/A'}
                </p>
              </div>
              <div>
                <span className="text-gray-600">Batch Value:</span>
                <p className="font-medium">£{selectedBatch.batch_value.toFixed(2)}</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Basic Information */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              </div>

              <div>
                <Label htmlFor="description">Supplier Contact</Label>
                <Input
                  id="supplier_contact"
                  value={formData.supplier_contact}
                  onChange={(e) => setFormData(prev => ({ ...prev, supplier_contact: e.target.value }))}
                  placeholder="Optional supplier contact"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                      <SelectItem value="Vegetables">Vegetables</SelectItem>
                      <SelectItem value="Meat">Meat</SelectItem>
                      <SelectItem value="Dairy">Dairy</SelectItem>
                      <SelectItem value="Spices">Spices</SelectItem>
                      <SelectItem value="Herbs">Herbs</SelectItem>
                      <SelectItem value="Cooking Oils">Cooking Oils</SelectItem>
                      <SelectItem value="Grains">Grains</SelectItem>
                      <SelectItem value="Seasonings">Seasonings</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.category && (
                    <p className="text-sm text-red-500 mt-1">{errors.category}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="supplier">Supplier *</Label>
                  <Select
                    value={formData.supplier}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, supplier: value }))}
                  >
                    <SelectTrigger className={errors.supplier ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Select supplier" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Dairy Fresh Co">Dairy Fresh Co</SelectItem>
                      <SelectItem value="Premium Dairy Ltd">Premium Dairy Ltd</SelectItem>
                      <SelectItem value="Fresh Farm Co">Fresh Farm Co</SelectItem>
                      <SelectItem value="Local Growers">Local Growers</SelectItem>
                      <SelectItem value="Premium Meats Ltd">Premium Meats Ltd</SelectItem>
                      <SelectItem value="Mediterranean Imports">Mediterranean Imports</SelectItem>
                      <SelectItem value="Organic Gardens">Organic Gardens</SelectItem>
                      <SelectItem value="FreshCorp Ltd">FreshCorp Ltd</SelectItem>
                      <SelectItem value="Premium Meats">Premium Meats</SelectItem>
                      <SelectItem value="Local Farm Co">Local Farm Co</SelectItem>
                      <SelectItem value="Organic Supplies">Organic Supplies</SelectItem>
                      <SelectItem value="City Wholesale">City Wholesale</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.supplier && (
                    <p className="text-sm text-red-500 mt-1">{errors.supplier}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cost & Stock Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Cost & Stock</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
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
                  onWheel={(e) => e.currentTarget.blur()}
                  className={errors.cost_per_unit ? 'border-red-500' : ''}
                />
                {errors.cost_per_unit && (
                  <p className="text-sm text-red-500 mt-1">{errors.cost_per_unit}</p>
                )}
              </div>

                <div>
                  <Label htmlFor="unit">Unit of Measure *</Label>
                  <Select
                    value={formData.unit}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, unit: value }))}
                  >
                    <SelectTrigger className={errors.unit ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kg">Kilograms (kg)</SelectItem>
                      <SelectItem value="g">Grams (g)</SelectItem>
                      <SelectItem value="l">Litres (l)</SelectItem>
                      <SelectItem value="ml">Millilitres (ml)</SelectItem>
                      <SelectItem value="pcs">Pieces (pcs)</SelectItem>
                      <SelectItem value="packs">Packs</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.unit && (
                    <p className="text-sm text-red-500 mt-1">{errors.unit}</p>
                  )}
                </div>              <div>
                <Label htmlFor="current_stock">
                  {selectedBatch ? 'Batch Stock Quantity *' : 'Current Stock Level *'}
                </Label>
                <Input
                  id="current_stock"
                  type="number"
                  step="1"
                  min="0"
                  value={formData.current_stock}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    current_stock: parseInt(e.target.value) || 0 
                  }))}
                  onWheel={(e) => e.currentTarget.blur()} // Prevent scroll wheel changes
                  className={errors.current_stock ? 'border-red-500' : ''}
                />
                {errors.current_stock && (
                  <p className="text-sm text-red-500 mt-1">{errors.current_stock}</p>
                )}
                {selectedBatch && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Editing batch quantity only. Total material stock will be recalculated.
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="minimum_threshold">Minimum Threshold *</Label>
                <Input
                  id="minimum_threshold"
                  type="number"
                  step="1"
                  min="0"
                  value={formData.minimum_threshold}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    minimum_threshold: parseInt(e.target.value) || 0 
                  }))}
                  onWheel={(e) => e.currentTarget.blur()}
                  className={errors.minimum_threshold ? 'border-red-500' : ''}
                />
                {errors.minimum_threshold && (
                  <p className="text-sm text-red-500 mt-1">{errors.minimum_threshold}</p>
                )}
              </div>

              <div>
                <Label htmlFor="maximum_capacity">Maximum Capacity *</Label>
                <Input
                  id="maximum_capacity"
                  type="number"
                  step="1"
                  min="0"
                  value={formData.maximum_capacity}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    maximum_capacity: parseInt(e.target.value) || 0 
                  }))}
                  onWheel={(e) => e.currentTarget.blur()}
                  className={errors.maximum_capacity ? 'border-red-500' : ''}
                />
                {errors.maximum_capacity && (
                  <p className="text-sm text-red-500 mt-1">{errors.maximum_capacity}</p>
                )}
              </div>

              <div>
                <Label htmlFor="vat_rate">VAT Rate (%)</Label>
                <Input
                  id="vat_rate"
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={formData.vat_rate}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    vat_rate: parseFloat(e.target.value) || 0 
                  }))}
                  onWheel={(e) => e.currentTarget.blur()}
                />
              </div>
            </CardContent>
          </Card>

          {/* Storage Information */}
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle className="text-base">Storage Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                      <SelectItem value="Dry Storage">Dry Storage</SelectItem>
                      <SelectItem value="Spice Rack">Spice Rack</SelectItem>
                      <SelectItem value="Wine Cellar">Wine Cellar</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="vat_rate">VAT Rate (%)</Label>
                  <Input
                    id="vat_rate"
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={formData.vat_rate}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      vat_rate: parseFloat(e.target.value) || 0 
                    }))}
                    onWheel={(e) => e.currentTarget.blur()}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center pt-4 border-t">
          {/* Delete Button - Only show when editing a specific batch */}
          <div>
            {selectedBatch && (
              <Button
                variant="destructive"
                onClick={() => setShowDeleteConfirm(true)}
                disabled={isSubmitting || isDeleting}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Batch
              </Button>
            )}
          </div>

          {/* Cancel and Save Buttons */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isSubmitting || isDeleting}
            >
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || isDeleting}
            >
              <Save className="h-4 w-4 mr-2" />
              {isSubmitting ? 'Updating...' : selectedBatch ? 'Update Batch' : 'Update Material'}
            </Button>
          </div>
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

    {/* Delete Confirmation Dialog */}
    <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            Delete Stock Batch
          </DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <p className="text-sm text-muted-foreground mb-4">
            Are you sure you want to delete this stock batch?
          </p>
          {selectedBatch && (
            <div className="bg-red-50 border border-red-200 rounded p-3 mb-4">
              <div className="space-y-1 text-sm">
                <div><strong>Item Number:</strong> {selectedBatch.item_number}</div>
                <div><strong>Stock:</strong> {selectedBatch.stock_quantity} {material?.unit}</div>
                <div><strong>Supplier:</strong> {selectedBatch.supplier_name}</div>
                <div><strong>Location:</strong> {selectedBatch.location}</div>
              </div>
            </div>
          )}
          <p className="text-sm text-red-600 font-medium">
            This action cannot be undone. The stock will be permanently removed and the total material stock will be recalculated.
          </p>
        </div>
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => setShowDeleteConfirm(false)}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            {isDeleting ? 'Deleting...' : 'Delete Batch'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
}
