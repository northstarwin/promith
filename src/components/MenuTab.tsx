import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Badge } from './ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Filter, Plus, ChefHat, Package } from 'lucide-react';
import { MenuItem } from '../data/types';

const MenuTab = () => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([
    {
      id: '1',
      name: 'Margherita Pizza',
      description: 'Fresh tomato sauce, mozzarella, basil',
      price: 12.99,
      category: 'Pizza',
      available: true,
      allergens: ['gluten', 'dairy']
    },
    {
      id: '2',
      name: 'Caesar Salad',
      description: 'Romaine lettuce, parmesan, croutons, caesar dressing',
      price: 8.99,
      category: 'Salads',
      available: true,
      allergens: ['dairy', 'eggs']
    },
    {
      id: '3',
      name: 'Pizza Base',
      description: 'Fresh pizza dough base for preparation',
      price: 0,
      category: 'Prep',
      available: true,
      isPrep: true
    },
    {
      id: '4',
      name: 'Boiled Rice',
      description: 'Pre-cooked rice for various dishes',
      price: 0,
      category: 'Prep',
      available: true,
      isPrep: true
    },
    {
      id: '5',
      name: 'Pasta Sauce',
      description: 'Homemade tomato sauce for pasta dishes',
      price: 0,
      category: 'Prep',
      available: true,
      isPrep: true
    },
    {
      id: '6',
      name: 'Chicken Pasta',
      description: 'Grilled chicken with pasta in creamy sauce',
      price: 15.99,
      category: 'Pasta',
      available: true,
      allergens: ['gluten', 'dairy']
    }
  ]);

  const [filters, setFilters] = useState({
    category: '',
    available: '',
    isPrep: ''
  });

  const [newItem, setNewItem] = useState<Partial<MenuItem>>({
    name: '',
    description: '',
    price: 0,
    category: '',
    available: true,
    allergens: [],
    isPrep: false
  });

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const categories = ['Pizza', 'Pasta', 'Salads', 'Appetizers', 'Desserts', 'Beverages', 'Prep'];
  const allergenOptions = ['gluten', 'dairy', 'nuts', 'eggs', 'shellfish', 'soy', 'fish'];

  const filteredItems = menuItems.filter(item => {
    return (
      (!filters.category || item.category === filters.category) &&
      (!filters.available || (filters.available === 'true' ? item.available : !item.available)) &&
      (!filters.isPrep || (filters.isPrep === 'true' ? item.isPrep : !item.isPrep))
    );
  });

  const handleCreateItem = () => {
    if (newItem.name && newItem.category) {
      const item: MenuItem = {
        id: Date.now().toString(),
        name: newItem.name,
        description: newItem.description || '',
        price: newItem.price || 0,
        category: newItem.category,
        available: newItem.available || true,
        allergens: newItem.allergens || [],
        isPrep: newItem.isPrep || false
      };
      setMenuItems([...menuItems, item]);
      setNewItem({
        name: '',
        description: '',
        price: 0,
        category: '',
        available: true,
        allergens: [],
        isPrep: false
      });
      setIsCreateDialogOpen(false);
    }
  };

  const toggleAvailability = (itemId: string) => {
    setMenuItems(items => items.map(item => 
      item.id === itemId ? { ...item, available: !item.available } : item
    ));
  };

  const handleAllergenToggle = (allergen: string) => {
    setNewItem(prev => ({
      ...prev,
      allergens: prev.allergens?.includes(allergen)
        ? prev.allergens.filter(a => a !== allergen)
        : [...(prev.allergens || []), allergen]
    }));
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Menu Management</h2>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Menu Item
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Menu Item</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Item Name</Label>
                <Input
                  id="name"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  placeholder="Menu item name"
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newItem.description}
                  onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                  placeholder="Item description"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select value={newItem.category} onValueChange={(value) => setNewItem({ ...newItem, category: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(category => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="price">Price ($)</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={newItem.price}
                    onChange={(e) => setNewItem({ ...newItem, price: parseFloat(e.target.value) })}
                    disabled={newItem.isPrep}
                  />
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isPrep"
                  checked={newItem.isPrep || false}
                  onChange={(e) => setNewItem({ 
                    ...newItem, 
                    isPrep: e.target.checked,
                    price: e.target.checked ? 0 : newItem.price,
                    category: e.target.checked ? 'Prep' : newItem.category
                  })}
                />
                <Label htmlFor="isPrep">This is a prep item</Label>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="available"
                  checked={newItem.available || false}
                  onChange={(e) => setNewItem({ ...newItem, available: e.target.checked })}
                />
                <Label htmlFor="available">Available</Label>
              </div>

              {!newItem.isPrep && (
                <div>
                  <Label>Allergens</Label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {allergenOptions.map(allergen => (
                      <div key={allergen} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id={allergen}
                          checked={newItem.allergens?.includes(allergen) || false}
                          onChange={() => handleAllergenToggle(allergen)}
                        />
                        <Label htmlFor={allergen} className="text-sm capitalize">
                          {allergen}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Button onClick={handleCreateItem} className="w-full">
                Add Menu Item
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Category</Label>
              <Select value={filters.category} onValueChange={(value) => setFilters({ ...filters, category: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All categories</SelectItem>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Type</Label>
              <Select value={filters.isPrep} onValueChange={(value) => setFilters({ ...filters, isPrep: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="All items" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All items</SelectItem>
                  <SelectItem value="true">Prep items only</SelectItem>
                  <SelectItem value="false">Menu items only</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Availability</Label>
              <Select value={filters.available} onValueChange={(value) => setFilters({ ...filters, available: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="All items" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All items</SelectItem>
                  <SelectItem value="true">Available only</SelectItem>
                  <SelectItem value="false">Unavailable only</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Menu Items */}
      <div className="grid gap-4">
        {filteredItems.map((item) => (
          <Card key={item.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {item.isPrep ? (
                      <ChefHat className="w-5 h-5 text-orange-600" />
                    ) : (
                      <Package className="w-5 h-5 text-gray-600" />
                    )}
                    <h3 className="font-semibold">{item.name}</h3>
                    <Badge variant="outline">{item.category}</Badge>
                    {item.isPrep && (
                      <Badge className="bg-orange-100 text-orange-800">Prep Item</Badge>
                    )}
                    <Badge className={item.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                      {item.available ? 'Available' : 'Unavailable'}
                    </Badge>
                  </div>
                  
                  {item.description && (
                    <p className="text-gray-600 mb-2">{item.description}</p>
                  )}
                  
                  <div className="flex items-center gap-4 text-sm">
                    {!item.isPrep && (
                      <span className="font-medium text-green-600">
                        ${item.price.toFixed(2)}
                      </span>
                    )}
                    {item.allergens && item.allergens.length > 0 && (
                      <div className="flex gap-1">
                        <span className="text-gray-500">Allergens:</span>
                        <div className="flex gap-1">
                          {item.allergens.map(allergen => (
                            <Badge key={allergen} variant="secondary" className="text-xs">
                              {allergen}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={item.available ? "outline" : "default"}
                    onClick={() => toggleAvailability(item.id)}
                  >
                    {item.available ? 'Mark Unavailable' : 'Mark Available'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No menu items found matching the current filters.
        </div>
      )}
    </div>
  );
};

export default MenuTab;
