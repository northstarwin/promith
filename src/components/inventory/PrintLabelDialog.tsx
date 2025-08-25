import React, { useState } from 'react';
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
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Printer } from 'lucide-react';
import { RawMaterial, StockBatch } from '@/types/inventory';

interface PrintLabelDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  material: RawMaterial | null;
  batch?: StockBatch | null;
  onStockUpdated?: (itemId: string, newStock: number) => void;
}

export default function PrintLabelDialog({
  open,
  onOpenChange,
  material,
  batch,
  onStockUpdated
}: PrintLabelDialogProps) {
  const [quantity, setQuantity] = useState('1');
  const [expiryType, setExpiryType] = useState('standard');
  const [customDays, setCustomDays] = useState('2');
  const [notes, setNotes] = useState('e.g., Handle with care, Keep refrigerated');
  const [printPrepDate, setPrintPrepDate] = useState(true);
  const [printPrepTime, setPrintPrepTime] = useState(false);

  if (!material) return null;

  // Calculate expiry date based on expiry type
  const getExpiryDate = () => {
    if (expiryType === 'custom') {
      const today = new Date();
      const daysToAdd = parseInt(customDays) || 0;
      const expiryDate = new Date(today);
      expiryDate.setDate(today.getDate() + daysToAdd);
      
      return expiryDate.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } else if (expiryType === 'standard') {
      // Use batch expiry date if available, otherwise fall back to material expiry date
      const expiryDate = batch?.expiry_date || material.expiry_date;
      if (expiryDate) {
        return new Date(expiryDate).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        });
      }
      return 'No expiry date';
    } else if (expiryType === 'none') {
      return 'No expiry date';
    }
    return 'No expiry date';
  };

  // Calculate prep date (current date)
  const getPrepDate = () => {
    return new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const handlePrintLabel = async () => {
    try {
      const printQuantity = parseInt(quantity) || 0;
      
      if (printQuantity <= 0) {
        alert('Please enter a valid quantity');
        return;
      }

      // Validate against batch stock if batch is selected, otherwise against material stock
      const availableStock = batch ? batch.stock_quantity : material.current_stock;
      const stockSource = batch ? `batch ${batch.item_number || batch.batch_id}` : 'main stock';
      
      if (printQuantity > availableStock) {
        alert(`Cannot print label for ${printQuantity} ${material.unit}. Only ${availableStock} ${material.unit} available in ${stockSource}.`);
        return;
      }

      // TODO: Implement actual printing functionality
      const expirySource = expiryType === 'standard' ? 
        (batch?.expiry_date ? `batch ${batch.item_number || batch.batch_id}` : 'material') : 
        expiryType;
        
      console.log('Printing label for:', {
        material: material.item_name,
        batch: batch ? `${batch.item_number || batch.batch_id}` : 'none',
        quantity: printQuantity,
        expiryType,
        expirySource,
        customDays: expiryType === 'custom' ? customDays : null,
        calculatedExpiryDate: getExpiryDate(),
        notes,
        printPrepDate,
        printPrepTime
      });

      // Import the inventory service dynamically to avoid circular imports
      const { mockInventoryService } = await import('@/services/mockInventoryService');
      
      if (batch) {
        // Reduce stock from the specific batch
        const newBatchStock = batch.stock_quantity - printQuantity;
        await mockInventoryService.updateStockBatch(batch.batch_id, newBatchStock);
        
        console.log(`Batch stock updated: ${batch.item_number || batch.batch_id} reduced by ${printQuantity} ${material.unit} (${batch.stock_quantity} → ${newBatchStock})`);
        
        // Get the updated material to get the new total stock
        const updatedMaterials = await mockInventoryService.getRawMaterials();
        const updatedMaterial = updatedMaterials.find(m => m.item_id === material.item_id);
        const newTotalStock = updatedMaterial ? updatedMaterial.current_stock : material.current_stock;
        
        // Notify parent component about the stock update
        if (onStockUpdated) {
          onStockUpdated(material.item_id, newTotalStock);
        }
      } else {
        // Reduce stock from the main material (fallback)
        const newStock = material.current_stock - printQuantity;
        await mockInventoryService.updateStock(material.item_id, newStock, 'raw_material');
        
        console.log(`Stock updated: ${material.item_name} reduced by ${printQuantity} ${material.unit} (${material.current_stock} → ${newStock})`);
        
        // Notify parent component about the stock update
        if (onStockUpdated) {
          onStockUpdated(material.item_id, newStock);
        }
      }
      
      // Close dialog
      onOpenChange(false);
      
      // Show success message
      const sourceInfo = batch ? `from batch ${batch.item_number || batch.batch_id}` : 'from main stock';
      alert(`Label printed successfully! Stock reduced by ${printQuantity} ${material.unit} ${sourceInfo}`);
      
    } catch (error) {
      console.error('Error printing label:', error);
      alert('Error printing label. Please try again.');
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className="max-w-md max-h-[90vh] overflow-y-auto dialog-content"
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none'
        }}
      >
        <style>
          {`
            .dialog-content::-webkit-scrollbar {
              display: none !important;
              width: 0px !important;
            }
            .dialog-content {
              scrollbar-width: none !important;
              -ms-overflow-style: none !important;
            }
            .dialog-content > div::-webkit-scrollbar {
              display: none !important;
              width: 0px !important;
            }
          `}
        </style>
        <DialogHeader>
          <DialogTitle>Print Label</DialogTitle>
        </DialogHeader>

        <div 
          className="space-y-4 overflow-y-auto max-h-[calc(90vh-120px)]"
          style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }}
        >
          {/* Item Name */}
          <div>
            <p className="text-sm text-muted-foreground">
              {material.item_name} - {material.category}
              {batch && batch.item_number && (
                <span className="ml-2 text-blue-600 font-medium">
                  (Batch: {batch.item_number})
                </span>
              )}
            </p>
          </div>

          {/* Quantity and Unit */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                min="1"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Unit</Label>
              <div className="mt-1 p-2 bg-muted rounded-md text-sm">
                {material.unit}
              </div>
            </div>
          </div>

          {/* Expiry Type */}
          <div>
            <Label htmlFor="expiry-type">Expiry Type</Label>
            <Select value={expiryType} onValueChange={setExpiryType}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select expiry type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="standard">
                  Standard ({batch ? `Use batch expiry: ${batch.expiry_date ? new Date(batch.expiry_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'No date'}` : 'Use item\'s expiry date'})
                </SelectItem>
                <SelectItem value="custom">Custom expiry date</SelectItem>
                <SelectItem value="none">No expiry date</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Custom Days Input - Show only when custom is selected */}
          {expiryType === 'custom' && (
            <div>
              <Label htmlFor="custom-days">Days from today</Label>
              <Input
                id="custom-days"
                type="number"
                value={customDays}
                onChange={(e) => setCustomDays(e.target.value)}
                min="0"
                className="mt-1"
                placeholder="Enter number of days"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Will expire on: {getExpiryDate()}
              </p>
            </div>
          )}

          {/* Notes */}
          <div>
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Handle with care, Keep refrigerated"
              className="mt-1 min-h-[60px]"
            />
          </div>

          {/* Print Options */}
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="print-prep-date"
                checked={printPrepDate}
                onCheckedChange={(checked) => setPrintPrepDate(checked === true)}
              />
              <Label htmlFor="print-prep-date" className="text-sm">
                Print preparation date
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="print-prep-time"
                checked={printPrepTime}
                onCheckedChange={(checked) => setPrintPrepTime(checked === true)}
              />
              <Label htmlFor="print-prep-time" className="text-sm">
                Print preparation time
              </Label>
            </div>
          </div>

          {/* Label Preview */}
          <div>
            <Label className="text-sm font-medium">Label Preview</Label>
            <Card className="mt-2">
              <CardContent className="p-4 space-y-2">
                <div className="font-medium">
                  {material.item_name}
                  {batch && batch.item_number && (
                    <span className="text-sm text-blue-600 font-normal ml-1">
                      ({batch.item_number})
                    </span>
                  )}
                </div>
                <div className="text-sm text-muted-foreground">
                  Qty: {quantity} {material.unit}
                </div>
                <div className="text-sm text-orange-600 font-medium">
                  Expires: {getExpiryDate()}
                </div>
                {printPrepDate && (
                  <div className="text-sm text-muted-foreground">
                    Prep: {getPrepDate()}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Inventory Updates */}
          <div className="bg-muted/30 p-3 rounded-md">
            <h4 className="text-sm font-medium mb-2">Inventory Updates:</h4>
            <ul className="text-sm space-y-1">
              {batch ? (
                <li>• Batch {batch.item_number || batch.batch_id} stock will be reduced by {quantity} {material.unit} ({batch.stock_quantity} → {batch.stock_quantity - parseInt(quantity || '0')})</li>
              ) : (
                <li>• Main stock will be reduced by {quantity} {material.unit} ({material.current_stock} → {material.current_stock - parseInt(quantity || '0')})</li>
              )}
              <li>• Expiration date will be set to {getExpiryDate()}</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button onClick={handlePrintLabel} className="bg-blue-300 hover:bg-blue-400">
              <Printer className="h-4 w-4 mr-2" />
              Print Label
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
