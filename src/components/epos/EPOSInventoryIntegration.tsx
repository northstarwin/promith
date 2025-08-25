/**
 * EPOS Order Processing with Inventory Depletion
 * 
 * This component integrates with the EPOS system to:
 * 1. Process orders and automatically deplete inventory
 * 2. Check stock availability before confirming orders
 * 3. Show real-time inventory impact during order creation
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  ShoppingCart,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Package,
  Utensils,
  Clock,
  DollarSign
} from 'lucide-react';
import { toast } from 'sonner';

import inventoryDepletionService, {
  OrderDepletionRequest,
  OrderSimulationResult,
  OrderDepletionResult,
  OrderItem
} from '@/api/inventoryDepletionService';

// Mock menu items - in a real app this would come from your menu service
const MOCK_MENU_ITEMS = [
  { id: 1, name: "Grilled Chicken Pizza", price: 15.99, category: "Pizza" },
  { id: 2, name: "Margherita Pizza", price: 12.99, category: "Pizza" },
  { id: 3, name: "Herb Garlic Bread", price: 6.99, category: "Sides" },
  { id: 4, name: "Grilled Chicken Breast", price: 18.99, category: "Mains" },
];

interface CartItem {
  menu_item_id: number;
  name: string;
  price: number;
  quantity: number;
}

interface EPOSInventoryIntegrationProps {
  onOrderProcessed?: (result: OrderDepletionResult) => void;
}

export default function EPOSInventoryIntegration({ onOrderProcessed }: EPOSInventoryIntegrationProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [simulationResult, setSimulationResult] = useState<OrderSimulationResult | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSimulationDialog, setShowSimulationDialog] = useState(false);
  const [orderResult, setOrderResult] = useState<OrderDepletionResult | null>(null);
  const [autoCheckInventory, setAutoCheckInventory] = useState(true);

  // Simulate inventory check whenever cart changes
  useEffect(() => {
    if (cart.length > 0 && autoCheckInventory) {
      simulateInventoryImpact();
    }
  }, [cart, autoCheckInventory]);

  const addToCart = (menuItem: typeof MOCK_MENU_ITEMS[0]) => {
    const existingItem = cart.find(item => item.menu_item_id === menuItem.id);
    
    if (existingItem) {
      setCart(cart.map(item => 
        item.menu_item_id === menuItem.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, {
        menu_item_id: menuItem.id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: 1
      }]);
    }
  };

  const removeFromCart = (menuItemId: number) => {
    const existingItem = cart.find(item => item.menu_item_id === menuItemId);
    
    if (existingItem && existingItem.quantity > 1) {
      setCart(cart.map(item => 
        item.menu_item_id === menuItemId 
          ? { ...item, quantity: item.quantity - 1 }
          : item
      ));
    } else {
      setCart(cart.filter(item => item.menu_item_id !== menuItemId));
    }
  };

  const clearCart = () => {
    setCart([]);
    setSimulationResult(null);
    setOrderResult(null);
  };

  const simulateInventoryImpact = async () => {
    if (cart.length === 0) return;

    try {
      setIsSimulating(true);
      
      const orderItems: OrderItem[] = cart.map(item => ({
        menu_item_id: item.menu_item_id,
        quantity: item.quantity
      }));

      const request: OrderDepletionRequest = { order_items: orderItems };
      const result = await inventoryDepletionService.simulateOrder(request);
      
      setSimulationResult(result);
      
    } catch (error) {
      console.error('Error simulating inventory impact:', error);
      toast.error('Failed to check inventory availability');
    } finally {
      setIsSimulating(false);
    }
  };

  const processOrder = async () => {
    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    // Check inventory first if not already done
    if (!simulationResult) {
      await simulateInventoryImpact();
      return;
    }

    // If inventory check shows insufficient items, show warning
    if (!simulationResult.can_fulfill) {
      setShowSimulationDialog(true);
      return;
    }

    try {
      setIsProcessing(true);
      
      const orderItems: OrderItem[] = cart.map(item => ({
        menu_item_id: item.menu_item_id,
        quantity: item.quantity
      }));

      const transactionId = `txn_${Date.now()}`;
      const request: OrderDepletionRequest = { 
        order_items: orderItems,
        transaction_id: transactionId
      };
      
      const result = await inventoryDepletionService.processOrder(request);
      setOrderResult(result);
      
      // Call callback if provided
      if (onOrderProcessed) {
        onOrderProcessed(result);
      }
      
      toast.success('Order processed successfully and inventory updated');
      
      // Clear cart after successful processing
      clearCart();
      
    } catch (error) {
      console.error('Error processing order:', error);
      toast.error('Failed to process order');
    } finally {
      setIsProcessing(false);
    }
  };

  const forceProcessOrder = async () => {
    // Process order even with insufficient inventory (partial fulfillment)
    try {
      setIsProcessing(true);
      setShowSimulationDialog(false);
      
      const orderItems: OrderItem[] = cart.map(item => ({
        menu_item_id: item.menu_item_id,
        quantity: item.quantity
      }));

      const transactionId = `txn_${Date.now()}`;
      const request: OrderDepletionRequest = { 
        order_items: orderItems,
        transaction_id: transactionId
      };
      
      const result = await inventoryDepletionService.processOrder(request);
      setOrderResult(result);
      
      toast.warning('Order processed with partial inventory depletion');
      clearCart();
      
    } catch (error) {
      console.error('Error processing order:', error);
      toast.error('Failed to process order');
    } finally {
      setIsProcessing(false);
    }
  };

  const getTotalAmount = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getInventoryStatusIcon = () => {
    if (isSimulating) {
      return <Clock className="h-4 w-4 animate-spin text-blue-500" />;
    }
    
    if (!simulationResult) {
      return <Package className="h-4 w-4 text-gray-400" />;
    }
    
    if (simulationResult.can_fulfill) {
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    }
    
    return <XCircle className="h-4 w-4 text-red-500" />;
  };

  const getInventoryStatusText = () => {
    if (isSimulating) return "Checking inventory...";
    if (!simulationResult) return "No inventory check";
    if (simulationResult.can_fulfill) return "All items available";
    return `${simulationResult.insufficient_items.length} items insufficient`;
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">EPOS with Inventory Integration</h1>
          <p className="text-muted-foreground">
            Real-time inventory depletion and stock checking
          </p>
        </div>
        <div className="flex items-center gap-2">
          {getInventoryStatusIcon()}
          <span className="text-sm text-muted-foreground">
            {getInventoryStatusText()}
          </span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Menu Items */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Menu Items</CardTitle>
              <CardDescription>Select items to add to order</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {MOCK_MENU_ITEMS.map(item => (
                  <Card key={item.id} className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-medium">{item.name}</h3>
                          <p className="text-sm text-muted-foreground">{item.category}</p>
                        </div>
                        <span className="font-bold">${item.price}</span>
                      </div>
                      <Button 
                        size="sm" 
                        onClick={() => addToCart(item)}
                        className="w-full"
                      >
                        Add to Order
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Cart and Inventory Status */}
        <div className="space-y-6">
          {/* Cart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Current Order ({cart.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {cart.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  <ShoppingCart className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  No items in cart
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map(item => (
                    <div key={item.menu_item_id} className="flex items-center justify-between p-3 border rounded">
                      <div className="flex-1">
                        <div className="font-medium">{item.name}</div>
                        <div className="text-sm text-muted-foreground">
                          ${item.price} × {item.quantity} = ${(item.price * item.quantity).toFixed(2)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => removeFromCart(item.menu_item_id)}
                        >
                          -
                        </Button>
                        <span className="w-8 text-center">{item.quantity}</span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => addToCart(MOCK_MENU_ITEMS.find(m => m.id === item.menu_item_id)!)}
                        >
                          +
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                  <div className="border-t pt-3">
                    <div className="flex justify-between items-center font-bold text-lg">
                      <span>Total:</span>
                      <span>${getTotalAmount().toFixed(2)}</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      onClick={clearCart}
                      className="flex-1"
                    >
                      Clear Cart
                    </Button>
                    <Button 
                      onClick={processOrder}
                      disabled={isProcessing || isSimulating}
                      className="flex-1"
                    >
                      {isProcessing ? 'Processing...' : 'Process Order'}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Inventory Impact */}
          {simulationResult && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Inventory Impact
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {/* Overall Status */}
                  <div className={`p-3 rounded-lg ${
                    simulationResult.can_fulfill 
                      ? 'bg-green-50 border-green-200' 
                      : 'bg-red-50 border-red-200'
                  }`}>
                    <div className="flex items-center gap-2">
                      {simulationResult.can_fulfill ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-600" />
                      )}
                      <span className={`font-medium ${
                        simulationResult.can_fulfill ? 'text-green-800' : 'text-red-800'
                      }`}>
                        {simulationResult.can_fulfill ? 'All items available' : 'Insufficient inventory'}
                      </span>
                    </div>
                  </div>

                  {/* Insufficient Items */}
                  {simulationResult.insufficient_items.length > 0 && (
                    <div>
                      <h4 className="font-medium text-red-600 mb-2">Insufficient Items:</h4>
                      <div className="space-y-2">
                        {simulationResult.insufficient_items.map((item, index) => (
                          <Alert key={index} className="border-red-200">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertDescription className="text-sm">
                              <strong>{item.name}</strong>: Need {item.required}, have {item.available}
                            </AlertDescription>
                          </Alert>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Impact Summary */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="font-medium">Prep Items</div>
                      <div className="text-muted-foreground">
                        {simulationResult.prep_items_impact.length} affected
                      </div>
                    </div>
                    <div>
                      <div className="font-medium">Raw Materials</div>
                      <div className="text-muted-foreground">
                        {simulationResult.raw_materials_impact.length} affected
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSimulationDialog(true)}
                    className="w-full"
                  >
                    View Detailed Impact
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recent Order Result */}
          {orderResult && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  Order Processed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-sm">
                    <div>Transaction: {orderResult.transaction_id}</div>
                    <div>Items processed: {orderResult.total_items_processed}</div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="font-medium">Prep Items</div>
                      <div className="text-muted-foreground">
                        {orderResult.prep_items_depleted.length} depleted
                      </div>
                    </div>
                    <div>
                      <div className="font-medium">Raw Materials</div>
                      <div className="text-muted-foreground">
                        {orderResult.raw_materials_depleted.length} depleted
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Detailed Simulation Dialog */}
      <Dialog open={showSimulationDialog} onOpenChange={setShowSimulationDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Detailed Inventory Impact</DialogTitle>
            <DialogDescription>
              See exactly how this order will affect your inventory
            </DialogDescription>
          </DialogHeader>
          
          {simulationResult && (
            <div className="space-y-4">
              {/* Insufficient Items Warning */}
              {simulationResult.insufficient_items.length > 0 && (
                <Alert className="border-red-200">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="font-medium mb-2">Cannot fulfill order completely:</div>
                    <ul className="space-y-1">
                      {simulationResult.insufficient_items.map((item, index) => (
                        <li key={index} className="text-sm">
                          • <strong>{item.name}</strong>: Need {item.required}, have {item.available} (short by {item.deficit})
                        </li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}

              {/* Prep Items Impact */}
              {simulationResult.prep_items_impact.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Prep Items Impact:</h4>
                  <div className="space-y-2">
                    {simulationResult.prep_items_impact.map((impact, index) => (
                      <div key={index} className={`p-3 border rounded ${
                        !impact.sufficient ? 'border-red-200 bg-red-50' : 'border-gray-200'
                      }`}>
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="font-medium">{impact.prep_item_name}</div>
                            <div className="text-sm text-muted-foreground">
                              Will use: {impact.usage} units
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm">
                              {impact.current_stock} → {impact.remaining_after}
                            </div>
                            {!impact.sufficient && (
                              <Badge variant="destructive" className="mt-1">Insufficient</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Raw Materials Impact */}
              {simulationResult.raw_materials_impact.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Raw Materials Impact:</h4>
                  <div className="space-y-2">
                    {simulationResult.raw_materials_impact.map((impact, index) => (
                      <div key={index} className={`p-3 border rounded ${
                        !impact.sufficient ? 'border-red-200 bg-red-50' : 'border-gray-200'
                      }`}>
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="font-medium">{impact.material_name}</div>
                            <div className="text-sm text-muted-foreground">
                              Will use: {impact.usage} units
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm">
                              {impact.current_stock} → {impact.remaining_after}
                            </div>
                            {!impact.sufficient && (
                              <Badge variant="destructive" className="mt-1">Insufficient</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setShowSimulationDialog(false)}>
                  Close
                </Button>
                {!simulationResult.can_fulfill && (
                  <Button variant="destructive" onClick={forceProcessOrder}>
                    Process Anyway (Partial)
                  </Button>
                )}
                {simulationResult.can_fulfill && (
                  <Button onClick={() => {
                    setShowSimulationDialog(false);
                    processOrder();
                  }}>
                    Confirm Order
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
