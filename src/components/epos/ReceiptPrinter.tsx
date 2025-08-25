import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Printer, Download, AlertTriangle, X, Bluetooth, Clock, Loader2 } from 'lucide-react';
import { toast } from '@/components/ui/sonner';
import BluetoothPrinterDialog from '@/components/epos/BluetoothPrinterDialog';
import bluetoothPrinter from '@/api/bluetoothPrinter';
import { buildReceiptTextSimple } from '@/components/utils/escpos';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  allergens?: string[];
  notes?: string;
  addOns?: Array<{
    id: string;
    name: string;
    price: number;
  }>;
}

interface DiscountApplication {
  promo_code: string;
  discount_amount: number;
}

interface ReceiptData {
  orderNumber: string;
  tableName?: string;
  items: CartItem[];
  subtotal: number;
  discounts: DiscountApplication[];
  vatRate: number;
  total: number;
  paymentMethod: string;
  timestamp: Date;
  restaurantInfo: {
    name: string;
    address: string;
    phone: string;
    vatNumber?: string;
  };
}

interface TableInfo {
  id: string;
  area: string;
  number: number;
  type: "table" | "takeout";
}

interface SessionInfo {
  tableId: string;
  tableNumber: number;
  partySize: number;
  allergens: string[];
  hasAllergens: boolean;
}

interface ReceiptPrinterProps {
  isOpen: boolean;
  onClose: () => void;
  // Option 1: Pass complete receiptData object
  receiptData?: ReceiptData;
  // Option 2: Pass individual props (for backward compatibility)
  orderNumber?: string;
  cart?: CartItem[];
  total?: number;
  tableInfo?: TableInfo | null;
  sessionInfo?: SessionInfo | null;
  paymentMethod?: string;
}

