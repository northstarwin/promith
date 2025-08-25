import React, { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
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
import { Printer, Package, ChefHat, FileText } from 'lucide-react';

import { RawMaterial, PrepItem } from '@/types/inventory';

interface InventoryPrintDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rawMaterials: RawMaterial[];
  prepItems: PrepItem[];
}

type PrintFormat = 'summary' | 'detailed' | 'stock-levels' | 'low-stock';
type ItemType = 'all' | 'raw-materials' | 'prep-items';

export default function InventoryPrintDialog({
  open,
  onOpenChange,
  rawMaterials,
  prepItems
}: InventoryPrintDialogProps) {
  const [printFormat, setPrintFormat] = useState<PrintFormat>('summary');
  const [itemType, setItemType] = useState<ItemType>('all');
  const [includeValues, setIncludeValues] = useState(true);
  const [includeSuppliers, setIncludeSuppliers] = useState(false);
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [printing, setPrinting] = useState(false);

  const handlePrint = async () => {
    setPrinting(true);
    
    try {
      // Filter data based on selections
      let materialsToProcess = rawMaterials;
      let itemsToProcess = prepItems;
      
      if (onlyLowStock) {
        materialsToProcess = rawMaterials.filter(m => 
          m.stock_status === 'critical' || m.stock_status === 'low'
        );
        itemsToProcess = prepItems.filter(i => 
          i.stock_status === 'critical' || i.stock_status === 'low'
        );
      }

      // Generate print content
      const printContent = generatePrintContent(
        materialsToProcess,
        itemsToProcess,
        printFormat,
        itemType,
        { includeValues, includeSuppliers }
      );

      // Create and open print window
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.focus();
        
        // Wait a moment for content to load, then print
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 500);
        
        toast.success('Print job sent successfully');
      } else {
        toast.error('Could not open print window');
      }
    } catch (error) {
      console.error('Print error:', error);
      toast.error('Failed to print inventory report');
    } finally {
      setPrinting(false);
      onOpenChange(false);
    }
  };

  const generatePrintContent = (
    materials: RawMaterial[],
    items: PrepItem[],
    format: PrintFormat,
    type: ItemType,
    options: { includeValues: boolean; includeSuppliers: boolean }
  ): string => {
    const now = new Date();
    const dateStr = now.toLocaleDateString();
    const timeStr = now.toLocaleTimeString();
    
    let title = 'Inventory Report';
    if (format === 'low-stock' || onlyLowStock) title = 'Low Stock Report';
    if (format === 'stock-levels') title = 'Stock Levels Report';
    
    let html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${title}</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            margin: 20px; 
            font-size: 12px;
            line-height: 1.4;
          }
          .header { 
            text-align: center; 
            margin-bottom: 30px; 
            border-bottom: 2px solid #333;
            padding-bottom: 10px;
          }
          .header h1 { 
            margin: 0; 
            color: #333; 
            font-size: 24px;
          }
          .header p { 
            margin: 5px 0; 
            color: #666; 
          }
          .section { 
            margin-bottom: 30px; 
          }
          .section h2 { 
            background: #f5f5f5; 
            padding: 8px; 
            margin: 0 0 10px 0; 
            border-left: 4px solid #007bff;
            font-size: 16px;
          }
          table { 
            width: 100%; 
            border-collapse: collapse; 
            margin-bottom: 20px;
          }
          th, td { 
            border: 1px solid #ddd; 
            padding: 6px; 
            text-align: left; 
          }
          th { 
            background-color: #f8f9fa; 
            font-weight: bold;
          }
          .critical { color: #dc3545; font-weight: bold; }
          .low { color: #fd7e14; font-weight: bold; }
          .normal { color: #28a745; }
          .overstocked { color: #17a2b8; }
          .summary-stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin-bottom: 20px;
          }
          .stat-card {
            border: 1px solid #ddd;
            padding: 10px;
            border-radius: 4px;
            text-align: center;
          }
          .stat-number {
            font-size: 20px;
            font-weight: bold;
            color: #007bff;
          }
          @media print {
            .section { page-break-inside: avoid; }
            body { margin: 10px; font-size: 11px; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${title}</h1>
          <p>Generated on ${dateStr} at ${timeStr}</p>
          <p>Total Items: ${type === 'raw-materials' ? materials.length : 
                           type === 'prep-items' ? items.length : 
                           materials.length + items.length}</p>
        </div>
    `;

    // Add summary statistics if summary format
    if (format === 'summary') {
      const totalValue = (type !== 'prep-items' ? materials.reduce((sum, m) => sum + m.total_value, 0) : 0) +
                        (type !== 'raw-materials' ? items.reduce((sum, i) => sum + i.total_value, 0) : 0);
      
      const criticalCount = (type !== 'prep-items' ? materials.filter(m => m.stock_status === 'critical').length : 0) +
                           (type !== 'raw-materials' ? items.filter(i => i.stock_status === 'critical').length : 0);
      
      const lowCount = (type !== 'prep-items' ? materials.filter(m => m.stock_status === 'low').length : 0) +
                      (type !== 'raw-materials' ? items.filter(i => i.stock_status === 'low').length : 0);

      html += `
        <div class="summary-stats">
          <div class="stat-card">
            <div class="stat-number">£${totalValue.toFixed(2)}</div>
            <div>Total Value</div>
          </div>
          <div class="stat-card">
            <div class="stat-number critical">${criticalCount}</div>
            <div>Critical Items</div>
          </div>
          <div class="stat-card">
            <div class="stat-number low">${lowCount}</div>
            <div>Low Stock Items</div>
          </div>
        </div>
      `;
    }

    // Raw Materials Section
    if (type !== 'prep-items' && materials.length > 0) {
      html += '<div class="section">';
      html += '<h2>Raw Materials</h2>';
      html += '<table>';
      html += '<thead><tr>';
      html += '<th>Item Name</th>';
      html += '<th>Category</th>';
      html += '<th>Stock</th>';
      html += '<th>Unit</th>';
      if (options.includeValues) {
        html += '<th>Unit Cost</th>';
        html += '<th>Total Value</th>';
      }
      if (options.includeSuppliers) {
        html += '<th>Supplier</th>';
      }
      html += '<th>Status</th>';
      html += '</tr></thead><tbody>';

      materials.forEach(material => {
        const statusClass = material.stock_status;
        html += '<tr>';
        html += `<td>${material.item_name}</td>`;
        html += `<td>${material.category}</td>`;
        html += `<td>${material.current_stock}</td>`;
        html += `<td>${material.unit}</td>`;
        if (options.includeValues) {
          html += `<td>£${material.cost_per_unit.toFixed(2)}</td>`;
          html += `<td>£${material.total_value.toFixed(2)}</td>`;
        }
        if (options.includeSuppliers) {
          html += `<td>${material.supplier || '—'}</td>`;
        }
        html += `<td class="${statusClass}">${material.stock_status.charAt(0).toUpperCase() + material.stock_status.slice(1)}</td>`;
        html += '</tr>';
      });

      html += '</tbody></table></div>';
    }

    // Prep Items Section
    if (type !== 'raw-materials' && items.length > 0) {
      html += '<div class="section">';
      html += '<h2>Prep Items</h2>';
      html += '<table>';
      html += '<thead><tr>';
      html += '<th>Item Name</th>';
      html += '<th>Category</th>';
      html += '<th>Stock</th>';
      html += '<th>Unit</th>';
      html += '<th>Prep Time</th>';
      html += '<th>Shelf Life</th>';
      if (options.includeValues) {
        html += '<th>Unit Cost</th>';
        html += '<th>Total Value</th>';
      }
      html += '<th>Status</th>';
      html += '</tr></thead><tbody>';

      items.forEach(item => {
        const statusClass = item.stock_status;
        const shelfLife = item.shelf_life_hours < 24 
          ? `${item.shelf_life_hours}h` 
          : `${Math.floor(item.shelf_life_hours / 24)}d`;
        
        html += '<tr>';
        html += `<td>${item.item_name}</td>`;
        html += `<td>${item.category}</td>`;
        html += `<td>${item.current_stock}</td>`;
        html += `<td>${item.unit}</td>`;
        html += `<td>${item.prep_time_minutes}m</td>`;
        html += `<td>${shelfLife}</td>`;
        if (options.includeValues) {
          html += `<td>£${item.cost_per_unit.toFixed(2)}</td>`;
          html += `<td>£${item.total_value.toFixed(2)}</td>`;
        }
        html += `<td class="${statusClass}">${item.stock_status.charAt(0).toUpperCase() + item.stock_status.slice(1)}</td>`;
        html += '</tr>';
      });

      html += '</tbody></table></div>';
    }

    html += '</body></html>';
    return html;
  };

  const getPreviewText = () => {
    const totalItems = (itemType !== 'prep-items' ? rawMaterials.length : 0) +
                      (itemType !== 'raw-materials' ? prepItems.length : 0);
    
    return `Will print ${totalItems} items in ${printFormat} format${onlyLowStock ? ' (low stock only)' : ''}`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Printer className="h-5 w-5" />
            Print Inventory Report
          </DialogTitle>
          <DialogDescription>
            Configure your inventory report settings and print options.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Report Type */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Report Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="format">Report Format</Label>
                  <Select value={printFormat} onValueChange={setPrintFormat as any}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="summary">Summary Report</SelectItem>
                      <SelectItem value="detailed">Detailed Report</SelectItem>
                      <SelectItem value="stock-levels">Stock Levels Only</SelectItem>
                      <SelectItem value="low-stock">Low Stock Alert</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="item-type">Item Type</Label>
                  <Select value={itemType} onValueChange={setItemType as any}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Items</SelectItem>
                      <SelectItem value="raw-materials">Raw Materials Only</SelectItem>
                      <SelectItem value="prep-items">Prep Items Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="include-values"
                    checked={includeValues}
                    onCheckedChange={(checked) => setIncludeValues(checked === true)}
                  />
                  <Label htmlFor="include-values">Include financial values</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="include-suppliers"
                    checked={includeSuppliers}
                    onCheckedChange={(checked) => setIncludeSuppliers(checked === true)}
                  />
                  <Label htmlFor="include-suppliers">Include supplier information</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="only-low-stock"
                    checked={onlyLowStock}
                    onCheckedChange={(checked) => setOnlyLowStock(checked === true)}
                  />
                  <Label htmlFor="only-low-stock">Only show low/critical stock items</Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Preview */}
          <Card>
            <CardContent className="pt-6">
              <div className="text-sm text-muted-foreground">
                <strong>Preview:</strong> {getPreviewText()}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={printing}
            >
              Cancel
            </Button>
            <Button
              onClick={handlePrint}
              disabled={printing}
            >
              <Printer className="h-4 w-4 mr-2" />
              {printing ? 'Printing...' : 'Print Report'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
