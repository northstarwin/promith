import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useOnboarding } from '@/components/contexts/OnboardingContext';
import { Plus, Trash2, FolderOpen, Target } from 'lucide-react';

const CategoriesStep: React.FC = () => {
  const { data, addMenuCategory, updateMenuCategory, removeMenuCategory } = useOnboarding();
  const { menuCategories } = data;

  const [newCategory, setNewCategory] = useState({
    name: '',
    description: '',
  });

  const handleAddCategory = () => {
    if (newCategory.name.trim()) {
      addMenuCategory({
        name: newCategory.name.trim(),
        description: newCategory.description.trim(),
        order: menuCategories.length,
      });
      setNewCategory({ name: '', description: '' });
    }
  };

  const handleUpdateCategory = (id: string, field: string, value: string) => {
    updateMenuCategory(id, { [field]: value });
  };

  const commonCategories = [
    { name: 'Appetizers', description: 'Starters and small plates' },
    { name: 'Main Courses', description: 'Primary dishes and entrees' },
    { name: 'Desserts', description: 'Sweet treats and after-dinner options' },
    { name: 'Beverages', description: 'Drinks, both alcoholic and non-alcoholic' },
    { name: 'Salads', description: 'Fresh salads and healthy options' },
    { name: 'Soups', description: 'Hot and cold soup options' },
    { name: 'Sides', description: 'Side dishes and accompaniments' },
    { name: 'Specials', description: 'Daily or seasonal special items' },
  ];

  const addCommonCategory = (category: { name: string; description: string }) => {
    const exists = menuCategories.some(cat => 
      cat.name.toLowerCase() === category.name.toLowerCase()
    );
    
    if (!exists) {
      addMenuCategory({
        name: category.name,
        description: category.description,
        order: menuCategories.length,
      });
    }
  };

  const progress = Math.min((menuCategories.length / 3) * 100, 100);

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <FolderOpen className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Create Your Menu Categories
        </h2>
        <p className="text-gray-600">
          Organize your menu items into categories for better navigation
        </p>
        
        <div className="mt-4 flex items-center justify-center space-x-4">
          <div className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-medium">
              Goal: At least 3 categories
            </span>
          </div>
          <div className="text-sm text-gray-600">
            Progress: {menuCategories.length}/3 ({Math.round(progress)}%)
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Add New Category */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <Plus className="w-5 h-5" />
              <span>Add New Category</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="category-name">Category Name *</Label>
              <Input
                id="category-name"
                placeholder="e.g., Appetizers, Main Courses"
                value={newCategory.name}
                onChange={(e) => setNewCategory(prev => ({ ...prev, name: e.target.value }))}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="category-description">Description (Optional)</Label>
              <Textarea
                id="category-description"
                placeholder="Brief description of this category"
                value={newCategory.description}
                onChange={(e) => setNewCategory(prev => ({ ...prev, description: e.target.value }))}
                className="mt-1"
                rows={3}
              />
            </div>

            <Button
              onClick={handleAddCategory}
              disabled={!newCategory.name.trim()}
              className="w-full"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Category
            </Button>
          </CardContent>
        </Card>

        {/* Quick Add Common Categories */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Common Categories</CardTitle>
            <p className="text-sm text-gray-600">
              Click to quickly add these common restaurant categories
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {commonCategories.map((category) => {
                const exists = menuCategories.some(cat => 
                  cat.name.toLowerCase() === category.name.toLowerCase()
                );
                
                return (
                  <Button
                    key={category.name}
                    variant={exists ? "secondary" : "outline"}
                    size="sm"
                    onClick={() => addCommonCategory(category)}
                    disabled={exists}
                    className="text-left justify-start text-xs"
                  >
                    {exists ? '✓ ' : '+ '}
                    {category.name}
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Categories */}
      {menuCategories.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Your Menu Categories ({menuCategories.length})</CardTitle>
            <p className="text-sm text-gray-600">
              You can edit these categories or add more as needed
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {menuCategories.map((category) => (
                <div
                  key={category.id}
                  className="border rounded-lg p-4 bg-gray-50"
                >
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor={`cat-name-${category.id}`}>Name</Label>
                      <Input
                        id={`cat-name-${category.id}`}
                        value={category.name}
                        onChange={(e) => handleUpdateCategory(category.id, 'name', e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label htmlFor={`cat-desc-${category.id}`}>Description</Label>
                      <div className="flex space-x-2 mt-1">
                        <Input
                          id={`cat-desc-${category.id}`}
                          value={category.description}
                          onChange={(e) => handleUpdateCategory(category.id, 'description', e.target.value)}
                          placeholder="Category description..."
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeMenuCategory(category.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tips Section */}
      <Card className="bg-green-50 border-green-200">
        <CardContent className="p-4">
          <h3 className="font-semibold text-green-900 mb-2 flex items-center">
            <span className="mr-2">💡</span>
            Category Tips
          </h3>
          <ul className="text-sm text-green-800 space-y-1">
            <li>• Keep category names short and clear (1-2 words work best)</li>
            <li>• Think about how customers will navigate your menu</li>
            <li>• You can always add, edit, or remove categories later</li>
            <li>• Consider special categories like "Chef's Specials" or "Seasonal Items"</li>
            <li>• Group similar items together for easier ordering</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default CategoriesStep;
