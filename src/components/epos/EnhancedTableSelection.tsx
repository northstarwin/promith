import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/sonner';
import { Table, Users } from 'lucide-react';
import { useSubscriptionAccess } from '@/components/hooks/useSubscriptionAccess';
import { FeatureGate } from '@/components/subscription/FeatureGate';
import { tableSessionService } from '@/api/tableSessionService';
import logger from '@/components/utils/logger';

interface TableInfo {
  id: string;
  area: string;
  number: number;
  type: "table" | "takeout";
  capacity?: number;
  status?: 'available' | 'occupied';
}

interface EnhancedTableSelectionProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTable: (tableInfo: TableInfo) => void;
  onCancel?: () => void;
  orderType: 'dine-in' | 'takeaway';
}

// Generate all tables (1-20) with session status
const generateTables = (): TableInfo[] => {
  return Array.from({ length: 20 }, (_, i) => {
    const tableId = `table-${i + 1}`;
    const hasSession = tableSessionService.hasActiveSession(tableId);
    
    return {
      id: tableId,
      area: 'Main Dining',
      number: i + 1,
      type: 'table' as const,
      capacity: Math.floor(Math.random() * 6) + 2, // 2-8 capacity
      status: hasSession ? 'occupied' : 'available'
    };
  });
};

export const EnhancedTableSelection: React.FC<EnhancedTableSelectionProps> = ({
  isOpen,
  onClose,
  onSelectTable,
  onCancel,
  orderType,
}) => {
  const [customTableNumber, setCustomTableNumber] = useState('');
  const [tables] = useState<TableInfo[]>(generateTables());
  const { hasFeatureAccess, currentPlanName } = useSubscriptionAccess();

  // Handle takeaway order type - MOVED TO TOP LEVEL TO FIX HOOKS VIOLATION
  useEffect(() => {
    if (orderType === 'takeaway' && isOpen) {
      const takeawayTable: TableInfo = {
        id: 'takeaway-001',
        area: 'Takeaway',
        number: 1,
        type: 'takeout'
      };
      onSelectTable(takeawayTable);
      onClose();
    }
  }, [orderType, isOpen, onSelectTable, onClose]);

  const handleTableSelect = (tableId: string, tableNumber: number) => {
  setDidSelect(true);
    const table = tables.find(t => t.id === tableId);
    if (!table) return;

    // Check if table has existing session
    const existingSession = tableSessionService.getSessionForTable(tableId);
    
    if (existingSession && table.status === 'occupied') {
      // Resume existing session
      logger.userAction('existing session resumed', 'EnhancedTableSelection', {
        tableId,
        tableNumber,
        orderType
      });
      
      toast.info(`Resuming existing order for Table ${tableNumber}`);
    } else {
      // New session
      logger.userAction('new table selected', 'EnhancedTableSelection', {
        tableId,
        tableNumber,
        orderType
      });
    }

    const tableInfo: TableInfo = {
      id: tableId,
      area: table.area,
      number: tableNumber,
      type: 'table',
      capacity: table.capacity,
      status: table.status
    };

    onSelectTable(tableInfo);
    onClose();
  };

  const handleCustomTableSubmit = () => {
    const tableNumber = parseInt(customTableNumber);
    if (isNaN(tableNumber) || tableNumber < 1) {
      toast.error('Please enter a valid table number');
      return;
    }

    const customTableId = `custom-table-${tableNumber}`;
    const tableInfo: TableInfo = {
      id: customTableId,
      area: 'Custom',
      number: tableNumber,
      type: 'table'
    };

    logger.userAction('custom table selected', 'EnhancedTableSelection', {
      tableNumber,
      orderType
    });

    onSelectTable(tableInfo);
    onClose();
  };

  const [didSelect, setDidSelect] = useState(false);

  const getTableStatusColor = (status: 'available' | 'occupied') => {
    switch (status) {
      case 'available':
        return 'bg-red-500 hover:bg-red-600 text-white'; // Red for available
      case 'occupied':
        return 'bg-green-500 hover:bg-green-600 text-white'; // Green for occupied
      default:
        return 'bg-gray-500 hover:bg-gray-600 text-white';
    }
  };

  const getTableStatusText = (status: 'available' | 'occupied') => {
    switch (status) {
      case 'available':
        return 'Available';
      case 'occupied':
        return 'Resume Order';
      default:
        return 'Unknown';
    }
  };

  // Early return for takeaway orders - no dialog needed
  if (orderType === 'takeaway') {
    return null;
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          if (!didSelect && onCancel) onCancel();
          onClose();
        }
      }}
    >
  <DialogContent className="sm:max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Table className="h-5 w-5 mr-2" />
            Select Table for Dine-in Order
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Table Grid */}
          <ScrollArea className="h-[400px] rounded-md border p-4">
            <div className="grid grid-cols-4 gap-4">
              {tables.map(table => (
                <Button
                  key={table.id}
                  variant="outline"
                  className={`h-24 flex flex-col border-2 ${getTableStatusColor(table.status!)}`}
                  onClick={() => handleTableSelect(table.id, table.number)}
                >
                  <span className="text-lg font-bold">Table {table.number}</span>
                  <span className="text-xs opacity-90">
                    {getTableStatusText(table.status!)}
                  </span>
                  {table.capacity && (
                    <div className="flex items-center text-xs opacity-75 mt-1">
                      <Users className="h-3 w-3 mr-1" />
                      {table.capacity}
                    </div>
                  )}
                </Button>
              ))}
            </div>
          </ScrollArea>

          {/* Custom table inputs removed per request */}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
