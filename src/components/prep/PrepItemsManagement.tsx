import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { 
  Clock, 
  Package,
  ChefHat,
  Thermometer,
  Calculator,
  Eye,
  Plus,
  Search,
  Filter
} from 'lucide-react';
import { prepDataService, PrepItem, PrepItemRecipe, PrepRecipeIngredient } from '@/api/prepDataService';

export default function PrepItemsManagement() {
  const [prepItems, setPrepItems] = useState<PrepItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedItem, setSelectedItem] = useState<{item: PrepItem, recipe: PrepItemRecipe} | null>(null);
  const [showRecipeDialog, setShowRecipeDialog] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  
  // New prep item form state
  const [newPrepItem, setNewPrepItem] = useState({
    prep_item_name: '',
    prep_item_code: '',
    description: '',
    category: '',
    subcategory: '',
    prep_type: 'fresh',
    storage_type: 'refrigerated',
    yield_quantity: 1,
    yield_unit: 'kg',
    portion_size: 100,
    portion_unit: 'g',
    portions_per_batch: 10,
    prep_time_minutes: 30,
    cook_time_minutes: 0,
    cooling_time_minutes: 0,
    shelf_life_hours: 48,
    storage_instructions: '',
    quality_standards: '',
    preparation_instructions: '',
    plating_notes: '',
    allergens: [] as string[],
    requires_freshness_check: false
  });

  useEffect(() => {
    loadPrepItems();
    loadCategories();
  }, []);

  const loadPrepItems = async () => {
    try {
      setLoading(true);
      const items = await prepDataService.getActivePrepItems();
      setPrepItems(items);
    } catch (error) {
      console.error('Error loading prep items:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const cats = await prepDataService.getPrepItemCategories();
      setCategories(cats);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const handleViewRecipe = async (item: PrepItem) => {
    try {
      const itemWithRecipe = await prepDataService.getPrepItemWithRecipe(item.id);
      if (itemWithRecipe) {
        setSelectedItem(itemWithRecipe);
        setShowRecipeDialog(true);
      }
    } catch (error) {
      console.error('Error loading recipe:', error);
    }
  };

  const filteredItems = prepItems.filter(item => {
    const matchesSearch = item.prep_item_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const formatTime = (minutes: number): string => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  const formatShelfLife = (hours: number): string => {
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;
    return remainingHours > 0 ? `${days}d ${remainingHours}h` : `${days}d`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">Loading prep items...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Prep Items Management</h1>
          <p className="text-muted-foreground">
            Manage prep items, recipes, and production planning
          </p>
        </div>
        <Button onClick={() => setShowAddDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Prep Item
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <Label htmlFor="search">Search Prep Items</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  id="search"
                  placeholder="Search by name or description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-48">
              <Label htmlFor="category">Category</Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Advanced Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filteredItems.length} of {prepItems.length} prep items
        </p>
        <div className="flex gap-2">
          <Badge variant="outline">{prepItems.length} total items</Badge>
          <Badge variant="outline">{categories.length} categories</Badge>
        </div>
      </div>

      {/* Prep Items Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredItems.map((item) => (
          <Card key={item.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{item.prep_item_name}</CardTitle>
                  <CardDescription>{item.description}</CardDescription>
                </div>
                <Badge variant="outline">{item.prep_item_code}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Category and Type */}
              <div className="flex gap-2">
                <Badge>{item.category}</Badge>
                <Badge variant="secondary">{item.prep_type}</Badge>
              </div>

              {/* Key Metrics */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Package className="h-3 w-3" />
                    Yield
                  </div>
                  <p className="font-medium">
                    {item.yield_quantity} {item.yield_unit}
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Calculator className="h-3 w-3" />
                    Portions
                  </div>
                  <p className="font-medium">{item.portions_per_batch}</p>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    Total Time
                  </div>
                  <p className="font-medium">{formatTime(item.total_time_minutes)}</p>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Thermometer className="h-3 w-3" />
                    Shelf Life
                  </div>
                  <p className="font-medium">{formatShelfLife(item.shelf_life_hours)}</p>
                </div>
              </div>

              {/* Cost Information */}
              <div className="bg-muted/50 p-3 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Cost Breakdown</span>
                  <span className="text-lg font-bold">£{item.total_cost.toFixed(2)}</span>
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span>Ingredients:</span>
                    <span>£{item.ingredient_cost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Labor:</span>
                    <span>£{item.labor_cost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Overhead:</span>
                    <span>£{item.overhead_cost.toFixed(2)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-medium">
                    <span>Per Portion:</span>
                    <span>£{item.cost_per_portion.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Allergens */}
              {item.allergens.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2">Allergens:</p>
                  <div className="flex flex-wrap gap-1">
                    {item.allergens.map((allergen) => (
                      <Badge key={allergen} variant="destructive" className="text-xs">
                        {allergen}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Storage Info */}
              <div className="text-xs text-muted-foreground">
                <p><strong>Storage:</strong> {item.storage_type}</p>
                <p><strong>Instructions:</strong> {item.storage_instructions}</p>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleViewRecipe(item)}
                  className="flex-1"
                >
                  <Eye className="h-3 w-3 mr-1" />
                  View Recipe
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="flex-1"
                >
                  <ChefHat className="h-3 w-3 mr-1" />
                  Start Prep
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* No Results */}
      {filteredItems.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No prep items found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your search terms or filters
            </p>
            <Button onClick={() => { setSearchTerm(''); setSelectedCategory('all'); }}>
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Add Prep Item Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Prep Item</DialogTitle>
            <DialogDescription>
              Create a new prep item with ingredients and recipes
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Item Name *</Label>
                    <Input
                      id="name"
                      value={newPrepItem.prep_item_name}
                      onChange={(e) => setNewPrepItem({ ...newPrepItem, prep_item_name: e.target.value })}
                      placeholder="e.g., Marinated Chicken Breast"
                    />
                  </div>
                  <div>
                    <Label htmlFor="code">Item Code *</Label>
                    <Input
                      id="code"
                      value={newPrepItem.prep_item_code}
                      onChange={(e) => setNewPrepItem({ ...newPrepItem, prep_item_code: e.target.value })}
                      placeholder="e.g., PREP-001"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    value={newPrepItem.description}
                    onChange={(e) => setNewPrepItem({ ...newPrepItem, description: e.target.value })}
                    placeholder="Brief description of the prep item"
                  />
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="category">Category *</Label>
                    <Select 
                      value={newPrepItem.category} 
                      onValueChange={(value) => setNewPrepItem({ ...newPrepItem, category: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="protein">Protein</SelectItem>
                        <SelectItem value="sauce">Sauce</SelectItem>
                        <SelectItem value="base">Base</SelectItem>
                        <SelectItem value="garnish">Garnish</SelectItem>
                        <SelectItem value="marinade">Marinade</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="prepType">Prep Type</Label>
                    <Select 
                      value={newPrepItem.prep_type} 
                      onValueChange={(value) => setNewPrepItem({ ...newPrepItem, prep_type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fresh">Fresh</SelectItem>
                        <SelectItem value="cooked">Cooked</SelectItem>
                        <SelectItem value="marinated">Marinated</SelectItem>
                        <SelectItem value="mixed">Mixed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="storageType">Storage Type</Label>
                    <Select 
                      value={newPrepItem.storage_type} 
                      onValueChange={(value) => setNewPrepItem({ ...newPrepItem, storage_type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="refrigerated">Refrigerated</SelectItem>
                        <SelectItem value="frozen">Frozen</SelectItem>
                        <SelectItem value="ambient">Ambient</SelectItem>
                        <SelectItem value="dry">Dry Storage</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Yield & Portions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Yield & Portions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="yieldQuantity">Yield Quantity</Label>
                    <Input
                      id="yieldQuantity"
                      type="number"
                      min="0.1"
                      step="0.1"
                      value={newPrepItem.yield_quantity}
                      onChange={(e) => setNewPrepItem({ ...newPrepItem, yield_quantity: parseFloat(e.target.value) || 1 })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="yieldUnit">Yield Unit</Label>
                    <Select 
                      value={newPrepItem.yield_unit} 
                      onValueChange={(value) => setNewPrepItem({ ...newPrepItem, yield_unit: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="kg">kg</SelectItem>
                        <SelectItem value="liters">liters</SelectItem>
                        <SelectItem value="pieces">pieces</SelectItem>
                        <SelectItem value="portions">portions</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="portionsPerBatch">Portions per Batch</Label>
                    <Input
                      id="portionsPerBatch"
                      type="number"
                      min="1"
                      value={newPrepItem.portions_per_batch}
                      onChange={(e) => setNewPrepItem({ ...newPrepItem, portions_per_batch: parseInt(e.target.value) || 1 })}
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="portionSize">Portion Size</Label>
                    <Input
                      id="portionSize"
                      type="number"
                      min="1"
                      value={newPrepItem.portion_size}
                      onChange={(e) => setNewPrepItem({ ...newPrepItem, portion_size: parseFloat(e.target.value) || 100 })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="portionUnit">Portion Unit</Label>
                    <Select 
                      value={newPrepItem.portion_unit} 
                      onValueChange={(value) => setNewPrepItem({ ...newPrepItem, portion_unit: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="g">g</SelectItem>
                        <SelectItem value="ml">ml</SelectItem>
                        <SelectItem value="pieces">pieces</SelectItem>
                        <SelectItem value="slices">slices</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Timing */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Timing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="prepTime">Prep Time (minutes)</Label>
                    <Input
                      id="prepTime"
                      type="number"
                      min="0"
                      value={newPrepItem.prep_time_minutes}
                      onChange={(e) => setNewPrepItem({ ...newPrepItem, prep_time_minutes: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="cookTime">Cook Time (minutes)</Label>
                    <Input
                      id="cookTime"
                      type="number"
                      min="0"
                      value={newPrepItem.cook_time_minutes}
                      onChange={(e) => setNewPrepItem({ ...newPrepItem, cook_time_minutes: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="shelfLife">Shelf Life (hours)</Label>
                    <Input
                      id="shelfLife"
                      type="number"
                      min="1"
                      value={newPrepItem.shelf_life_hours}
                      onChange={(e) => setNewPrepItem({ ...newPrepItem, shelf_life_hours: parseInt(e.target.value) || 48 })}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Instructions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Instructions & Notes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="prepInstructions">Preparation Instructions</Label>
                  <Textarea
                    id="prepInstructions"
                    value={newPrepItem.preparation_instructions}
                    onChange={(e) => setNewPrepItem({ ...newPrepItem, preparation_instructions: e.target.value })}
                    placeholder="Step-by-step preparation instructions..."
                    rows={4}
                  />
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="storageInstructions">Storage Instructions</Label>
                    <Input
                      id="storageInstructions"
                      value={newPrepItem.storage_instructions}
                      onChange={(e) => setNewPrepItem({ ...newPrepItem, storage_instructions: e.target.value })}
                      placeholder="How to store this item"
                    />
                  </div>
                  <div>
                    <Label htmlFor="qualityStandards">Quality Standards</Label>
                    <Input
                      id="qualityStandards"
                      value={newPrepItem.quality_standards}
                      onChange={(e) => setNewPrepItem({ ...newPrepItem, quality_standards: e.target.value })}
                      placeholder="Quality criteria and standards"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Allergens */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Allergens</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {['gluten', 'dairy', 'eggs', 'nuts', 'soy', 'fish', 'shellfish', 'sesame'].map(allergen => (
                    <div key={allergen} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={allergen}
                        checked={newPrepItem.allergens.includes(allergen)}
                        onChange={() => {
                          const allergens = newPrepItem.allergens.includes(allergen)
                            ? newPrepItem.allergens.filter(a => a !== allergen)
                            : [...newPrepItem.allergens, allergen];
                          setNewPrepItem({ ...newPrepItem, allergens });
                        }}
                      />
                      <Label htmlFor={allergen} className="text-sm capitalize">
                        {allergen}
                      </Label>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Additional Options */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Additional Options</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="freshnessCheck"
                    checked={newPrepItem.requires_freshness_check}
                    onChange={(e) => setNewPrepItem({ ...newPrepItem, requires_freshness_check: e.target.checked })}
                  />
                  <Label htmlFor="freshnessCheck">Requires freshness check before use</Label>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex gap-2 justify-end pt-4 border-t">
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              Cancel
            </Button>
            <Button onClick={() => {
              // Here you would save the prep item
              console.log('Saving prep item:', newPrepItem);
              setShowAddDialog(false);
              // Reset form
              setNewPrepItem({
                prep_item_name: '',
                prep_item_code: '',
                description: '',
                category: '',
                subcategory: '',
                prep_type: 'fresh',
                storage_type: 'refrigerated',
                yield_quantity: 1,
                yield_unit: 'kg',
                portion_size: 100,
                portion_unit: 'g',
                portions_per_batch: 10,
                prep_time_minutes: 30,
                cook_time_minutes: 0,
                cooling_time_minutes: 0,
                shelf_life_hours: 48,
                storage_instructions: '',
                quality_standards: '',
                preparation_instructions: '',
                plating_notes: '',
                allergens: [],
                requires_freshness_check: false
              });
            }}>
              Create Prep Item
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Recipe Detail Dialog */}
      <Dialog open={showRecipeDialog} onOpenChange={setShowRecipeDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedItem?.item.prep_item_name} Recipe
            </DialogTitle>
            <DialogDescription>
              Detailed recipe and ingredient breakdown
            </DialogDescription>
          </DialogHeader>

          {selectedItem && (
            <div className="space-y-6">
              {/* Item Overview */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Item Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span>Category:</span>
                      <Badge>{selectedItem.item.category}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Prep Type:</span>
                      <span>{selectedItem.item.prep_type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Yield:</span>
                      <span>{selectedItem.item.yield_quantity} {selectedItem.item.yield_unit}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Portions per Batch:</span>
                      <span>{selectedItem.item.portions_per_batch}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Timing & Storage</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span>Prep Time:</span>
                      <span>{formatTime(selectedItem.item.prep_time_minutes)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Cook Time:</span>
                      <span>{formatTime(selectedItem.item.cook_time_minutes)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Time:</span>
                      <span>{formatTime(selectedItem.item.total_time_minutes)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Shelf Life:</span>
                      <span>{formatShelfLife(selectedItem.item.shelf_life_hours)}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Ingredients */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Recipe Ingredients</CardTitle>
                  <CardDescription>
                    Total Recipe Cost: £{selectedItem.recipe.total_ingredient_cost.toFixed(2)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {selectedItem.recipe.ingredients.map((ingredient) => (
                      <div 
                        key={ingredient.id} 
                        className={`p-3 border rounded-lg ${ingredient.is_primary_ingredient ? 'bg-blue-50 border-blue-200' : 'bg-gray-50'}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium">{ingredient.material_name}</h4>
                              {ingredient.is_primary_ingredient && (
                                <Badge variant="default" className="text-xs">Primary</Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Code: {ingredient.material_code}
                            </p>
                            {ingredient.preparation_notes && (
                              <p className="text-sm text-blue-600 mt-1">
                                {ingredient.preparation_notes}
                              </p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="font-medium">
                              {ingredient.quantity_required} {ingredient.unit}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              £{ingredient.cost_contribution.toFixed(2)}
                            </p>
                            {ingredient.waste_percentage > 0 && (
                              <p className="text-xs text-orange-600">
                                {ingredient.waste_percentage}% waste
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Preparation Instructions */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Preparation Instructions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="whitespace-pre-line text-sm">
                    {selectedItem.item.preparation_instructions}
                  </div>
                  {selectedItem.item.quality_standards && (
                    <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <h4 className="font-medium text-green-800 mb-2">Quality Standards</h4>
                      <p className="text-sm text-green-700">
                        {selectedItem.item.quality_standards}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
