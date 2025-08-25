import React from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Package,
  Calendar
} from 'lucide-react';

interface StockHistoryEntry {
  id: string;
  date: string;
  action: 'restock' | 'usage' | 'adjustment' | 'waste';
  quantity: number;
  previousStock: number;
  newStock: number;
  reason?: string;
  user?: string;
}

interface StockHistoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemName: string;
  itemId: string;
}

export default function StockHistoryModal({
  open,
  onOpenChange,
  itemName,
  itemId
}: StockHistoryModalProps) {
  // Mock stock history data - in real app, this would come from API
  const stockHistory: StockHistoryEntry[] = [
    {
      id: '1',
      date: '2025-08-25T10:30:00Z',
      action: 'usage',
      quantity: -5,
      previousStock: 25,
      newStock: 20,
      reason: 'Kitchen usage',
      user: 'Chef Mike'
    },
    {
      id: '2',
      date: '2025-08-24T14:15:00Z',
      action: 'restock',
      quantity: 15,
      previousStock: 10,
      newStock: 25,
      reason: 'Weekly delivery',
      user: 'Manager Sarah'
    },
    {
      id: '3',
      date: '2025-08-23T16:45:00Z',
      action: 'usage',
      quantity: -8,
      previousStock: 18,
      newStock: 10,
      reason: 'Kitchen usage',
      user: 'Chef Mike'
    },
    {
      id: '4',
      date: '2025-08-22T11:20:00Z',
      action: 'adjustment',
      quantity: -2,
      previousStock: 20,
      newStock: 18,
      reason: 'Stock count correction',
      user: 'Manager Sarah'
    },
    {
      id: '5',
      date: '2025-08-21T09:00:00Z',
      action: 'waste',
      quantity: -3,
      previousStock: 23,
      newStock: 20,
      reason: 'Expired items',
      user: 'Staff John'
    }
  ];

  const getActionBadge = (action: string) => {
    const variants = {
      restock: 'default',
      usage: 'secondary',
      adjustment: 'outline',
      waste: 'destructive'
    } as const;

    const colors = {
      restock: 'text-green-600',
      usage: 'text-blue-600',
      adjustment: 'text-orange-600',
      waste: 'text-red-600'
    };

    return (
      <Badge variant={variants[action as keyof typeof variants] || 'outline'}>
        <span className={colors[action as keyof typeof colors] || ''}>
          {action.charAt(0).toUpperCase() + action.slice(1)}
        </span>
      </Badge>
    );
  };

  const getQuantityDisplay = (quantity: number, action: string) => {
    const isPositive = quantity > 0;
    const icon = isPositive ? (
      <TrendingUp className="h-4 w-4 text-green-600" />
    ) : (
      <TrendingDown className="h-4 w-4 text-red-600" />
    );

    return (
      <div className="flex items-center gap-2">
        {icon}
        <span className={isPositive ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
          {isPositive ? '+' : ''}{quantity}
        </span>
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Stock History - {itemName}
          </DialogTitle>
        </DialogHeader>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Entries</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stockHistory.length}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Last 7 Days</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {stockHistory.filter(entry => 
                  new Date(entry.date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
                ).length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Restocked</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                +{stockHistory
                  .filter(entry => entry.action === 'restock')
                  .reduce((sum, entry) => sum + entry.quantity, 0)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Used</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {stockHistory
                  .filter(entry => entry.action === 'usage' || entry.action === 'waste')
                  .reduce((sum, entry) => sum + Math.abs(entry.quantity), 0)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stock History Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Stock Movement History
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Quantity Change</TableHead>
                    <TableHead>Previous Stock</TableHead>
                    <TableHead>New Stock</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>User</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stockHistory.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell>
                        <div className="text-sm">
                          <div className="font-medium">
                            {new Date(entry.date).toLocaleDateString()}
                          </div>
                          <div className="text-muted-foreground">
                            {new Date(entry.date).toLocaleTimeString()}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {getActionBadge(entry.action)}
                      </TableCell>
                      <TableCell>
                        {getQuantityDisplay(entry.quantity, entry.action)}
                      </TableCell>
                      <TableCell className="font-medium">
                        {entry.previousStock}
                      </TableCell>
                      <TableCell className="font-medium">
                        {entry.newStock}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {entry.reason || '—'}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {entry.user || '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
}
