/**
 * Production Management Component
 * 
 * This component manages prep item production with real-time
 * raw material depletion tracking and cost calculation.
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { 
  Utensils,
  Clock,
  DollarSign,
  Package,
  AlertTriangle,
  CheckCircle,
  Activity,
  TrendingUp,
  Calendar,
  User,
  RefreshCw,
  Play,
  Pause,
  Square,
  Timer
} from 'lucide-react';
import { toast } from 'sonner';

import inventoryDepletionService, {
  PrepItem,
  PrepItemRecipe,
  PrepItemProductionRequest,
  ProductionResult
} from '@/api/inventoryDepletionService';

interface ProductionJob {
  id: string;
  prep_item: PrepItem;
  quantity_to_produce: number;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  start_time?: Date;
  end_time?: Date;
  estimated_completion?: Date;
  assigned_employee?: number;
  notes?: string;
  result?: ProductionResult;
}

interface ProductionBatch {
  id: string;
  jobs: ProductionJob[];
  total_cost: number;
  start_time: Date;
  estimated_completion: Date;
  status: 'planning' | 'in_progress' | 'completed';
}

export default function ProductionManagement() {
  const [prepItems, setPrepItems] = useState<PrepItem[]>([]);
  const [selectedPrepItem, setSelectedPrepItem] = useState<PrepItem | null>(null);
  const [prepItemRecipe, setPrepItemRecipe] = useState<PrepItemRecipe[]>([]);
  const [productionJobs, setProductionJobs] = useState<ProductionJob[]>([]);
  const [currentBatch, setCurrentBatch] = useState<ProductionBatch | null>(null);
  const [loading, setLoading] = useState(true);

  // Production form state
  const [quantityToProduce, setQuantityToProduce] = useState<number>(1);
  const [assignedEmployee, setAssignedEmployee] = useState<number>(1);
  const [productionNotes, setProductionNotes] = useState<string>('');
  const [isAddingJob, setIsAddingJob] = useState(false);
  const [isProcessingBatch, setIsProcessingBatch] = useState(false);

  // Dialog states
  const [isProductionDialogOpen, setIsProductionDialogOpen] = useState(false);
  const [isRecipeDialogOpen, setIsRecipeDialogOpen] = useState(false);
  const [isBatchDialogOpen, setIsBatchDialogOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const prepItemsData = await inventoryDepletionService.getPrepItems();
      setPrepItems(prepItemsData);
    } catch (error) {
      console.error('Error loading prep items:', error);
      toast.error('Failed to load prep items');
    } finally {
      setLoading(false);
    }
  };

  const loadPrepItemRecipe = async (prepItemId: number) => {
    try {
      const recipe = await inventoryDepletionService.getPrepItemRecipe(prepItemId);
      setPrepItemRecipe(recipe);
    } catch (error) {
      console.error('Error loading prep item recipe:', error);
      toast.error('Failed to load recipe');
    }
  };

  const addProductionJob = () => {
    if (!selectedPrepItem || quantityToProduce <= 0) {
      toast.error('Please select a prep item and enter a valid quantity');
      return;
    }

    const newJob: ProductionJob = {
      id: `job_${Date.now()}`,
      prep_item: selectedPrepItem,
      quantity_to_produce: quantityToProduce,
      status: 'pending',
      assigned_employee: assignedEmployee,
      notes: productionNotes,
      estimated_completion: new Date(Date.now() + selectedPrepItem.prep_time_minutes * 60 * 1000)
    };

    setProductionJobs([...productionJobs, newJob]);
    
    // Reset form
    setSelectedPrepItem(null);
    setQuantityToProduce(1);
    setProductionNotes('');
    setIsProductionDialogOpen(false);
    
    toast.success(`Added ${newJob.prep_item.prep_item_name} to production queue`);
  };

  const removeProductionJob = (jobId: string) => {
    setProductionJobs(productionJobs.filter(job => job.id !== jobId));
  };

  const startIndividualProduction = async (job: ProductionJob) => {
    try {
      // Update job status
      const updatedJobs = productionJobs.map(j => 
        j.id === job.id 
          ? { ...j, status: 'in_progress' as const, start_time: new Date() }
          : j
      );
      setProductionJobs(updatedJobs);

      const request: PrepItemProductionRequest = {
        prep_item_id: job.prep_item.id,
        quantity_produced: job.quantity_to_produce,
        employee_id: job.assigned_employee || 1,
        location_id: 1
      };

      const result = await inventoryDepletionService.producePrepItem(request);

      // Update job with result
      const completedJobs = productionJobs.map(j => 
        j.id === job.id 
          ? { 
              ...j, 
              status: 'completed' as const, 
              end_time: new Date(),
              result: result
            }
          : j
      );
      setProductionJobs(completedJobs);

      toast.success(`Successfully produced ${result.quantity_produced} ${job.prep_item.yield_unit} of ${result.prep_item_name}`);
      
      // Refresh prep items data
      await loadData();
      
    } catch (error) {
      console.error('Error in production:', error);
      
      // Update job status to failed
      const failedJobs = productionJobs.map(j => 
        j.id === job.id 
          ? { ...j, status: 'failed' as const, end_time: new Date() }
          : j
      );
      setProductionJobs(failedJobs);
      
      toast.error('Production failed');
    }
  };

  const createProductionBatch = () => {
    if (productionJobs.length === 0) {
      toast.error('No production jobs to batch');
      return;
    }

    const totalPrepTime = productionJobs.reduce((total, job) => 
      total + job.prep_item.prep_time_minutes, 0
    );

    const newBatch: ProductionBatch = {
      id: `batch_${Date.now()}`,
      jobs: [...productionJobs],
      total_cost: 0, // Will be calculated after production
      start_time: new Date(),
      estimated_completion: new Date(Date.now() + totalPrepTime * 60 * 1000),
      status: 'planning'
    };

    setCurrentBatch(newBatch);
    setIsBatchDialogOpen(true);
  };

  const processBatch = async () => {
    if (!currentBatch) return;

    try {
      setIsProcessingBatch(true);
      
      // Update batch status
      const updatedBatch = { ...currentBatch, status: 'in_progress' as const };
      setCurrentBatch(updatedBatch);

      let totalCost = 0;
      const processedJobs: ProductionJob[] = [];

      // Process each job in sequence
      for (const job of currentBatch.jobs) {
        try {
          const request: PrepItemProductionRequest = {
            prep_item_id: job.prep_item.id,
            quantity_produced: job.quantity_to_produce,
            employee_id: job.assigned_employee || 1,
            location_id: 1
          };

          const result = await inventoryDepletionService.producePrepItem(request);
          
          totalCost += result.total_cost;
          
          processedJobs.push({
            ...job,
            status: 'completed',
            start_time: new Date(),
            end_time: new Date(),
            result: result
          });

          toast.success(`Completed: ${result.prep_item_name}`);
          
        } catch (error) {
          console.error(`Error producing ${job.prep_item.prep_item_name}:`, error);
          
          processedJobs.push({
            ...job,
            status: 'failed',
            start_time: new Date(),
            end_time: new Date()
          });
          
          toast.error(`Failed: ${job.prep_item.prep_item_name}`);
        }
      }

      // Update batch with results
      const completedBatch = {
        ...updatedBatch,
        status: 'completed' as const,
        jobs: processedJobs,
        total_cost: totalCost,
        end_time: new Date()
      };
      
      setCurrentBatch(completedBatch);
      
      // Clear production jobs
      setProductionJobs([]);
      
      toast.success(`Batch completed. Total cost: $${totalCost.toFixed(2)}`);
      
      // Refresh data
      await loadData();
      
    } catch (error) {
      console.error('Error processing batch:', error);
      toast.error('Batch processing failed');
    } finally {
      setIsProcessingBatch(false);
    }
  };

  const calculateJobCost = (job: ProductionJob): number => {
    if (!prepItemRecipe.length) return 0;
    
    const batches = job.quantity_to_produce / job.prep_item.yield_quantity;
    return prepItemRecipe.reduce((total, ingredient) => {
      const usage = ingredient.quantity_required * batches;
      const waste = usage * (ingredient.waste_percentage / 100);
      return total + ((usage + waste) * ingredient.cost_per_unit);
    }, 0);
  };

  const getTotalBatchCost = (): number => {
    return productionJobs.reduce((total, job) => total + calculateJobCost(job), 0);
  };

  const getStatusBadge = (status: ProductionJob['status']) => {
    const variants = {
      pending: 'secondary',
      in_progress: 'default',
      completed: 'default',
      failed: 'destructive'
    } as const;

    const colors = {
      pending: 'text-yellow-600',
      in_progress: 'text-blue-600',
      completed: 'text-green-600',
      failed: 'text-red-600'
    };

    return (
      <Badge variant={variants[status]} className={colors[status]}>
        {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading production data...</span>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Production Management</h1>
          <p className="text-muted-foreground">
            Manage prep item production with real-time inventory depletion
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={loadData} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => setIsProductionDialogOpen(true)}>
            <Utensils className="h-4 w-4 mr-2" />
            Add Production Job
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Prep Items</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{prepItems.length}</div>
            <div className="text-xs text-muted-foreground">Available for production</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Queued Jobs</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{productionJobs.length}</div>
            <div className="text-xs text-muted-foreground">
              {productionJobs.filter(j => j.status === 'pending').length} pending
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estimated Cost</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${getTotalBatchCost().toFixed(2)}</div>
            <div className="text-xs text-muted-foreground">For current batch</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Batch Status</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {currentBatch ? currentBatch.status : 'None'}
            </div>
            <div className="text-xs text-muted-foreground">Current batch</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Production Queue */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Production Queue</CardTitle>
                  <CardDescription>Manage production jobs and batches</CardDescription>
                </div>
                {productionJobs.length > 0 && (
                  <Button onClick={createProductionBatch} variant="outline">
                    <Activity className="h-4 w-4 mr-2" />
                    Create Batch
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {productionJobs.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  <Utensils className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  No production jobs queued
                </div>
              ) : (
                <div className="space-y-4">
                  {productionJobs.map(job => (
                    <Card key={job.id} className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-medium">{job.prep_item.prep_item_name}</h3>
                            {getStatusBadge(job.status)}
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                            <div>Quantity: {job.quantity_to_produce} {job.prep_item.yield_unit}</div>
                            <div>Prep Time: {job.prep_item.prep_time_minutes} min</div>
                            <div>Employee: #{job.assigned_employee}</div>
                            <div>Est. Cost: ${calculateJobCost(job).toFixed(2)}</div>
                          </div>
                          
                          {job.notes && (
                            <div className="mt-2 text-sm text-muted-foreground">
                              Notes: {job.notes}
                            </div>
                          )}
                          
                          {job.result && (
                            <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded text-sm">
                              <div className="font-medium text-green-800">Production Complete</div>
                              <div className="text-green-700">
                                Produced: {job.result.quantity_produced} {job.prep_item.yield_unit} | 
                                Cost: ${job.result.total_cost.toFixed(2)} | 
                                Batch: {job.result.batch_number}
                              </div>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex flex-col gap-2">
                          {job.status === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => startIndividualProduction(job)}
                              >
                                <Play className="h-4 w-4 mr-1" />
                                Start
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => removeProductionJob(job.id)}
                              >
                                Remove
                              </Button>
                            </>
                          )}
                          
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedPrepItem(job.prep_item);
                              loadPrepItemRecipe(job.prep_item.id);
                              setIsRecipeDialogOpen(true);
                            }}
                          >
                            View Recipe
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Available Prep Items */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Available Prep Items</CardTitle>
              <CardDescription>Items available for production</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {prepItems.slice(0, 8).map(item => (
                  <Card key={item.id} className="p-3 cursor-pointer hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="font-medium">{item.prep_item_name}</div>
                        <div className="text-sm text-muted-foreground">
                          Stock: {inventoryDepletionService.formatStockDisplay(item.current_stock, item.yield_unit)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Yield: {item.yield_quantity} {item.yield_unit}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => {
                          setSelectedPrepItem(item);
                          setQuantityToProduce(item.yield_quantity);
                          setIsProductionDialogOpen(true);
                        }}
                      >
                        <Utensils className="h-4 w-4" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Current Batch Status */}
      {currentBatch && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Current Batch: {currentBatch.id}
            </CardTitle>
            <CardDescription>
              Status: {currentBatch.status} | Jobs: {currentBatch.jobs.length} | 
              Est. Cost: ${currentBatch.total_cost.toFixed(2)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Button onClick={() => setIsBatchDialogOpen(true)} variant="outline">
                View Details
              </Button>
              {currentBatch.status === 'planning' && (
                <Button onClick={processBatch} disabled={isProcessingBatch}>
                  {isProcessingBatch ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      Start Batch
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add Production Job Dialog */}
      <Dialog open={isProductionDialogOpen} onOpenChange={setIsProductionDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Production Job</DialogTitle>
            <DialogDescription>
              Create a new production job for a prep item
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="prep-item-select">Prep Item</Label>
              <Select onValueChange={(value) => {
                const item = prepItems.find(p => p.id === parseInt(value));
                if (item) {
                  setSelectedPrepItem(item);
                  setQuantityToProduce(item.yield_quantity);
                  loadPrepItemRecipe(item.id);
                }
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Select prep item" />
                </SelectTrigger>
                <SelectContent>
                  {prepItems.map(item => (
                    <SelectItem key={item.id} value={item.id.toString()}>
                      {item.prep_item_name} (Current: {item.current_stock} {item.yield_unit})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedPrepItem && (
              <>
                <div>
                  <Label htmlFor="quantity">Quantity to Produce</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={quantityToProduce}
                    onChange={(e) => setQuantityToProduce(parseFloat(e.target.value) || 0)}
                    placeholder={`Enter quantity in ${selectedPrepItem.yield_unit}`}
                  />
                </div>

                <div>
                  <Label htmlFor="employee">Assigned Employee</Label>
                  <Select onValueChange={(value) => setAssignedEmployee(parseInt(value))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select employee" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Employee #1</SelectItem>
                      <SelectItem value="2">Employee #2</SelectItem>
                      <SelectItem value="3">Employee #3</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    value={productionNotes}
                    onChange={(e) => setProductionNotes(e.target.value)}
                    placeholder="Add any special instructions or notes"
                  />
                </div>

                <div className="p-4 bg-muted rounded-lg">
                  <h4 className="font-medium mb-2">Production Summary:</h4>
                  <div className="text-sm space-y-1">
                    <div>Prep Time: {selectedPrepItem.prep_time_minutes} minutes</div>
                    <div>Shelf Life: {selectedPrepItem.shelf_life_hours} hours</div>
                    <div>Current Stock: {selectedPrepItem.current_stock} {selectedPrepItem.yield_unit}</div>
                    <div>Estimated Cost: ${calculateJobCost({ 
                      prep_item: selectedPrepItem, 
                      quantity_to_produce: quantityToProduce 
                    } as ProductionJob).toFixed(2)}</div>
                  </div>
                </div>
              </>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsProductionDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={addProductionJob}
                disabled={!selectedPrepItem || quantityToProduce <= 0}
              >
                Add to Queue
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Recipe Dialog */}
      <Dialog open={isRecipeDialogOpen} onOpenChange={setIsRecipeDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              Recipe: {selectedPrepItem?.prep_item_name}
            </DialogTitle>
            <DialogDescription>
              Raw materials required for production
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {prepItemRecipe.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ingredient</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Current Stock</TableHead>
                    <TableHead>Cost</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {prepItemRecipe.map(ingredient => (
                    <TableRow key={ingredient.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{ingredient.material_name}</div>
                          <div className="text-sm text-muted-foreground">{ingredient.material_code}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {ingredient.quantity_required} {ingredient.unit}
                        {ingredient.waste_percentage > 0 && (
                          <div className="text-xs text-muted-foreground">
                            +{ingredient.waste_percentage}% waste
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        {inventoryDepletionService.formatStockDisplay(ingredient.current_stock, ingredient.base_unit)}
                      </TableCell>
                      <TableCell>
                        ${(ingredient.quantity_required * ingredient.cost_per_unit).toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{ingredient.preparation_notes}</div>
                        {ingredient.is_primary_ingredient && (
                          <Badge variant="secondary" className="mt-1">Primary</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center text-muted-foreground py-8">
                No recipe data available
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Batch Details Dialog */}
      <Dialog open={isBatchDialogOpen} onOpenChange={setIsBatchDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              Batch Details: {currentBatch?.id}
            </DialogTitle>
            <DialogDescription>
              Production batch overview and job details
            </DialogDescription>
          </DialogHeader>
          
          {currentBatch && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Status</Label>
                  <div className="font-medium">{currentBatch.status}</div>
                </div>
                <div>
                  <Label>Total Jobs</Label>
                  <div className="font-medium">{currentBatch.jobs.length}</div>
                </div>
                <div>
                  <Label>Total Cost</Label>
                  <div className="font-medium">${currentBatch.total_cost.toFixed(2)}</div>
                </div>
              </div>

              <div>
                <Label>Jobs in Batch</Label>
                <div className="space-y-2 mt-2">
                  {currentBatch.jobs.map(job => (
                    <div key={job.id} className="flex items-center justify-between p-3 border rounded">
                      <div>
                        <div className="font-medium">{job.prep_item.prep_item_name}</div>
                        <div className="text-sm text-muted-foreground">
                          Quantity: {job.quantity_to_produce} {job.prep_item.yield_unit}
                        </div>
                      </div>
                      <div className="text-right">
                        {getStatusBadge(job.status)}
                        {job.result && (
                          <div className="text-sm text-muted-foreground mt-1">
                            Cost: ${job.result.total_cost.toFixed(2)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
