import React, { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { 
  ChevronDown, 
  ChevronUp, 
  Edit, 
  Eye, 
  MoreHorizontal,
  ChefHat,
  Clock,
  BarChart3,
  Utensils,
  Plus
} from 'lucide-react';

import { 
  PrepItem, 
  InventoryFilters, 
  SortOptions 
} from '@/types/inventory';
import PrepItemDetailModal from './PrepItemDetailModal';
import StockHistoryModal from './StockHistoryModal';
import RecipeManagementModal from './RecipeManagementModal';
import EditPrepItemModal from './EditPrepItemModal';
import PrepItemEditConfirmDialog from './PrepItemEditConfirmDialog';

interface PrepItemsTabProps {
  items: PrepItem[];
  filters: InventoryFilters;
  sortOptions: SortOptions;
  onStockUpdate: (itemId: string, newStock: number, itemType: 'prep_item') => void;
  onSortChange: (sortOptions: SortOptions) => void;
}

export default function PrepItemsTab({
  items,
  filters,
  sortOptions,
  onStockUpdate,
  onSortChange
}: PrepItemsTabProps) {
  // Expandable rows state
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  
  // Filter tab state
  const [activeFilterTab, setActiveFilterTab] = useState<'all' | 'waste-log' | 'forecast'>('all');
  
  // Modal states
  const [selectedItem, setSelectedItem] = useState<PrepItem | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showStockHistoryModal, setShowStockHistoryModal] = useState(false);
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showEditConfirmModal, setShowEditConfirmModal] = useState(false);

  // Filter and sort prep items
  const filteredItems = useMemo(() => {
    let filtered = items.filter(item => {
      const matchesSearch = filters.search === '' || 
        item.item_name.toLowerCase().includes(filters.search.toLowerCase()) ||
        item.item_number?.toLowerCase().includes(filters.search.toLowerCase());
      
      const matchesCategory = filters.category === 'all' || item.category === filters.category;
      
      const matchesStatus = filters.status === 'all' || item.stock_status === filters.status;
      
      const matchesLocation = filters.location === 'all' || item.location === filters.location;

      return matchesSearch && matchesCategory && matchesStatus && matchesLocation;
    });

    // Sort
    filtered.sort((a, b) => {
      const direction = sortOptions.direction === 'asc' ? 1 : -1;
      
      switch (sortOptions.field) {
        case 'item_name':
          return direction * a.item_name.localeCompare(b.item_name);
        case 'category':
          return direction * (a.category || '').localeCompare(b.category || '');
        case 'current_stock':
          return direction * (a.current_stock - b.current_stock);
        case 'cost_per_unit':
          return direction * (a.cost_per_unit - b.cost_per_unit);
        case 'location':
          return direction * (a.location || '').localeCompare(b.location || '');
        default:
          return 0;
      }
    });

    return filtered;
  }, [items, filters, sortOptions]);

  const handleSort = (field: string) => {
    const newDirection = sortOptions.field === field && sortOptions.direction === 'asc' ? 'desc' : 'asc';
    onSortChange({ field: field as any, direction: newDirection });
  };

  const toggleRowExpansion = (itemId: string) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  };

  const handleConfirmEdit = () => {
    setShowEditModal(true);
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      critical: 'destructive',
      low: 'secondary',
      normal: 'default',
      overstocked: 'outline'
    } as const;

    const colors = {
      critical: 'text-red-600',
      low: 'text-orange-600',
      normal: 'text-green-600',
      overstocked: 'text-blue-600'
    };

    return (
      <Badge variant={variants[status as keyof typeof variants] || 'default'}>
        <span className={colors[status as keyof typeof colors] || ''}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
      </Badge>
    );
  };

  const getSortIcon = (field: string) => {
    if (sortOptions.field !== field) return null;
    return sortOptions.direction === 'asc' ? 
      <ChevronUp className="h-4 w-4" /> : 
      <ChevronDown className="h-4 w-4" />;
  };

  const formatShelfLife = (hours?: number) => {
    if (!hours) return '—';
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;
    return remainingHours === 0 ? `${days}d` : `${days}d ${remainingHours}h`;
  };

  if (filteredItems.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <ChefHat className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No prep items found</h3>
            <p className="text-muted-foreground">
              {filters.search || filters.category !== 'all' || filters.status !== 'all' 
                ? 'Try adjusting your filters to see more results.' 
                : 'Get started by adding your first prep item.'}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Tabs value={activeFilterTab} onValueChange={(value) => setActiveFilterTab(value as any)}>
        <TabsList className="mb-4">
          <TabsTrigger value="all" className="flex items-center gap-2">
            <ChefHat className="h-4 w-4" />
            All Prep Items
          </TabsTrigger>
          <TabsTrigger value="waste-log" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Prep Waste Log
          </TabsTrigger>
          <TabsTrigger value="forecast" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Prep Forecast
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
            <TableHeader>
              <TableRow>
                <TableHead 
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSort('item_name')}
                >
                  <div className="flex items-center gap-2">
                    Item Name
                    {getSortIcon('item_name')}
                  </div>
                </TableHead>
                <TableHead>Shelf Life</TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSort('current_stock')}
                >
                  <div className="flex items-center gap-2">
                    Current Stock
                    {getSortIcon('current_stock')}
                  </div>
                </TableHead>
                <TableHead>Unit</TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSort('category')}
                >
                  <div className="flex items-center gap-2">
                    Category
                    {getSortIcon('category')}
                  </div>
                </TableHead>
                <TableHead>Required Ingredients</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.map((item) => (
                <React.Fragment key={item.item_id}>
                  <TableRow 
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => toggleRowExpansion(item.item_id)}
                  >
                    <TableCell className="font-medium">
                      {item.item_name}
                    </TableCell>
                    <TableCell>
                      {formatShelfLife(item.shelf_life_hours)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span>{item.current_stock}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0 hover:bg-green-100 hover:text-green-600"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedItem(item);
                            setShowEditConfirmModal(true);
                          }}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {item.unit}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{item.category}</Badge>
                    </TableCell>
                    <TableCell>
                      {item.recipe && item.recipe.length > 0 ? (
                        <div className="text-sm">
                          <span className="text-muted-foreground">
                            {item.recipe.length} ingredient{item.recipe.length !== 1 ? 's' : ''}
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="ml-2 h-6 px-2 text-xs hover:bg-blue-100 hover:text-blue-600"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedItem(item);
                              setShowRecipeModal(true);
                            }}
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            View
                          </Button>
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-sm">No recipe</span>
                      )}
                    </TableCell>
                  </TableRow>
                  {expandedRows.has(item.item_id) && (
                    <TableRow>
                      <TableCell colSpan={6} className="p-0">
                        <div className="p-4 bg-muted/30 border-t">
                          <h4 className="font-medium mb-3">Details for {item.item_name}</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                              <h5 className="font-medium mb-2">Basic Information</h5>
                              <div className="space-y-1 text-sm">
                                <div><span className="font-medium">Item Number:</span> {item.item_number || '—'}</div>
                                <div><span className="font-medium">Location:</span> {item.location || '—'}</div>
                                <div><span className="font-medium">Cost/Unit:</span> £{item.cost_per_unit.toFixed(2)}</div>
                                <div><span className="font-medium">Total Value:</span> £{(item.current_stock * item.cost_per_unit).toFixed(2)}</div>
                              </div>
                            </div>
                            <div>
                              <h5 className="font-medium mb-2">Preparation Details</h5>
                              <div className="space-y-1 text-sm">
                                <div className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  <span className="font-medium">Prep Time:</span> {item.prep_time_minutes}m
                                </div>
                                <div><span className="font-medium">Shelf Life:</span> {formatShelfLife(item.shelf_life_hours)}</div>
                                <div><span className="font-medium">Recipe:</span> {item.recipe ? `${item.recipe.length} ingredients` : 'No recipe'}</div>
                                <div><span className="font-medium">Last Prepared:</span> {item.last_prepared ? new Date(item.last_prepared).toLocaleDateString() : '—'}</div>
                              </div>
                            </div>
                          </div>
                          {item.recipe && item.recipe.length > 0 && (
                            <div className="mb-4">
                              <h5 className="font-medium mb-2">Recipe Ingredients</h5>
                              <div className="overflow-x-auto">
                                <table className="w-full text-sm border border-border rounded">
                                  <thead>
                                    <tr className="border-b bg-muted/50">
                                      <th className="text-left p-2">Raw Material</th>
                                      <th className="text-left p-2">Quantity Needed</th>
                                      <th className="text-left p-2">Unit</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {item.recipe.map((ingredient, index) => (
                                      <tr key={index} className="border-b">
                                        <td className="p-2">{ingredient.raw_material_id}</td>
                                        <td className="p-2">{ingredient.quantity_needed}</td>
                                        <td className="p-2">{ingredient.unit}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}
                          <div className="mt-3 flex gap-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedItem(item);
                                setShowEditModal(true);
                              }}
                            >
                              <Edit className="h-4 w-4 mr-2" />
                              Edit Item
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedItem(item);
                                setShowRecipeModal(true);
                              }}
                            >
                              <Utensils className="h-4 w-4 mr-2" />
                              View Recipe
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedItem(item);
                                setShowStockHistoryModal(true);
                              }}
                            >
                              <BarChart3 className="h-4 w-4 mr-2" />
                              Prep History
                            </Button>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
        </TabsContent>

        <TabsContent value="waste-log">
          <Card>
            <CardContent className="p-6">
              <div className="text-center text-muted-foreground">
                <BarChart3 className="h-12 w-12 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Prep Waste Log</h3>
                <p>Waste tracking for prep items will be displayed here.</p>
                <p className="text-sm mt-2">Coming soon...</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="forecast">
          <Card>
            <CardContent className="p-6">
              <div className="text-center text-muted-foreground">
                <Clock className="h-12 w-12 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Prep Forecast</h3>
                <p>Preparation forecasting and planning will be displayed here.</p>
                <p className="text-sm mt-2">Coming soon...</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    
    {/* Modals */}
    <PrepItemEditConfirmDialog
      open={showEditConfirmModal}
      onOpenChange={setShowEditConfirmModal}
      item={selectedItem}
      onConfirmEdit={handleConfirmEdit}
    />
    
    <PrepItemDetailModal
      open={showDetailModal}
      onOpenChange={setShowDetailModal}
      item={selectedItem}
    />
    
    <StockHistoryModal
      open={showStockHistoryModal}
      onOpenChange={setShowStockHistoryModal}
      itemId={selectedItem?.item_id || ''}
      itemName={selectedItem?.item_name || ''}
    />
    
    <RecipeManagementModal
      open={showRecipeModal}
      onOpenChange={setShowRecipeModal}
      item={selectedItem}
    />
    
    <EditPrepItemModal
      open={showEditModal}
      onOpenChange={setShowEditModal}
      item={selectedItem}
      onItemUpdated={(updatedItem) => {
        // Callback to refresh the items list
        onStockUpdate(updatedItem.item_id, updatedItem.current_stock, 'prep_item');
      }}
    />
    </>
  );
}
