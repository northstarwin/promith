import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { 
  CalendarIcon,
  Clock, 
  Package,
  ChefHat,
  Calculator,
  TrendingUp,
  Users,
  Timer,
  Plus,
  CheckCircle,
  AlertTriangle,
  Star
} from 'lucide-react';
import { format } from 'date-fns';
import { prepDataService, PrepItem, ProductionLog, PrepItemRecipe } from '@/api/prepDataService';

interface ProductionPlan {
  prepItemId: number;
  prepItemName: string;
  plannedQuantity: number;
  plannedDate: Date;
  plannedStartTime: string;
  assignedEmployee: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  notes: string;
}

export default function ProductionPlanning() {
  const [prepItems, setPrepItems] = useState<PrepItem[]>([]);
  const [productionLog, setProductionLog] = useState<ProductionLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPlanDialog, setShowPlanDialog] = useState(false);
  const [selectedItem, setSelectedItem] = useState<PrepItem | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [productionPlan, setProductionPlan] = useState<ProductionPlan>({
    prepItemId: 0,
    prepItemName: '',
    plannedQuantity: 1,
    plannedDate: new Date(),
    plannedStartTime: '08:00',
    assignedEmployee: '',
    priority: 'medium',
    notes: ''
  });

  useEffect(() => {
    loadProductionData();
  }, []);

  const loadProductionData = async () => {
    try {
      setLoading(true);
      const [items, logs] = await Promise.all([
        prepDataService.getActivePrepItems(),
        prepDataService.getRecentProduction(7)
      ]);
      setPrepItems(items);
      setProductionLog(logs);
    } catch (error) {
      console.error('Error loading production data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlanProduction = (item: PrepItem) => {
    setSelectedItem(item);
    setProductionPlan({
      prepItemId: item.id,
      prepItemName: item.prep_item_name,
      plannedQuantity: 1,
      plannedDate: new Date(),
      plannedStartTime: '08:00',
      assignedEmployee: '',
      priority: 'medium',
      notes: ''
    });
    setShowPlanDialog(true);
  };

  const calculateEstimatedCost = (item: PrepItem, quantity: number): number => {
    const batchesNeeded = Math.ceil(quantity / item.portions_per_batch);
    return item.total_cost * batchesNeeded;
  };

  const calculateEstimatedTime = (item: PrepItem, quantity: number): number => {
    const batchesNeeded = Math.ceil(quantity / item.portions_per_batch);
    return item.total_time_minutes * batchesNeeded;
  };

  const formatTime = (minutes: number): string => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  const getUtilizationColor = (percentage: number): string => {
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getPriorityColor = (priority: string): string => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'low': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTodaysProduction = (): ProductionLog[] => {
    const today = new Date().toISOString().split('T')[0];
    return productionLog.filter(log => log.production_date === today);
  };

  const getExpiringToday = (): ProductionLog[] => {
    const today = new Date();
    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);
    
    return productionLog.filter(log => {
      const expiryDate = new Date(log.expires_at);
      return expiryDate <= endOfDay && log.quantity_remaining > 0;
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">Loading production data...</p>
        </div>
      </div>
    );
  }

  const todaysProduction = getTodaysProduction();
  const expiringToday = getExpiringToday();

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Production Planning</h1>
          <p className="text-muted-foreground">
            Plan and track prep item production schedules
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadProductionData}>
            Refresh Data
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Bulk Plan
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Production</CardTitle>
            <ChefHat className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todaysProduction.length}</div>
            <p className="text-xs text-muted-foreground">Batches completed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expiring Today</CardTitle>
            <Clock className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{expiringToday.length}</div>
            <p className="text-xs text-muted-foreground">Items need attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Items</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{prepItems.length}</div>
            <p className="text-xs text-muted-foreground">Available for production</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Utilization</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {productionLog.length > 0 
                ? Math.round(productionLog.reduce((sum, log) => sum + log.utilization_percentage, 0) / productionLog.length)
                : 0}%
            </div>
            <p className="text-xs text-muted-foreground">Last 7 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Alerts */}
      {expiringToday.length > 0 && (
        <Alert className="border-orange-200 bg-orange-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>{expiringToday.length} items expiring today</strong> - 
            Review and prioritize usage to minimize waste.
          </AlertDescription>
        </Alert>
      )}

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Prep Items for Planning */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Available Prep Items</CardTitle>
              <CardDescription>
                Select items to plan production batches
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {prepItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <div>
                          <h3 className="font-medium">{item.prep_item_name}</h3>
                          <p className="text-sm text-muted-foreground">{item.category}</p>
                        </div>
                        <Badge variant="outline">{item.prep_type}</Badge>
                      </div>
                      <div className="flex gap-6 mt-2 text-sm text-muted-foreground">
                        <span>
                          <Clock className="inline h-3 w-3 mr-1" />
                          {formatTime(item.total_time_minutes)}
                        </span>
                        <span>
                          <Package className="inline h-3 w-3 mr-1" />
                          {item.portions_per_batch} portions/batch
                        </span>
                        <span>
                          <Calculator className="inline h-3 w-3 mr-1" />
                          £{item.total_cost.toFixed(2)}/batch
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium mb-2">
                        £{item.cost_per_portion.toFixed(2)}/portion
                      </p>
                      <Button 
                        size="sm" 
                        onClick={() => handlePlanProduction(item)}
                      >
                        Plan Production
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Today's Activity */}
        <div className="space-y-6">
          {/* Today's Production */}
          <Card>
            <CardHeader>
              <CardTitle>Today's Production</CardTitle>
              <CardDescription>Completed batches</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {todaysProduction.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4">
                    No production today
                  </p>
                ) : (
                  todaysProduction.slice(0, 5).map((log) => (
                    <div key={log.id} className="p-3 border rounded-lg">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-medium text-sm">{log.prep_item_name}</h4>
                          <p className="text-xs text-muted-foreground">
                            Batch #{log.batch_number}
                          </p>
                          <p className="text-xs">
                            {log.quantity_produced} {log.unit}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 text-yellow-500" />
                            <span className="text-xs">{log.quality_rating}/5</span>
                          </div>
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${getUtilizationColor(log.utilization_percentage)}`}
                          >
                            {log.utilization_percentage.toFixed(0)}% used
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Expiring Items */}
          <Card>
            <CardHeader>
              <CardTitle>Expiring Today</CardTitle>
              <CardDescription>Items requiring immediate use</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {expiringToday.length === 0 ? (
                  <div className="text-center py-4">
                    <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">
                      No items expiring today
                    </p>
                  </div>
                ) : (
                  expiringToday.map((log) => (
                    <div key={log.id} className="p-3 border border-orange-200 bg-orange-50 rounded-lg">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-medium text-sm">{log.prep_item_name}</h4>
                          <p className="text-xs text-muted-foreground">
                            Batch #{log.batch_number}
                          </p>
                          <p className="text-xs">
                            {log.quantity_remaining} {log.unit} remaining
                          </p>
                        </div>
                        <Badge variant="destructive" className="text-xs">
                          Expires Today
                        </Badge>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Production Planning Dialog */}
      <Dialog open={showPlanDialog} onOpenChange={setShowPlanDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Plan Production: {selectedItem?.prep_item_name}</DialogTitle>
            <DialogDescription>
              Schedule a new production batch for this prep item
            </DialogDescription>
          </DialogHeader>

          {selectedItem && (
            <div className="space-y-6">
              {/* Item Details */}
              <div className="grid md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Item Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Category:</span>
                      <span>{selectedItem.category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Prep Type:</span>
                      <span>{selectedItem.prep_type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Portions/Batch:</span>
                      <span>{selectedItem.portions_per_batch}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Shelf Life:</span>
                      <span>{Math.floor(selectedItem.shelf_life_hours / 24)}d {selectedItem.shelf_life_hours % 24}h</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Cost & Time</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Cost/Batch:</span>
                      <span>£{selectedItem.total_cost.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Cost/Portion:</span>
                      <span>£{selectedItem.cost_per_portion.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Prep Time:</span>
                      <span>{formatTime(selectedItem.prep_time_minutes)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Time:</span>
                      <span>{formatTime(selectedItem.total_time_minutes)}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Planning Form */}
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="quantity">Planned Quantity (portions)</Label>
                    <Input
                      id="quantity"
                      type="number"
                      min="1"
                      value={productionPlan.plannedQuantity}
                      onChange={(e) => setProductionPlan({
                        ...productionPlan,
                        plannedQuantity: parseInt(e.target.value) || 1
                      })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="startTime">Start Time</Label>
                    <Input
                      id="startTime"
                      type="time"
                      value={productionPlan.plannedStartTime}
                      onChange={(e) => setProductionPlan({
                        ...productionPlan,
                        plannedStartTime: e.target.value
                      })}
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Planned Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-start text-left font-normal"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={setSelectedDate}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div>
                    <Label htmlFor="priority">Priority</Label>
                    <Select 
                      value={productionPlan.priority} 
                      onValueChange={(value) => setProductionPlan({
                        ...productionPlan,
                        priority: value as any
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="employee">Assigned Employee</Label>
                  <Select 
                    value={productionPlan.assignedEmployee} 
                    onValueChange={(value) => setProductionPlan({
                      ...productionPlan,
                      assignedEmployee: value
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select employee" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="John Smith">John Smith</SelectItem>
                      <SelectItem value="Sarah Johnson">Sarah Johnson</SelectItem>
                      <SelectItem value="Mike Brown">Mike Brown</SelectItem>
                      <SelectItem value="Lisa Wang">Lisa Wang</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    placeholder="Additional instructions or notes for this production batch..."
                    value={productionPlan.notes}
                    onChange={(e) => setProductionPlan({
                      ...productionPlan,
                      notes: e.target.value
                    })}
                  />
                </div>
              </div>

              {/* Calculations */}
              <Card className="bg-muted/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Production Estimates</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Batches Needed:</span>
                    <span>{Math.ceil(productionPlan.plannedQuantity / selectedItem.portions_per_batch)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Estimated Cost:</span>
                    <span>£{calculateEstimatedCost(selectedItem, productionPlan.plannedQuantity).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Estimated Time:</span>
                    <span>{formatTime(calculateEstimatedTime(selectedItem, productionPlan.plannedQuantity))}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Yield:</span>
                    <span>
                      {Math.ceil(productionPlan.plannedQuantity / selectedItem.portions_per_batch) * selectedItem.yield_quantity} {selectedItem.yield_unit}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setShowPlanDialog(false)}>
                  Cancel
                </Button>
                <Button>
                  Schedule Production
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
