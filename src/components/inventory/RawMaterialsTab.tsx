import React, { useState, useMemo, useEffect } from 'react';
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
  Package,
  BarChart3,
  Plus,
  Printer,
  AlertTriangle,
  Clock,
  Calendar,
  TrendingDown
} from 'lucide-react';

import { 
  RawMaterial, 
  StockBatch,
  InventoryFilters, 
  SortOptions,
  WasteLogEntry
} from '@/types/inventory';
import RawMaterialDetailModal from './RawMaterialDetailModal';
import StockHistoryModal from './StockHistoryModal';
import EditRawMaterialModal from './EditRawMaterialModal';
import StockUpdateDialog from './StockUpdateDialog';
import PrintLabelDialog from './PrintLabelDialog';
import { mockInventoryService } from '@/services/mockInventoryService';

interface RawMaterialsTabProps {
  materials: RawMaterial[];
  filters: InventoryFilters;
  sortOptions: SortOptions;
  onStockUpdate: (itemId: string, newStock: number, itemType: 'raw_material') => void;
  onSortChange: (sortOptions: SortOptions) => void;
}

export default function RawMaterialsTab({
  materials,
  filters,
  sortOptions,
  onStockUpdate,
  onSortChange
}: RawMaterialsTabProps) {
  // Filter tab state
  const [activeFilterTab, setActiveFilterTab] = useState<'all' | 'low-stock' | 'expiring' | 'waste-log' | 'forecast'>('all');
  
  // Waste log state
  const [wasteLogEntries, setWasteLogEntries] = useState<WasteLogEntry[]>([]);
  
  // Modal states
  const [selectedItem, setSelectedItem] = useState<RawMaterial | null>(null);
  const [selectedBatch, setSelectedBatch] = useState<StockBatch | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showStockHistoryModal, setShowStockHistoryModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showStockUpdateModal, setShowStockUpdateModal] = useState(false);
  const [showPrintLabelModal, setShowPrintLabelModal] = useState(false);
  
  // Expandable row states
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [stockBatches, setStockBatches] = useState<{ [itemId: string]: StockBatch[] }>({});

  // Fetch waste log data when component mounts or when activeFilterTab changes to waste-log
  useEffect(() => {
    if (activeFilterTab === 'waste-log') {
      fetchWasteLogData();
    }
  }, [activeFilterTab]);

  const fetchWasteLogData = async () => {
    try {
      const wasteData = await mockInventoryService.getWasteLog();
      setWasteLogEntries(wasteData);
    } catch (error) {
      console.error('Error fetching waste log:', error);
    }
  };

  const toggleRowExpansion = async (itemId: string) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
        // Fetch stock batches when expanding
        if (!stockBatches[itemId]) {
          fetchStockBatches(itemId);
        }
      }
      return newSet;
    });
  };

  const fetchStockBatches = async (itemId: string) => {
    try {
      const batches = await mockInventoryService.getStockBatches(itemId);
      setStockBatches(prev => ({
        ...prev,
        [itemId]: batches
      }));
    } catch (error) {
      console.error('Failed to fetch stock batches:', error);
    }
  };

  const handlePrintBatch = (batch: StockBatch, material: RawMaterial) => {
    // Set the selected material and open the print label dialog
    setSelectedItem(material);
    setSelectedBatch(batch);
    setShowPrintLabelModal(true);
  };

  // Filter and sort materials
  const filteredMaterials = useMemo(() => {
    let filtered = materials.filter(material => {
      const matchesSearch = filters.search === '' || 
        material.item_name.toLowerCase().includes(filters.search.toLowerCase()) ||
        material.item_number?.toLowerCase().includes(filters.search.toLowerCase()) ||
        material.supplier?.toLowerCase().includes(filters.search.toLowerCase());
      
      const matchesCategory = filters.category === 'all' || material.category === filters.category;
      
      const matchesStatus = filters.status === 'all' || material.stock_status === filters.status;
      
      const matchesSupplier = filters.supplier === 'all' || material.supplier === filters.supplier;
      
      const matchesLocation = filters.location === 'all' || material.location === filters.location;

      // Filter tab specific filtering
      let matchesFilterTab = true;
      switch (activeFilterTab) {
        case 'low-stock':
          matchesFilterTab = material.stock_status === 'critical' || material.stock_status === 'low';
          break;
        case 'expiring':
          if (material.expiry_date) {
            const expiryDate = new Date(material.expiry_date);
            const today = new Date();
            const daysDiff = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
            matchesFilterTab = daysDiff <= 7 && daysDiff >= 0; // Expiring within 7 days
          } else {
            matchesFilterTab = false;
          }
          break;
        case 'all':
        default:
          matchesFilterTab = true;
          break;
      }

      return matchesSearch && matchesCategory && matchesStatus && matchesSupplier && matchesLocation && matchesFilterTab;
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
        case 'supplier':
          return direction * (a.supplier || '').localeCompare(b.supplier || '');
        case 'expiry_date':
          const dateA = a.expiry_date ? new Date(a.expiry_date).getTime() : 0;
          const dateB = b.expiry_date ? new Date(b.expiry_date).getTime() : 0;
          return direction * (dateA - dateB);
        default:
          return 0;
      }
    });

    return filtered;
  }, [materials, filters, sortOptions, activeFilterTab]);

  const handleSort = (field: string) => {
    const newDirection = sortOptions.field === field && sortOptions.direction === 'asc' ? 'desc' : 'asc';
    onSortChange({ field: field as any, direction: newDirection });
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

  if (filteredMaterials.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No raw materials found</h3>
            <p className="text-muted-foreground">
              {filters.search || filters.category !== 'all' || filters.status !== 'all' 
                ? 'Try adjusting your filters to see more results.' 
                : 'Get started by adding your first raw material.'}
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
            <Package className="h-4 w-4" />
            All Items
          </TabsTrigger>
          <TabsTrigger value="low-stock" className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            Low Stock
          </TabsTrigger>
          <TabsTrigger value="expiring" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Expiring Soon
          </TabsTrigger>
          <TabsTrigger value="waste-log" className="flex items-center gap-2">
            <TrendingDown className="h-4 w-4" />
            Waste Log ({wasteLogEntries.length})
          </TabsTrigger>
          <TabsTrigger value="forecast" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Forecast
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
                <TableHead 
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSort('category')}
                >
                  <div className="flex items-center gap-2">
                    Category
                    {getSortIcon('category')}
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSort('current_stock')}
                >
                  <div className="flex items-center gap-2">
                    Current Stock
                    {getSortIcon('current_stock')}
                  </div>
                </TableHead>
                <TableHead>Units</TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSort('stock_status')}
                >
                  <div className="flex items-center gap-2">
                    Status
                    {getSortIcon('stock_status')}
                  </div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMaterials.map((material) => (
                <React.Fragment key={material.item_id}>
                  <TableRow 
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => toggleRowExpansion(material.item_id)}
                  >
                    <TableCell className="font-medium">
                      {material.item_name}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{material.category}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span>{material.current_stock}</span>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 w-6 p-0 hover:bg-green-100 hover:text-green-600"
                              onClick={(e) => {
                                e.stopPropagation();
                              }}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Select Item Number</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {stockBatches[material.item_id] ? (
                              stockBatches[material.item_id].length > 0 ? (
                                stockBatches[material.item_id].map((batch) => (
                                  <DropdownMenuItem
                                    key={batch.batch_id}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedItem(material);
                                      setSelectedBatch(batch);
                                      setShowStockUpdateModal(true);
                                    }}
                                  >
                                    {batch.item_number}
                                  </DropdownMenuItem>
                                ))
                              ) : (
                                <DropdownMenuItem disabled>
                                  No item numbers available
                                </DropdownMenuItem>
                              )
                            ) : (
                              <DropdownMenuItem 
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  await fetchStockBatches(material.item_id);
                                }}
                              >
                                Load item numbers...
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {material.unit}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(material.stock_status)}
                    </TableCell>
                  </TableRow>
                  {expandedRows.has(material.item_id) && (
                    <TableRow>
                      <TableCell colSpan={5} className="p-0">
                        <div className="p-4 bg-muted/30 border-t">
                          <h4 className="font-medium mb-3">Stock Batches for {material.item_name}</h4>
                          <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                              <thead>
                                <tr className="border-b border-gray-200 bg-gray-50">
                                  <th className="text-left p-2 text-gray-600 font-medium">Item Number</th>
                                  <th className="text-left p-2 text-gray-600 font-medium">Location</th>
                                  <th className="text-left p-2 text-gray-600 font-medium">Cost/Unit</th>
                                  <th className="text-left p-2 text-gray-600 font-medium">Stock</th>
                                  <th className="text-left p-2 text-gray-600 font-medium">Supplier</th>
                                  <th className="text-left p-2 text-gray-600 font-medium">Expiry Date</th>
                                  <th className="text-left p-2 text-gray-600 font-medium">VAT</th>
                                  <th className="text-left p-2 text-gray-600 font-medium">Actions</th>
                                </tr>
                              </thead>
                              <tbody>
                                {stockBatches[material.item_id] ? (
                                  stockBatches[material.item_id].length > 0 ? (
                                    stockBatches[material.item_id].map((batch) => (
                                      <tr key={batch.batch_id}>
                                        <td className="p-2">{batch.item_number || '—'}</td>
                                        <td className="p-2">{batch.location || '—'}</td>
                                        <td className="p-2">£{batch.cost_per_unit.toFixed(2)}</td>
                                        <td className="p-2">
                                          <div className="flex items-center gap-2">
                                            <span>{batch.stock_quantity} {material.unit}</span>
                                            <Button
                                              size="sm"
                                              variant="ghost"
                                              className="h-6 w-6 p-0 hover:bg-green-100 hover:text-green-600"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedItem(material);
                                                setSelectedBatch(batch);
                                                setShowStockUpdateModal(true);
                                              }}
                                              title="Update stock"
                                            >
                                              <Plus className="h-3 w-3" />
                                            </Button>
                                          </div>
                                        </td>
                                        <td className="p-2">{batch.supplier_name || '—'}</td>
                                        <td className="p-2">
                                          {batch.expiry_date ? 
                                            new Date(batch.expiry_date).toLocaleDateString() : 
                                            '—'
                                          }
                                        </td>
                                        <td className="p-2">{batch.vat_rate}%</td>
                                        <td className="p-2">
                                          <div className="flex items-center gap-1">
                                            <Button
                                              size="sm"
                                              variant="ghost"
                                              className="h-6 w-6 p-0 hover:bg-blue-100 hover:text-blue-600"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedItem(material);
                                                setSelectedBatch(batch);
                                                setShowEditModal(true);
                                              }}
                                              title="Edit batch"
                                            >
                                              <Edit className="h-3 w-3" />
                                            </Button>
                                            <Button
                                              size="sm"
                                              variant="ghost"
                                              className="h-6 w-6 p-0 hover:bg-gray-100 hover:text-gray-600"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                handlePrintBatch(batch, material);
                                              }}
                                              title="Print batch details"
                                            >
                                              <Printer className="h-3 w-3" />
                                            </Button>
                                          </div>
                                        </td>
                                      </tr>
                                    ))
                                  ) : (
                                    <tr>
                                      <td colSpan={8} className="p-4 text-center text-muted-foreground">
                                        No stock batches found for this item
                                      </td>
                                    </tr>
                                  )
                                ) : (
                                  <tr>
                                    <td colSpan={8} className="p-4 text-center text-muted-foreground">
                                      Loading stock batches...
                                    </td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                          <div className="mt-3 flex gap-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedItem(material);
                                setShowStockHistoryModal(true);
                              }}
                            >
                              <BarChart3 className="h-4 w-4 mr-2" />
                              Stock History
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

        <TabsContent value="low-stock">
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  {/* Low stock items will use the same table structure but with filtered data */}
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item Name</TableHead>
                      <TableHead>Current Stock</TableHead>
                      <TableHead>Min Threshold</TableHead>
                      <TableHead>Stock Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMaterials.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                          No low stock items found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredMaterials.map((material) => (
                        <TableRow key={material.item_id}>
                          <TableCell>{material.item_name}</TableCell>
                          <TableCell>{material.current_stock} {material.unit}</TableCell>
                          <TableCell>{material.minimum_threshold} {material.unit}</TableCell>
                          <TableCell>{getStatusBadge(material.stock_status)}</TableCell>
                          <TableCell>
                            <Button size="sm" variant="outline">
                              Restock
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expiring">
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  {/* Expiring items table */}
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item Name</TableHead>
                      <TableHead>Current Stock</TableHead>
                      <TableHead>Expiry Date</TableHead>
                      <TableHead>Days Until Expiry</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMaterials.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                          No items expiring soon
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredMaterials.map((material) => {
                        const expiryDate = material.expiry_date ? new Date(material.expiry_date) : null;
                        const today = new Date();
                        const daysDiff = expiryDate ? Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 3600 * 24)) : null;
                        
                        return (
                          <TableRow key={material.item_id}>
                            <TableCell>{material.item_name}</TableCell>
                            <TableCell>{material.current_stock} {material.unit}</TableCell>
                            <TableCell>
                              {expiryDate ? expiryDate.toLocaleDateString() : 'No expiry date'}
                            </TableCell>
                            <TableCell>
                              {daysDiff !== null ? (
                                <Badge variant={daysDiff <= 3 ? 'destructive' : daysDiff <= 7 ? 'secondary' : 'default'}>
                                  {daysDiff <= 0 ? 'Expired' : `${daysDiff} days`}
                                </Badge>
                              ) : (
                                'N/A'
                              )}
                            </TableCell>
                            <TableCell>
                              <Button size="sm" variant="outline">
                                Use First
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="waste-log">
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {wasteLogEntries.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                          No waste records found
                        </TableCell>
                      </TableRow>
                    ) : (
                      wasteLogEntries.map((entry) => (
                        <TableRow key={entry.id}>
                          <TableCell className="font-medium">
                            {entry.item_name}
                            {entry.batch_id && (
                              <div className="text-xs text-muted-foreground">
                                Batch: {entry.batch_id}
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            {entry.quantity_wasted} {entry.unit}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                              {entry.reason}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium text-red-600">
                            £{entry.cost.toFixed(2)}
                          </TableCell>
                          <TableCell>
                            {new Date(entry.date).toLocaleDateString('en-GB', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric'
                            })}
                            <div className="text-xs text-muted-foreground">
                              {new Date(entry.date).toLocaleTimeString('en-GB', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </div>
                          </TableCell>
                          <TableCell>
                            {entry.notes ? (
                              <span className="text-sm">{entry.notes}</span>
                            ) : (
                              <span className="text-muted-foreground text-sm">—</span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="forecast">
          <Card>
            <CardContent className="p-6">
              <div className="text-center text-muted-foreground">
                <Clock className="h-12 w-12 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Inventory Forecast</h3>
                <p>Demand forecasting and inventory planning will be displayed here.</p>
                <p className="text-sm mt-2">Coming soon...</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    
    {/* Modals */}
    <RawMaterialDetailModal
      open={showDetailModal}
      onOpenChange={setShowDetailModal}
      material={selectedItem}
    />
    
    <StockHistoryModal
      open={showStockHistoryModal}
      onOpenChange={setShowStockHistoryModal}
      itemId={selectedItem?.item_id || ''}
      itemName={selectedItem?.item_name || ''}
    />
    
    <EditRawMaterialModal
      open={showEditModal}
      onOpenChange={(open) => {
        setShowEditModal(open);
        if (!open) {
          setSelectedBatch(null); // Clear selected batch when modal closes
        }
      }}
      material={selectedItem}
      selectedBatch={selectedBatch}
      onMaterialUpdated={(updatedMaterial) => {
        // Callback to refresh the materials list
        onStockUpdate(updatedMaterial.item_id, updatedMaterial.current_stock, 'raw_material');
        
        // Refresh stock batches cache for this material
        if (stockBatches[updatedMaterial.item_id]) {
          fetchStockBatches(updatedMaterial.item_id);
        }
      }}
    />

    <StockUpdateDialog
      open={showStockUpdateModal}
      onOpenChange={(open) => {
        setShowStockUpdateModal(open);
        if (!open) {
          setSelectedItem(null);
          setSelectedBatch(null);
        }
      }}
      material={selectedItem}
      selectedBatch={selectedBatch}
      onStockUpdated={(updatedMaterial) => {
        // Refresh materials list
        onStockUpdate(updatedMaterial.item_id, updatedMaterial.current_stock, 'raw_material');
        
        // Refresh stock batches cache for this material
        if (stockBatches[updatedMaterial.item_id]) {
          fetchStockBatches(updatedMaterial.item_id);
        }
      }}
    />

    <PrintLabelDialog
      open={showPrintLabelModal}
      onOpenChange={(open) => {
        setShowPrintLabelModal(open);
        if (!open) {
          setSelectedItem(null);
          setSelectedBatch(null);
        }
      }}
      material={selectedItem}
      batch={selectedBatch}
      onStockUpdated={(itemId: string, newStock: number) => {
        // Call the parent's onStockUpdate to refresh the data
        onStockUpdate(itemId, newStock, 'raw_material');
        
        // Also refresh the stock batches for this item
        fetchStockBatches(itemId);
      }}
    />
    </>
  );
}
