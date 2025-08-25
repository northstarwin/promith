import React, { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  Utensils, 
  Plus, 
  Trash2, 
  Edit,
  Clock,
  Users,
  Calculator
} from 'lucide-react';
import { toast } from '@/components/ui/sonner';

import { PrepItem, PrepItemIngredient } from '@/types/inventory';

interface RecipeManagementModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: PrepItem | null;
}

export default function RecipeManagementModal({
  open,
  onOpenChange,
  item
}: RecipeManagementModalProps) {
  const [editMode, setEditMode] = useState(false);
  const [recipe, setRecipe] = useState<PrepItemIngredient[]>(item?.recipe || []);
  const [newIngredient, setNewIngredient] = useState({
    raw_material_id: '',
    quantity_needed: '',
    unit: ''
  });

  if (!item) return null;

  const handleAddIngredient = () => {
    if (!newIngredient.raw_material_id || !newIngredient.quantity_needed || !newIngredient.unit) {
      toast.error('Please fill in all ingredient fields');
      return;
    }

    const ingredient: PrepItemIngredient = {
      raw_material_id: newIngredient.raw_material_id,
      quantity_needed: parseFloat(newIngredient.quantity_needed),
      unit: newIngredient.unit
    };

    setRecipe(prev => [...prev, ingredient]);
    setNewIngredient({ raw_material_id: '', quantity_needed: '', unit: '' });
    toast.success('Ingredient added to recipe');
  };

  const handleRemoveIngredient = (index: number) => {
    setRecipe(prev => prev.filter((_, i) => i !== index));
    toast.success('Ingredient removed from recipe');
  };

  const handleSaveRecipe = () => {
    // In real app, this would save to backend
    setEditMode(false);
    toast.success('Recipe updated successfully');
  };

  const handleCancelEdit = () => {
    setRecipe(item?.recipe || []);
    setEditMode(false);
    setNewIngredient({ raw_material_id: '', quantity_needed: '', unit: '' });
  };

  const calculateTotalCost = () => {
    // Mock calculation - in real app would lookup actual raw material costs
    return recipe.reduce((total, ingredient) => {
      const mockCostPerUnit = 2.50; // Mock cost
      return total + (ingredient.quantity_needed * mockCostPerUnit);
    }, 0);
  };

  const estimatedPortions = 8; // Mock value

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Utensils className="h-5 w-5" />
            Recipe Management - {item.item_name}
          </DialogTitle>
        </DialogHeader>

        {/* Recipe Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Prep Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{item.prep_time_minutes}m</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Users className="h-4 w-4" />
                Est. Portions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{estimatedPortions}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Calculator className="h-4 w-4" />
                Ingredients
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{recipe.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Est. Cost</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                £{calculateTotalCost().toFixed(2)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recipe Actions */}
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Recipe Ingredients</h3>
          <div className="flex gap-2">
            {editMode ? (
              <>
                <Button onClick={handleSaveRecipe} size="sm">
                  Save Changes
                </Button>
                <Button onClick={handleCancelEdit} variant="outline" size="sm">
                  Cancel
                </Button>
              </>
            ) : (
              <Button onClick={() => setEditMode(true)} size="sm">
                <Edit className="h-4 w-4 mr-2" />
                Edit Recipe
              </Button>
            )}
          </div>
        </div>

        {/* Add New Ingredient (Edit Mode) */}
        {editMode && (
          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="text-base">Add New Ingredient</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="ingredient-name">Raw Material</Label>
                  <Input
                    id="ingredient-name"
                    value={newIngredient.raw_material_id}
                    onChange={(e) => setNewIngredient(prev => ({ 
                      ...prev, 
                      raw_material_id: e.target.value 
                    }))}
                    placeholder="e.g., Tomatoes"
                  />
                </div>
                <div>
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    value={newIngredient.quantity_needed}
                    onChange={(e) => setNewIngredient(prev => ({ 
                      ...prev, 
                      quantity_needed: e.target.value 
                    }))}
                    placeholder="0.00"
                    step="0.01"
                  />
                </div>
                <div>
                  <Label htmlFor="unit">Unit</Label>
                  <Input
                    id="unit"
                    value={newIngredient.unit}
                    onChange={(e) => setNewIngredient(prev => ({ 
                      ...prev, 
                      unit: e.target.value 
                    }))}
                    placeholder="kg, g, ml, etc."
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={handleAddIngredient} className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Add
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Ingredients Table */}
        <Card>
          <CardContent className="p-0">
            {recipe.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Raw Material</TableHead>
                      <TableHead>Quantity Needed</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead>Est. Cost</TableHead>
                      {editMode && <TableHead>Actions</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recipe.map((ingredient, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">
                          {ingredient.raw_material_id}
                        </TableCell>
                        <TableCell>{ingredient.quantity_needed}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{ingredient.unit}</Badge>
                        </TableCell>
                        <TableCell>
                          £{(ingredient.quantity_needed * 2.50).toFixed(2)}
                        </TableCell>
                        {editMode && (
                          <TableCell>
                            <Button
                              onClick={() => handleRemoveIngredient(index)}
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-800"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                <Utensils className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <h3 className="font-medium mb-2">No Ingredients Added</h3>
                <p className="text-sm">
                  {editMode 
                    ? 'Start by adding ingredients to this recipe above.' 
                    : 'This prep item doesn\'t have a recipe defined yet.'}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Instructions Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Preparation Instructions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="font-medium text-blue-800 mb-1">Step 1: Preparation</p>
                <p className="text-blue-700">Gather all ingredients and ensure proper mise en place.</p>
              </div>
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="font-medium text-blue-800 mb-1">Step 2: Cooking</p>
                <p className="text-blue-700">Follow standard preparation procedures for {item.item_name}.</p>
              </div>
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="font-medium text-blue-800 mb-1">Step 3: Storage</p>
                <p className="text-blue-700">Store according to food safety guidelines with proper labeling.</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-4 italic">
              Note: Detailed cooking instructions would be customizable in the full system.
            </p>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
}
