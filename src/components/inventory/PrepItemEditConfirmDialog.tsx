import React from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { PrepItem } from '@/types/inventory';

interface PrepItemEditConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: PrepItem | null;
  onConfirmEdit: () => void;
}

export default function PrepItemEditConfirmDialog({
  open,
  onOpenChange,
  item,
  onConfirmEdit
}: PrepItemEditConfirmDialogProps) {
  const handleConfirm = () => {
    onConfirmEdit();
    onOpenChange(false);
  };

  if (!item) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit {item.item_name}</DialogTitle>
          <DialogDescription>
            Do you want to edit the details for this prep item?
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          <div className="bg-muted/30 p-4 rounded-lg">
            <h4 className="font-medium mb-2">Current Details:</h4>
            <div className="space-y-1 text-sm">
              <div><span className="font-medium">Item Number:</span> {item.item_number}</div>
              <div><span className="font-medium">Current Stock:</span> {item.current_stock} {item.unit}</div>
              <div><span className="font-medium">Location:</span> {item.location || '—'}</div>
              <div><span className="font-medium">Cost/Unit:</span> £{item.cost_per_unit.toFixed(2)}</div>
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <Button 
              variant="outline" 
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleConfirm}
              className="bg-green-600 hover:bg-green-700"
            >
              Edit Item
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
