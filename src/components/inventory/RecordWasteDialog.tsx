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
  SelectValue,
} from '@/components/ui/select';
import { AlertTriangle, X } from 'lucide-react';
import { toast } from '@/components/ui/sonner';

import { RawMaterial, PrepItem, StockBatch } from '@/types/inventory';
import mockInventoryService from '@/services/mockInventoryService';

interface RecordWasteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rawMaterials: RawMaterial[];
  prepItems: PrepItem[];
  onWasteRecorded: () => void;
}

const wasteReasons = [
  'Expired',
  'Damaged',
  'Spoiled',
  'Contaminated',
  'Over-prepared',
  'Quality issues',
  'Spilled',
  'Other'
];

export default function RecordWasteDialog({
  open,
  onOpenChange,
  rawMaterials,
  prepItems,
  onWasteRecorded
}: RecordWasteDialogProps) {
  const [selectedItem, setSelectedItem] = useState<string>('');
  const [selectedItemNumber, setSelectedItemNumber] = useState<string>('');
  const [stockBatches, setStockBatches] = useState<StockBatch[]>([]);
  const [loadingBatches, setLoadingBatches] = useState(false);
  const [quantityWasted, setQuantityWasted] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string>('');

  // Combine all items for selection
  const allItems = [
    ...rawMaterials.map(item => ({
      id: item.item_id,
      name: item.item_name,
      unit: item.unit,
      type: 'raw_material' as const,
      currentStock: item.current_stock
    })),
    ...prepItems.map(item => ({
      id: item.item_id,
      name: item.item_name,
      unit: item.unit,
      type: 'prep_item' as const,
      currentStock: item.current_stock
    }))
  ];

  const selectedItemData = allItems.find(item => item.id === selectedItem);
  const selectedBatch = stockBatches.find(batch => batch.batch_id === selectedItemNumber);

  // Load stock batches when an item is selected
  const loadStockBatches = async (itemId: string) => {
    if (!itemId) {
      setStockBatches([]);
      return;
    }

    setLoadingBatches(true);
    try {
      const batches = await mockInventoryService.getStockBatches(itemId);
      setStockBatches(batches);
    } catch (error) {
      console.error('Error loading stock batches:', error);
      setStockBatches([]);
      toast.error('Failed to load item numbers');
    } finally {
      setLoadingBatches(false);
    }
  };

  // Effect to load batches when item changes
  useEffect(() => {
    if (selectedItem) {
      loadStockBatches(selectedItem);
      setSelectedItemNumber(''); // Reset item number when item changes
    } else {
      setStockBatches([]);
      setSelectedItemNumber('');
    }
  }, [selectedItem]);

  useEffect(() => {
    if (!open) {
      // Reset form when dialog closes
      setSelectedItem('');
      setSelectedItemNumber('');
      setStockBatches([]);
      setQuantityWasted('');
      setReason('');
      setNotes('');
      setError('');
    }
  }, [open]);

  const handleSubmit = async () => {
    setError('');
    
    // Validation
    if (!selectedItem) {
      setError('Please select an item');
      return;
    }

    if (stockBatches.length > 0 && !selectedItemNumber) {
      setError('Please select an item number');
      return;
    }

    if (!quantityWasted || parseFloat(quantityWasted) <= 0) {
      setError('Please enter a valid quantity wasted');
      return;
    }

    if (!reason) {
      setError('Please select a reason for waste');
      return;
    }

    const wastedQuantity = parseFloat(quantityWasted);
    
    // Check against selected batch or total item stock
    const availableStock = selectedBatch ? selectedBatch.stock_quantity : selectedItemData?.currentStock || 0;
    const unit = selectedItemData?.unit || '';
    
    if (wastedQuantity > availableStock) {
      const stockSource = selectedBatch ? `item number ${selectedBatch.item_number}` : 'total stock';
      setError(`Cannot waste ${wastedQuantity} ${unit}. Only ${availableStock} ${unit} available in ${stockSource}.`);
      return;
    }

    setIsSubmitting(true);

    try {
      // Record waste using the inventory service
      await mockInventoryService.recordWaste({
        item_id: selectedItem,
        batch_id: selectedBatch?.batch_id,
        quantity_wasted: wastedQuantity,
        reason,
        notes: notes.trim() || undefined
      });

      const successMessage = selectedBatch 
        ? `Waste recorded: ${wastedQuantity} ${selectedItemData?.unit} of ${selectedItemData?.name} (Item #${selectedBatch.item_number})`
        : `Waste recorded: ${wastedQuantity} ${selectedItemData?.unit} of ${selectedItemData?.name}`;
      
      toast.success(successMessage);
      onWasteRecorded();
      onOpenChange(false);

    } catch (err) {
      console.error('Error recording waste:', err);
      setError('Failed to record waste. Please try again.');
      toast.error('Failed to record waste');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            Record Waste
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Item Selection - Side by Side Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Item Dropdown */}
            <div className="space-y-2">
              <Label htmlFor="item">Item</Label>
              <Select value={selectedItem} onValueChange={setSelectedItem}>
                <SelectTrigger>
                  <SelectValue placeholder="Select item to record waste for" />
                </SelectTrigger>
                <SelectContent>
                  {allItems.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name} ({item.currentStock} {item.unit} available)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Item Number Dropdown */}
            <div className="space-y-2">
              <Label htmlFor="itemNumber">Item Number</Label>
              {!selectedItem ? (
                <Select disabled>
                  <SelectTrigger className="text-muted-foreground">
                    <SelectValue placeholder="Select item first" />
                  </SelectTrigger>
                </Select>
              ) : loadingBatches ? (
                <Select disabled>
                  <SelectTrigger className="text-muted-foreground">
                    <SelectValue placeholder="Loading item numbers..." />
                  </SelectTrigger>
                </Select>
              ) : stockBatches.length > 0 ? (
                <Select value={selectedItemNumber} onValueChange={setSelectedItemNumber}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select item number" />
                  </SelectTrigger>
                  <SelectContent>
                    {stockBatches.map((batch) => (
                      <SelectItem key={batch.batch_id} value={batch.batch_id}>
                        {batch.item_number || 'No Item Number'} - {batch.stock_quantity} {selectedItemData?.unit} 
                        {batch.expiry_date && ` (Exp: ${new Date(batch.expiry_date).toLocaleDateString()})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Select disabled>
                  <SelectTrigger className="text-muted-foreground">
                    <SelectValue placeholder="No item numbers available" />
                  </SelectTrigger>
                </Select>
              )}
            </div>
          </div>

          {/* Quantity Wasted */}
          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity Wasted</Label>
            <div className="flex items-center gap-2">
              <Input
                id="quantity"
                type="number"
                min="0"
                step="0.01"
                value={quantityWasted}
                onChange={(e) => setQuantityWasted(e.target.value)}
                placeholder="0"
                className="flex-1"
              />
              {selectedItemData && (
                <span className="text-sm text-muted-foreground min-w-fit">
                  {selectedItemData.unit}
                </span>
              )}
            </div>
            {selectedItemData && (
              <p className="text-xs text-muted-foreground">
                Available: {selectedBatch ? selectedBatch.stock_quantity : selectedItemData.currentStock} {selectedItemData.unit}
                {selectedBatch && ` (from item number: ${selectedBatch.item_number || 'N/A'})`}
              </p>
            )}
          </div>

          {/* Reason */}
          <div className="space-y-2">
            <Label htmlFor="reason">Reason</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger>
                <SelectValue placeholder="Select reason for waste" />
              </SelectTrigger>
              <SelectContent>
                {wasteReasons.map((wasteReason) => (
                  <SelectItem key={wasteReason} value={wasteReason}>
                    {wasteReason}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional details about the waste..."
              rows={3}
              className="resize-none"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
              {error}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="bg-red-100 hover:bg-red-200 text-red-700 border border-red-200"
            >
              {isSubmitting ? 'Recording...' : 'Record Waste'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
