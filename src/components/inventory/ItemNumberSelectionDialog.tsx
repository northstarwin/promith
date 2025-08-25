import React, { useState, useEffect } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { StockBatch, RawMaterial } from '@/types/inventory';
import mockInventoryService from '@/services/mockInventoryService';

interface ItemNumberSelectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  material: RawMaterial | null;
  onItemNumberSelected: (batch: StockBatch) => void;
}

export default function ItemNumberSelectionDialog({
  open,
  onOpenChange,
  material,
  onItemNumberSelected
}: ItemNumberSelectionDialogProps) {
  const [stockBatches, setStockBatches] = useState<StockBatch[]>([]);
  const [selectedBatchId, setSelectedBatchId] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && material) {
      fetchStockBatches();
      setSelectedBatchId(''); // Reset selection when dialog opens
    }
  }, [open, material]);

  const fetchStockBatches = async () => {
    if (!material) return;
    
    setLoading(true);
    try {
      const batches = await mockInventoryService.getStockBatches(material.item_id);
      setStockBatches(batches);
    } catch (error) {
      console.error('Failed to fetch stock batches:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAndEdit = () => {
    const selectedBatch = stockBatches.find(batch => batch.batch_id === selectedBatchId);
    if (selectedBatch) {
      onItemNumberSelected(selectedBatch);
      onOpenChange(false);
    }
  };

  if (!material) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Select Item Number</DialogTitle>
          <DialogDescription>
            Choose which {material.item_name} batch you want to edit.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          {loading ? (
            <div className="text-center py-4">
              <p className="text-muted-foreground">Loading item numbers...</p>
            </div>
          ) : stockBatches.length > 0 ? (
            <>
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Item Number
                </label>
                <Select value={selectedBatchId} onValueChange={setSelectedBatchId}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select an item number" />
                  </SelectTrigger>
                  <SelectContent>
                    {stockBatches.map((batch) => (
                      <SelectItem key={batch.batch_id} value={batch.batch_id}>
                        {batch.item_number}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2 justify-end">
                <Button 
                  variant="outline" 
                  onClick={() => onOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleSelectAndEdit}
                  disabled={!selectedBatchId}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400"
                >
                  Edit Selected Item
                </Button>
              </div>
            </>
          ) : (
            <div className="text-center py-4">
              <p className="text-muted-foreground">
                No item numbers found for {material.item_name}
              </p>
              <div className="flex gap-2 justify-end mt-4">
                <Button 
                  variant="outline" 
                  onClick={() => onOpenChange(false)}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