const ReceiptPrinter: React.FC<ReceiptPrinterProps> = ({
  isOpen,
  onClose,
  receiptData: providedReceiptData,
  orderNumber,
  cart,
  total,
  tableInfo,
  sessionInfo,
  paymentMethod
}) => {
  const [btDialogOpen, setBtDialogOpen] = useState(false);
  const [btReady, setBtReady] = useState(false);
  const [btConnecting, setBtConnecting] = useState(false);

  useEffect(() => {
    setBtReady(bluetoothPrinter.supported);
    // Best-effort auto-connect to previously granted device
    bluetoothPrinter.autoConnectFirstSaved().catch(() => {});
  }, []);
  // Construct receiptData from individual props if not provided
  const receiptData: ReceiptData = providedReceiptData || {
    orderNumber: orderNumber || `ORD-${Date.now()}`,
    tableName: tableInfo ? (tableInfo.type === 'takeout' ? 'Takeaway' : `Table ${tableInfo.number}`) : undefined,
    items: cart || [],
    subtotal: total || 0,
    discounts: [], // TODO: Add discounts support
    vatRate: 0.20, // 20% VAT
    total: total || 0,
    paymentMethod: paymentMethod || 'Card',
    timestamp: new Date(),
    restaurantInfo: {
      name: 'RestroManage Restaurant',
      address: '123 Restaurant Street, City, Postcode',
      phone: '+44 123 456 7890',
      vatNumber: 'GB123456789'
    }
  };

  // Defensive programming: ensure receiptData has required properties
  const safeReceiptData: ReceiptData = {
    orderNumber: receiptData.orderNumber || `ORD-${Date.now()}`,
    tableName: receiptData.tableName,
    items: receiptData.items || [],
    subtotal: receiptData.subtotal || 0,
    discounts: receiptData.discounts || [],
    vatRate: receiptData.vatRate || 0.20,
    total: receiptData.total || 0,
    paymentMethod: receiptData.paymentMethod || 'Card',
    timestamp: receiptData.timestamp || new Date(),
    restaurantInfo: receiptData.restaurantInfo || {
      name: 'RestroManage Restaurant',
      address: '123 Restaurant Street, City, Postcode',
      phone: '+44 123 456 7890',
      vatNumber: 'GB123456789'
    }
  };
  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('Unable to open print window. Please check your browser settings.');
      return;
    }

    const receiptHtml = generateReceiptHtml(safeReceiptData);
    printWindow.document.write(receiptHtml);
    printWindow.document.close();
    printWindow.print();
    printWindow.close();

    toast.success('Receipt sent to printer');
  };

  const handleDownload = () => {
    const receiptHtml = generateReceiptHtml(safeReceiptData);
    const blob = new Blob([receiptHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-${safeReceiptData.orderNumber}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast.success('Receipt downloaded');
  };

  const handleBluetoothPrint = async () => {
    if (!btReady) {
      toast.error('Web Bluetooth not supported in this browser. Try Chrome/Edge on desktop.');
      return;
    }
    if (!bluetoothPrinter.isConnected) {
      setBtDialogOpen(true);
      toast.message('Connect a Bluetooth printer to continue');
      return;
    }
    try {
      setBtConnecting(true);
      const text = buildReceiptTextSimple({
        title: safeReceiptData.restaurantInfo?.name || 'Receipt',
        headerLines: [
          safeReceiptData.restaurantInfo?.address || '',
          safeReceiptData.restaurantInfo?.phone || '',
          safeReceiptData.restaurantInfo?.vatNumber ? `VAT: ${safeReceiptData.restaurantInfo.vatNumber}` : '',
          `Order: ${safeReceiptData.orderNumber}`,
          safeReceiptData.tableName ? `Table: ${safeReceiptData.tableName}` : '',
          `${safeReceiptData.timestamp?.toLocaleDateString?.() || ''} ${safeReceiptData.timestamp?.toLocaleTimeString?.() || ''}`,
        ].filter(Boolean),
        items: (safeReceiptData.items || []).map((i) => ({
          name: i.name,
          qty: i.quantity,
          price: i.price,
          note: i.notes,
          addOns: i.addOns?.map((a) => a.name) || [],
        })),
        subtotal: safeReceiptData.subtotal,
        vatRate: safeReceiptData.vatRate,
        total: safeReceiptData.total,
        paymentMethod: safeReceiptData.paymentMethod,
        footerLines: ['Thank you for dining with us!', 'Please retain this receipt'],
      });
      await bluetoothPrinter.printText(text, 'ascii');
      toast.success('Sent to Bluetooth printer');
    } catch (e: any) {
      toast.error(e?.message || 'Bluetooth print failed');
    } finally {
      setBtConnecting(false);
    }
  };

  // Get all allergens from the order with defensive programming
  const getAllergens = () => {
    const allergenSet = new Set<string>();
    if (safeReceiptData.items && Array.isArray(safeReceiptData.items)) {
      safeReceiptData.items.forEach(item => {
        if (item && item.allergens && Array.isArray(item.allergens) && item.allergens.length > 0) {
          item.allergens.forEach(allergen => {
            if (allergen && typeof allergen === 'string') {
              allergenSet.add(allergen);
            }
          });
        }
      });
    }
    return Array.from(allergenSet).sort();
  };

  const hasAllergens = getAllergens().length > 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col" aria-describedby="receipt-description">
        <DialogHeader className="pb-4">
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Printer className="h-5 w-5 text-primary" />
            Receipt Preview
            <Badge variant="outline" className="ml-auto">
              Order #{safeReceiptData.orderNumber}
            </Badge>
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            Preview and print your order receipt
          </p>
        </DialogHeader>

        <div id="receipt-description" className="sr-only">
          Receipt preview for order {safeReceiptData.orderNumber}. Contains order details, items, totals, and allergen information if applicable.
        </div>

        <div className="flex-1 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
            {/* Left Column - Receipt Preview */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Receipt Content</h3>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  {safeReceiptData.timestamp?.toLocaleString() || new Date().toLocaleString()}
                </div>
              </div>
              
              <div className="bg-white dark:bg-slate-950 border-2 border-dashed border-muted-foreground/20 rounded-lg p-6 max-h-[60vh] overflow-y-auto shadow-sm">
                <div className="font-mono text-sm space-y-1">
                  <ReceiptPreview receiptData={safeReceiptData} />
                </div>
              </div>

              {/* Receipt Stats */}
              <div className="grid grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
                <div className="text-center">
                  <div className="text-lg font-bold text-primary">
                    {safeReceiptData.items?.length || 0}
                  </div>
                  <div className="text-xs text-muted-foreground">Items</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-green-600">
                    £{(safeReceiptData.total || 0).toFixed(2)}
                  </div>
                  <div className="text-xs text-muted-foreground">Total</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-600">
                    {safeReceiptData.paymentMethod || 'Card'}
                  </div>
                  <div className="text-xs text-muted-foreground">Payment</div>
                </div>
              </div>
            </div>

            {/* Right Column - Actions & Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Print Options</h3>
              
              {/* Quick Actions */}
              <div className="space-y-3">
                <Button 
                  onClick={handlePrint} 
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12"
                >
                  <Printer className="h-5 w-5 mr-2" />
                  Print Receipt Now
                </Button>
                
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    variant="outline" 
                    onClick={handleDownload}
                    className="h-10"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setBtDialogOpen(true)} 
                    disabled={!btReady}
                    className="h-10"
                  >
                    <Bluetooth className="h-4 w-4 mr-2" />
                    Bluetooth
                  </Button>
                </div>
              </div>

              {/* Order Information */}
              <div className="space-y-4 p-4 bg-muted/30 rounded-lg">
                <h4 className="font-medium text-sm">Order Details</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Order Number:</span>
                    <span className="font-mono">{safeReceiptData.orderNumber}</span>
                  </div>
                  {safeReceiptData.tableName && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Table:</span>
                      <span>{safeReceiptData.tableName}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Payment Method:</span>
                    <span>{safeReceiptData.paymentMethod || 'Card'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Items Count:</span>
                    <span>{safeReceiptData.items?.length || 0}</span>
                  </div>
                </div>
              </div>

              {/* Allergen Warning if applicable */}
              {hasAllergens && (
                <div className="p-4 bg-orange-50 dark:bg-orange-900/30 border border-orange-200 dark:border-orange-700 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                    <span className="font-medium text-orange-800 dark:text-orange-200">Allergen Alert</span>
                  </div>
                  <p className="text-sm text-orange-700 dark:text-orange-300">
                    This receipt contains allergen information for food safety compliance.
                  </p>
                  <div className="mt-2 text-xs text-orange-600 dark:text-orange-400">
                    Allergens: {getAllergens().join(', ')}
                  </div>
                </div>
              )}

              {/* Printer Status */}
              <div className="p-4 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Printer className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <span className="font-medium text-blue-800 dark:text-blue-200">Printer Status</span>
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-blue-700 dark:text-blue-300">Browser Printing:</span>
                    <span className="text-green-600 font-medium">Ready</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700 dark:text-blue-300">Bluetooth:</span>
                    <span className={btReady ? "text-green-600" : "text-red-600"}>
                      {btReady ? "Available" : "Not Available"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="pt-4 border-t">
          <div className="flex items-center justify-between w-full">
            <div className="text-sm text-muted-foreground">
              Receipt generated at {new Date().toLocaleTimeString()}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
              <Button onClick={handleBluetoothPrint} disabled={btConnecting || !btReady}>
                {btConnecting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <Bluetooth className="h-4 w-4 mr-2" />
                    Print via Bluetooth
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogFooter>

        {/* Bluetooth Printer Dialog */}
        <BluetoothPrinterDialog open={btDialogOpen} onOpenChange={setBtDialogOpen} onConnected={() => setBtDialogOpen(false)} />
      </DialogContent>
    </Dialog>
  );
};

const ReceiptPreview: React.FC<{ receiptData: ReceiptData }> = ({ receiptData }) => {
  const getAllergens = () => {
    const allergenSet = new Set<string>();
    if (receiptData && receiptData.items && Array.isArray(receiptData.items)) {
      receiptData.items.forEach(item => {
        if (item && item.allergens && Array.isArray(item.allergens) && item.allergens.length > 0) {
          item.allergens.forEach(allergen => {
            if (allergen && typeof allergen === 'string') {
              allergenSet.add(allergen);
            }
          });
        }
      });
    }
    return Array.from(allergenSet).sort();
  };

  const hasAllergens = getAllergens().length > 0;

  return (
    <div className="text-center space-y-3 max-w-sm mx-auto">
      {/* Restaurant Header */}
      <div className="border-b-2 border-dashed border-muted-foreground/30 pb-3 mb-4">
        <h2 className="text-base font-bold mb-1">
          {receiptData?.restaurantInfo?.name || 'Restaurant Name'}
        </h2>
        <div className="text-xs space-y-0.5 text-muted-foreground">
          <p>{receiptData?.restaurantInfo?.address || 'Restaurant Address'}</p>
          <p>{receiptData?.restaurantInfo?.phone || 'Phone Number'}</p>
          {receiptData?.restaurantInfo?.vatNumber && (
            <p>VAT: {receiptData.restaurantInfo.vatNumber}</p>
          )}
        </div>
      </div>

      {/* Order Information */}
      <div className="text-left space-y-1.5">
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-muted-foreground">Order #:</span>
            <br />
            <span className="font-mono font-medium">{receiptData?.orderNumber || 'N/A'}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Date:</span>
            <br />
            <span className="font-medium">
              {receiptData?.timestamp ? receiptData.timestamp.toLocaleDateString() : new Date().toLocaleDateString()}
            </span>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-2 text-xs">
          {receiptData?.tableName && (
            <div>
              <span className="text-muted-foreground">Table:</span>
              <br />
              <span className="font-medium">{receiptData.tableName}</span>
            </div>
          )}
          <div>
            <span className="text-muted-foreground">Time:</span>
            <br />
            <span className="font-medium">
              {receiptData?.timestamp ? receiptData.timestamp.toLocaleTimeString() : new Date().toLocaleTimeString()}
            </span>
          </div>
        </div>
      </div>

      <div className="border-b border-dashed border-muted-foreground/20 my-3"></div>

      {/* Order Items */}
      <div className="text-left space-y-2">
        <h3 className="text-sm font-semibold mb-2">Order Items</h3>
        {receiptData?.items && Array.isArray(receiptData.items) ? receiptData.items.map((item, index) => (
          <div key={index} className="space-y-1 pb-2 border-b border-dashed border-muted-foreground/10 last:border-b-0">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <span className="text-sm font-medium">{item?.quantity || 0}x {item?.name || 'Unknown Item'}</span>
                {item?.addOns && Array.isArray(item.addOns) && item.addOns.length > 0 && (
                  <div className="text-xs text-muted-foreground mt-0.5 ml-3">
                    + {item.addOns.map(addOn => addOn?.name || 'Unknown Add-on').join(', ')}
                  </div>
                )}
                {item?.notes && (
                  <div className="text-xs text-muted-foreground mt-0.5 ml-3 italic">
                    Note: {item.notes}
                  </div>
                )}
              </div>
              <span className="text-sm font-medium ml-2">
                £{((item?.price || 0) * (item?.quantity || 0)).toFixed(2)}
              </span>
            </div>
          </div>
        )) : (
          <div className="text-center text-muted-foreground text-sm py-4">
            No items in order
          </div>
        )}
      </div>

      <div className="border-b border-dashed border-muted-foreground/20 my-3"></div>

      {/* Order Totals */}
      <div className="text-left space-y-1.5">
        <h3 className="text-sm font-semibold mb-2">Order Summary</h3>
        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Subtotal:</span>
            <span>£{(receiptData?.subtotal || 0).toFixed(2)}</span>
          </div>
          
          {receiptData?.discounts && Array.isArray(receiptData.discounts) && receiptData.discounts.length > 0 && (
            <>
              {receiptData.discounts.map((discount, index) => (
                <div key={index} className="flex justify-between text-sm text-green-600">
                  <span>{discount?.promo_code || 'Discount'}:</span>
                  <span>-£{(discount?.discount_amount || 0).toFixed(2)}</span>
                </div>
              ))}
            </>
          )}
          
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">VAT ({((receiptData?.vatRate || 0.20) * 100).toFixed(0)}%):</span>
            <span>£{((receiptData?.total || 0) * (receiptData?.vatRate || 0.20)).toFixed(2)}</span>
          </div>
          
          <div className="border-t border-muted-foreground/20 pt-1 mt-2">
            <div className="flex justify-between text-base font-bold">
              <span>TOTAL:</span>
              <span>£{(receiptData?.total || 0).toFixed(2)}</span>
            </div>
          </div>
          
          <div className="flex justify-between text-sm pt-1">
            <span className="text-muted-foreground">Payment Method:</span>
            <span className="font-medium">{receiptData?.paymentMethod || 'Card'}</span>
          </div>
        </div>
      </div>

      {/* Allergen Information */}
      {hasAllergens && (
        <>
          <div className="border-b border-dashed border-muted-foreground/20 my-3"></div>
          <div className="text-left">
            <div className="flex items-center gap-1 mb-2">
              <AlertTriangle className="h-3 w-3 text-orange-600" />
              <span className="font-bold text-orange-600 text-sm">ALLERGEN INFORMATION</span>
            </div>
            <div className="text-xs space-y-1">
              <p className="font-medium">Possible Allergens: {getAllergens().join(', ')}</p>
              <p className="text-muted-foreground">
                Please inform staff of any allergies or dietary requirements.
                This information is provided for guidance only.
              </p>
            </div>
          </div>
        </>
      )}

      <div className="border-b-2 border-dashed border-muted-foreground/30 my-3"></div>

      {/* Footer */}
      <div className="text-xs text-center space-y-1 text-muted-foreground">
        <p className="font-medium">Thank you for dining with us!</p>
        <p>Please retain this receipt for your records</p>
        <p className="text-xs">Receipt generated: {new Date().toLocaleString()}</p>
      </div>
    </div>
  );
};

const generateReceiptHtml = (receiptData: ReceiptData): string => {
  const getAllergens = () => {
    const allergenSet = new Set<string>();
    if (receiptData && receiptData.items && Array.isArray(receiptData.items)) {
      receiptData.items.forEach(item => {
        if (item && item.allergens && Array.isArray(item.allergens) && item.allergens.length > 0) {
          item.allergens.forEach(allergen => {
            if (allergen && typeof allergen === 'string') {
              allergenSet.add(allergen);
            }
          });
        }
      });
    }
    return Array.from(allergenSet).sort();
  };

  const hasAllergens = getAllergens().length > 0;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Receipt - ${receiptData.orderNumber}</title>
      <style>
        body { font-family: 'Courier New', monospace; font-size: 12px; margin: 0; padding: 20px; }
        .receipt { max-width: 300px; margin: 0 auto; }
        .center { text-align: center; }
        .left { text-align: left; }
        .bold { font-weight: bold; }
        .dashed { border-bottom: 1px dashed #000; margin: 10px 0; }
        .flex { display: flex; justify-content: space-between; }
        .allergen-warning { color: #d97706; font-weight: bold; }
        .allergen-info { font-size: 10px; color: #666; }
        @media print {
          body { margin: 0; padding: 10px; }
          .receipt { max-width: none; }
        }
      </style>
    </head>
    <body>
      <div class="receipt">
        <div class="center">
          <h2 class="bold">${receiptData?.restaurantInfo?.name || 'Restaurant'}</h2>
          <div>${receiptData?.restaurantInfo?.address || 'Address not available'}</div>
          <div>${receiptData?.restaurantInfo?.phone || 'Phone not available'}</div>
          ${receiptData?.restaurantInfo?.vatNumber ? `<div>VAT: ${receiptData.restaurantInfo.vatNumber}</div>` : ''}
        </div>

        <div class="dashed"></div>

        <div class="left">
          <div class="flex"><span>Order #:</span><span>${receiptData?.orderNumber || 'N/A'}</span></div>
          ${receiptData?.tableName ? `<div class="flex"><span>Table:</span><span>${receiptData.tableName}</span></div>` : ''}
          <div class="flex"><span>Date:</span><span>${receiptData?.timestamp ? receiptData.timestamp.toLocaleDateString() : new Date().toLocaleDateString()}</span></div>
          <div class="flex"><span>Time:</span><span>${receiptData?.timestamp ? receiptData.timestamp.toLocaleTimeString() : new Date().toLocaleTimeString()}</span></div>
        </div>
        
        <div class="dashed"></div>
        
        <div class="left">
          ${receiptData?.items && Array.isArray(receiptData.items) ? receiptData.items.map(item => `
            <div class="flex">
              <span>${item?.quantity || 0}x ${item?.name || 'Unknown Item'}</span>
              <span>£${((item?.price || 0) * (item?.quantity || 0)).toFixed(2)}</span>
            </div>
            ${item?.addOns && Array.isArray(item.addOns) && item.addOns.length > 0 ? `<div style="margin-left: 20px; font-size: 10px;">+ ${item.addOns.map(addOn => addOn?.name || 'Unknown Add-on').join(', ')}</div>` : ''}
            ${item?.notes ? `<div style="margin-left: 20px; font-size: 10px; font-style: italic;">Note: ${item.notes}</div>` : ''}
          `).join('') : '<div style="text-align: center; color: #666;">No items in order</div>'}
        </div>
        
        <div class="dashed"></div>
        
        <div class="left">
          <div class="flex"><span>Subtotal:</span><span>£${(receiptData?.subtotal || 0).toFixed(2)}</span></div>
          ${receiptData?.discounts && Array.isArray(receiptData.discounts) ? receiptData.discounts.map(discount => `
            <div class="flex" style="color: green;">
              <span>${discount?.promo_code || 'Discount'}:</span>
              <span>-£${(discount?.discount_amount || 0).toFixed(2)}</span>
            </div>
          `).join('') : ''}
          <div class="flex"><span>VAT (${((receiptData?.vatRate || 0.20) * 100).toFixed(0)}%):</span><span>£${((receiptData?.total || 0) * (receiptData?.vatRate || 0.20)).toFixed(2)}</span></div>
          <div class="flex bold" style="border-top: 1px solid #000; padding-top: 5px;">
            <span>TOTAL:</span><span>£${(receiptData?.total || 0).toFixed(2)}</span>
          </div>
          <div class="flex"><span>Payment Method:</span><span>${receiptData?.paymentMethod || 'Card'}</span></div>
        </div>
        
        ${hasAllergens ? `
          <div class="dashed"></div>
          <div class="left">
            <div class="allergen-warning">⚠️ ALLERGEN INFORMATION</div>
            <div class="allergen-info">
              <div>Possible Allergens: ${getAllergens().join(', ')}</div>
              <div>Please inform staff of any allergies or dietary requirements. This information is provided for guidance only.</div>
            </div>
          </div>
        ` : ''}
        
        <div class="dashed"></div>
        
        <div class="center">
          <div>Thank you for dining with us!</div>
          <div>Please retain this receipt for your records</div>
        </div>
      </div>
    </body>
    </html>
  `;
};

export default ReceiptPrinter;
