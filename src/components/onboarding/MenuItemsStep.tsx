import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useOnboarding } from '@/components/contexts/OnboardingContext';
import { Plus, Trash2, UtensilsCrossed, Target, DollarSign, Edit } from 'lucide-react';

const MenuItemsStep: React.FC = () => {
  const { data, addMenuItem, updateMenuItem, removeMenuItem } = useOnboarding();
  const { menuItems, menuCategories } = data;

  const [newItem, setNewItem] = useState({
    name: '',
    description: '',
    price: '',
    categoryId: '',
    isAvailable: true,
  });

  const [editingItem, setEditingItem] = useState<string | null>(null);

  const handleAddItem = () => {
    if (newItem.name.trim() && newItem.price && newItem.categoryId) {
      addMenuItem({
        name: newItem.name.trim(),
        description: newItem.description.trim(),
        price: parseFloat(newItem.price),
        categoryId: newItem.categoryId,
        isAvailable: newItem.isAvailable,
      });
      setNewItem({
        name: '',
        description: '',
        price: '',
        categoryId: '',
        isAvailable: true,
      });
    }
  };

  const handleUpdateItem = (id: string, field: string, value: any) => {
    updateMenuItem(id, { [field]: value });
  };

  const toggleEdit = (itemId: string) => {
    setEditingItem(editingItem === itemId ? null : itemId);
  };

  const progress = Math.min((menuItems.length / 5) * 100, 100);

  const getItemsByCategory = () => {
    const grouped: { [key: string]: typeof menuItems } = {};
    menuCategories.forEach(category => {
      grouped[category.id] = menuItems.filter(item => item.categoryId === category.id);
    });
    return grouped;
  };

  const itemsByCategory = getItemsByCategory();

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <UtensilsCrossed className="w-8 h-8 text-orange-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Add Your Menu Items
        </h2>
        <p className="text-gray-600">
          Create your menu items and assign them to categories
        </p>
        
        <div className="mt-4 flex items-center justify-center space-x-4">
          <div className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-medium">
              Goal: At least 5 menu items
            </span>
          </div>
          <div className="text-sm text-gray-600">
            Progress: {menuItems.length}/5 ({Math.round(progress)}%)
          </div>
        </div>
      </div>

      {menuCategories.length === 0 ? (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="p-6 text-center">
            <p className="text-yellow-800">
              You need to create menu categories first before adding menu items.
              Please go back to the previous step.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Add New Menu Item */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center space-x-2">
                <Plus className="w-5 h-5" />
                <span>Add New Menu Item</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="item-name">Item Name *</Label>
                  <Input
                    id="item-name"
                    placeholder="e.g., Margherita Pizza"
                    value={newItem.name}
                    onChange={(e) => setNewItem(prev => ({ ...prev, name: e.target.value }))}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="item-category">Category *</Label>
                  <Select
                    value={newItem.categoryId}
                    onValueChange={(value) => setNewItem(prev => ({ ...prev, categoryId: value }))}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {menuCategories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="item-description">Description</Label>
                <Textarea
                  id="item-description"
                  placeholder="Describe the dish, ingredients, or special preparation"
                  value={newItem.description}
                  onChange={(e) => setNewItem(prev => ({ ...prev, description: e.target.value }))}
                  className="mt-1"
                  rows={3}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="item-price">Price *</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="item-price"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={newItem.price}
                      onChange={(e) => setNewItem(prev => ({ ...prev, price: e.target.value }))}
                      className="mt-1 pl-10"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2 pt-6">
                  <Switch
                    id="item-available"
                    checked={newItem.isAvailable}
                    onCheckedChange={(checked) => setNewItem(prev => ({ ...prev, isAvailable: checked }))}
                  />
                  <Label htmlFor="item-available">Available for ordering</Label>
                </div>
              </div>

              <Button
                onClick={handleAddItem}
                disabled={!newItem.name.trim() || !newItem.price || !newItem.categoryId}
                className="w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Menu Item
              </Button>
            </CardContent>
          </Card>

          {/* Current Menu Items by Category */}
          {menuItems.length > 0 && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold">Your Menu ({menuItems.length} items)</h3>
              
              {menuCategories.map((category) => {
                const categoryItems = itemsByCategory[category.id] || [];
                
                if (categoryItems.length === 0) return null;

                return (
                  <Card key={category.id}>
                    <CardHeader>
                      <CardTitle className="text-lg">{category.name}</CardTitle>
                      <p className="text-sm text-gray-600">{categoryItems.length} items</p>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {categoryItems.map((item) => (
                          <div
                            key={item.id}
                            className="border rounded-lg p-4 bg-gray-50"
                          >
                            {editingItem === item.id ? (
                              // Edit Mode
                              <div className="space-y-4">
                                <div className="grid md:grid-cols-2 gap-4">
                                  <div>
                                    <Label>Item Name</Label>
                                    <Input
                                      value={item.name}
                                      onChange={(e) => handleUpdateItem(item.id, 'name', e.target.value)}
                                      className="mt-1"
                                    />
                                  </div>
                                  <div>
                                    <Label>Price</Label>
                                    <Input
                                      type="number"
                                      step="0.01"
                                      min="0"
                                      value={item.price}
                                      onChange={(e) => handleUpdateItem(item.id, 'price', parseFloat(e.target.value))}
                                      className="mt-1"
                                    />
                                  </div>
                                </div>
                                <div>
                                  <Label>Description</Label>
                                  <Textarea
                                    value={item.description}
                                    onChange={(e) => handleUpdateItem(item.id, 'description', e.target.value)}
                                    className="mt-1"
                                    rows={3}
                                  />
                                </div>
                                <div className="flex justify-between items-center">
                                  <div className="flex items-center space-x-2">
                                    <Switch
                                      checked={item.isAvailable}
                                      onCheckedChange={(checked) => handleUpdateItem(item.id, 'isAvailable', checked)}
                                    />
                                    <Label>Available</Label>
                                  </div>
                                  <div className="space-x-2">
                                    <Button variant="outline" size="sm" onClick={() => toggleEdit(item.id)}>
                                      Cancel
                                    </Button>
                                    <Button size="sm" onClick={() => toggleEdit(item.id)}>
                                      Save
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              // Display Mode
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <div className="flex items-center space-x-2 mb-2">
                                    <h4 className="font-semibold">{item.name}</h4>
                                    <span className="text-lg font-bold text-green-600">
                                      ${item.price.toFixed(2)}
                                    </span>
                                    {!item.isAvailable && (
                                      <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                                        Unavailable
                                      </span>
                                    )}
                                  </div>
                                  {item.description && (
                                    <p className="text-sm text-gray-600">{item.description}</p>
                                  )}
                                </div>
                                <div className="flex space-x-2 ml-4">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => toggleEdit(item.id)}
                                  >
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => removeMenuItem(item.id)}
                                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Tips Section */}
      <Card className="bg-orange-50 border-orange-200">
        <CardContent className="p-4">
          <h3 className="font-semibold text-orange-900 mb-2 flex items-center">
            <span className="mr-2">💡</span>
            Menu Item Tips
          </h3>
          <ul className="text-sm text-orange-800 space-y-1">
            <li>• Use descriptive names that make customers want to order</li>
            <li>• Include key ingredients or cooking methods in descriptions</li>
            <li>• Price competitively based on your costs and local market</li>
            <li>• You can easily add more items or modify these later</li>
            <li>• Consider dietary restrictions in your descriptions (vegan, gluten-free, etc.)</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default MenuItemsStep;
