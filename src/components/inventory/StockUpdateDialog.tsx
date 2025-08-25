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
import { Badge } from '@/components/ui/badge';
import { 
  Package, 
  Save, 
  X
} from 'lucide-react';
import { toast } from '@/components/ui/sonner';

import { RawMaterial, StockBatch } from '@/types/inventory';
import mockInventoryService from '@/services/mockInventoryService';

interface StockUpdateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  material: RawMaterial | null;
  selectedBatch?: StockBatch | null;
  onStockUpdated: (updatedMaterial: RawMaterial) => void;
}

export default function StockUpdateDialog({
  open,
  onOpenChange,
  material,
  selectedBatch,
  onStockUpdated
}: StockUpdateDialogProps) {
  const [newStock, setNewStock] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string>('');

  // Initialize stock value when dialog opens
  useEffect(() => {
    if (material && selectedBatch) {
      setNewStock(selectedBatch.stock_quantity);
    } else if (material) {
      setNewStock(material.current_stock);
    }
    setError('');
  }, [material, selectedBatch, open]);

  const handleSubmit = async () => {
    if (!material) return;

    if (newStock < 0) {
      setError('Stock quantity cannot be negative');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      if (selectedBatch) {
        // Update specific batch
        await mockInventoryService.updateStockBatch(selectedBatch.batch_id, newStock);
        
        // Get the updated material (stock will be recalculated automatically)
        const updatedMaterial = await mockInventoryService.getRawMaterialById(material.item_id);
        
        onStockUpdated(updatedMaterial);
        onOpenChange(false);
        toast.success(`Stock updated for batch "${selectedBatch.item_number}"`);
      } else {
        // Update main material stock (this would be rare but handled)
        const formData = {
          ...material,
          current_stock: newStock
        };
        
        const updatedMaterial = await mockInventoryService.updateRawMaterial(
          material.item_id, 
          formData
        );
        
        onStockUpdated(updatedMaterial);
        onOpenChange(false);
        toast.success(`Stock updated for "${material.item_name}"`);
      }
    } catch (error) {
      console.error('Error updating stock:', error);
      setError('Failed to update stock. Please try again.');
      toast.error('Failed to update stock');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
    setError('');
  };

  if (!material) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Update Stock
            {selectedBatch && (
              <Badge variant="outline" className="ml-2">
                {selectedBatch.item_number}
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Item Information */}
          <div className="bg-muted/30 rounded-lg p-3">
            <div className="space-y-1 text-sm">
              <div><strong>Item:</strong> {material.item_name}</div>
              {selectedBatch && (
                <>
                  <div><strong>Batch:</strong> {selectedBatch.item_number}</div>
                  <div><strong>Supplier:</strong> {selectedBatch.supplier_name}</div>
                  <div><strong>Location:</strong> {selectedBatch.location}</div>
                </>
              )}
              <div><strong>Current Stock:</strong> {selectedBatch ? selectedBatch.stock_quantity : material.current_stock} {material.unit}</div>
            </div>
          </div>

          {/* Stock Input */}
          <div>
            <Label htmlFor="new_stock">
              New Stock Quantity ({material.unit}) *
            </Label>
            <Input
              id="new_stock"
              type="number"
              step="1"
              min="0"
              value={newStock}
              onChange={(e) => {
                setNewStock(parseInt(e.target.value) || 0);
                setError('');
              }}
              onWheel={(e) => e.currentTarget.blur()}
              className={error ? 'border-red-500' : ''}
              placeholder="Enter new stock quantity"
            />
            {error && (
              <p className="text-sm text-red-500 mt-1">{error}</p>
            )}
          </div>

          {/* Stock Change Summary */}
          {newStock !== (selectedBatch ? selectedBatch.stock_quantity : material.current_stock) && (
            <div className="bg-blue-50 border border-blue-200 rounded p-3">
              <div className="text-sm">
                <div className="font-medium text-blue-900 mb-1">Stock Change Summary:</div>
                <div>Current: {selectedBatch ? selectedBatch.stock_quantity : material.current_stock} {material.unit}</div>
                <div>New: {newStock} {material.unit}</div>
                <div className={`font-medium ${newStock > (selectedBatch ? selectedBatch.stock_quantity : material.current_stock) ? 'text-green-600' : 'text-red-600'}`}>
                  Change: {newStock - (selectedBatch ? selectedBatch.stock_quantity : material.current_stock) > 0 ? '+' : ''}{newStock - (selectedBatch ? selectedBatch.stock_quantity : material.current_stock)} {material.unit}
                </div>
              </div>
            </div>
          )}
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
            disabled={isSubmitting || newStock === (selectedBatch ? selectedBatch.stock_quantity : material.current_stock)}
          >
            <Save className="h-4 w-4 mr-2" />
            {isSubmitting ? 'Updating...' : 'Update Stock'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
