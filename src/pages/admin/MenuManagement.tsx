import { useState, useEffect } from "react";
import Layout from "@/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/components/ui/sonner";
import { getAllAddOns, AddOn, addAddOn, updateAddOn, deleteAddOn } from "@/api/addOnsService";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  Filter,
  SlidersHorizontal
} from "lucide-react";
import InventoryIngredientSelector from "@/components/menu/InventoryIngredientSelector";
import PrepItemSelector from "@/components/menu/PrepItemSelector";
import { AllergenSelector, AllergenBadgeList } from "@/components/allergens";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Define types
interface InventoryIngredient {
  inventoryItemId: string;
  name: string;
  quantity: number;
  unit: string;
}

interface PrepIngredient {
  prepItemId: string;
  name: string;
  quantity: number;
  unit: string;
}

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image?: string;
  isAvailable: boolean;
  allergens?: string[];
  ingredients?: string[];
  inventoryIngredients?: InventoryIngredient[];
  prepIngredients?: PrepIngredient[];
  nutritionalInfo?: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
}

interface Category {
  id: string;
  name: string;
}

interface InventoryItem {
  id: string;
  name: string;
  category: string;
  stock: number;
  unit: string;
  reorderLevel: number;
  cost: number;
  expiryDate?: string;
  isLow: boolean;
  isExpiring: boolean;
}

const MenuManagement = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [isEditItemOpen, setIsEditItemOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<MenuItem | null>(null);
  
  // Add Ons state
  const [showAddOns, setShowAddOns] = useState(false);
  const [isAddOnOpen, setIsAddOnOpen] = useState(false);
  const [isEditAddOnOpen, setIsEditAddOnOpen] = useState(false);
  const [isDeleteAddOnConfirmOpen, setIsDeleteAddOnConfirmOpen] = useState(false);
  const [currentAddOn, setCurrentAddOn] = useState<AddOn | null>(null);
  const [newAddOn, setNewAddOn] = useState<Omit<AddOn, "id">>({
    name: "",
    price: 0,
    isAvailable: true
  });
  
  const [newItem, setNewItem] = useState<Omit<MenuItem, "id">>({
    name: "",
    description: "",
    price: 0,
    category: "",
    isAvailable: true,
    allergens: [],
    ingredients: [],
    inventoryIngredients: [],
    prepIngredients: []
  });

  // Mock inventory data
  const inventoryItems: InventoryItem[] = [
    {
      id: "1",
      name: "Tomatoes",
      category: "Vegetables",
      stock: 15,
      unit: "kg",
      reorderLevel: 10,
      cost: 3.99,
      isLow: false,
      isExpiring: false
    },
    {
      id: "2",
      name: "Chicken Breast",
      category: "Meat",
      stock: 20,
      unit: "kg",
      reorderLevel: 8,
      cost: 12.50,
      isLow: false,
      isExpiring: false
    },
    {
      id: "3",
      name: "Olive Oil",
      category: "Grocery",
      stock: 10,
      unit: "liters",
      reorderLevel: 4,
      cost: 18.75,
      isLow: false,
      isExpiring: false
    },
    {
      id: "4",
      name: "Flour",
      category: "Grocery",
      stock: 25,
      unit: "kg",
      reorderLevel: 10,
      cost: 2.50,
      isLow: false,
      isExpiring: false
    },
    {
      id: "5",
      name: "Mozzarella Cheese",
      category: "Dairy",
      stock: 12,
      unit: "kg",
      reorderLevel: 5,
      cost: 8.99,
      isLow: false,
      isExpiring: false
    },
    {
      id: "6",
      name: "Pepperoni",
      category: "Meat",
      stock: 8,
      unit: "kg",
      reorderLevel: 3,
      cost: 15.99,
      isLow: false,
      isExpiring: false
    },
    {
      id: "7",
      name: "Basil",
      category: "Herbs",
      stock: 2,
      unit: "kg",
      reorderLevel: 1,
      cost: 5.99,
      isLow: false,
      isExpiring: false
    }
  ];

  // Mock prep items data
  const prepItems = [
    {
      id: "prep1",
      prep_item_name: "Marinated Chicken Breast",
      category: "protein",
      yield_quantity: 2,
      yield_unit: "kg",
      portion_size: 150,
      portion_unit: "g"
    },
    {
      id: "prep2",
      prep_item_name: "House Tomato Sauce",
      category: "sauce",
      yield_quantity: 1,
      yield_unit: "liters",
      portion_size: 50,
      portion_unit: "ml"
    },
    {
      id: "prep3",
      prep_item_name: "Pizza Dough",
      category: "base",
      yield_quantity: 3,
      yield_unit: "kg",
      portion_size: 250,
      portion_unit: "g"
    },
    {
      id: "prep4",
      prep_item_name: "Herb Oil",
      category: "garnish",
      yield_quantity: 0.5,
      yield_unit: "liters",
      portion_size: 15,
      portion_unit: "ml"
    },
    {
      id: "prep5",
      prep_item_name: "Caramelized Onions",
      category: "garnish",
      yield_quantity: 1.5,
      yield_unit: "kg",
      portion_size: 30,
      portion_unit: "g"
    }
  ];

  // Mock menu data
  const [menuItems, setMenuItems] = useState<MenuItem[]>([
    {
      id: "1",
      name: "Classic Margherita Pizza",
      description: "Fresh mozzarella, tomato sauce, basil",
      price: 14.99,
      category: "pizza",
      isAvailable: true,
      allergens: ["gluten", "dairy"],
      ingredients: ["flour", "tomatoes", "mozzarella", "basil", "olive oil"],
      inventoryIngredients: [
        { inventoryItemId: "4", name: "Flour", quantity: 250, unit: "g" },
        { inventoryItemId: "1", name: "Tomatoes", quantity: 150, unit: "g" },
        { inventoryItemId: "5", name: "Mozzarella Cheese", quantity: 120, unit: "g" },
        { inventoryItemId: "7", name: "Basil", quantity: 10, unit: "g" },
        { inventoryItemId: "3", name: "Olive Oil", quantity: 15, unit: "ml" }
      ]
    },
    {
      id: "2",
      name: "Pepperoni Pizza",
      description: "Tomato sauce, mozzarella, pepperoni",
      price: 16.99,
      category: "pizza",
      isAvailable: true,
      allergens: ["gluten", "dairy"],
      ingredients: ["flour", "tomatoes", "mozzarella", "pepperoni"],
      inventoryIngredients: [
        { inventoryItemId: "4", name: "Flour", quantity: 250, unit: "g" },
        { inventoryItemId: "1", name: "Tomatoes", quantity: 150, unit: "g" },
        { inventoryItemId: "5", name: "Mozzarella Cheese", quantity: 100, unit: "g" },
        { inventoryItemId: "6", name: "Pepperoni", quantity: 80, unit: "g" }
      ]
    },
    {
      id: "3",
      name: "Vegetable Supreme Pizza",
      description: "Bell peppers, onions, mushrooms, olives",
      price: 15.99,
      category: "pizza",
      isAvailable: true,
      allergens: ["gluten", "dairy"],
      ingredients: ["flour", "tomatoes", "mozzarella", "bell peppers", "onions", "mushrooms", "olives"]
    },
    {
      id: "4",
      name: "Spaghetti Carbonara",
      description: "Pancetta, egg, parmesan, black pepper",
      price: 18.99,
      category: "pasta",
      isAvailable: true,
      allergens: ["gluten", "dairy", "eggs"],
      ingredients: ["pasta", "pancetta", "eggs", "parmesan", "black pepper"]
    },
    {
      id: "5",
      name: "Fettuccine Alfredo",
      description: "Creamy parmesan sauce with garlic",
      price: 17.99,
      category: "pasta",
      isAvailable: true,
      allergens: ["gluten", "dairy"],
      ingredients: ["pasta", "butter", "cream", "parmesan", "garlic"]
    },
    {
      id: "6",
      name: "Caesar Salad",
      description: "Romaine lettuce, croutons, parmesan",
      price: 12.99,
      category: "salad",
      isAvailable: true,
      allergens: ["gluten", "dairy", "eggs"],
      ingredients: ["romaine lettuce", "croutons", "parmesan", "caesar dressing"]
    },
    {
      id: "7",
      name: "Tiramisu",
      description: "Coffee-soaked ladyfingers with mascarpone",
      price: 8.99,
      category: "dessert",
      isAvailable: true,
      allergens: ["gluten", "dairy", "eggs"],
      ingredients: ["ladyfingers", "coffee", "mascarpone", "cocoa powder"]
    },
    {
      id: "8",
      name: "Coca-Cola",
      description: "Classic soda",
      price: 2.99,
      category: "drinks",
      isAvailable: true,
      ingredients: ["carbonated water", "sugar", "caramel color", "phosphoric acid", "natural flavors", "caffeine"]
    }
  ]);

  // Add Ons data - using centralized service (admin sees all add-ons including unavailable)
  const [addOns, setAddOns] = useState<AddOn[]>([]);

  // Initialize add-ons from centralized service
  useEffect(() => {
    setAddOns(getAllAddOns());
  }, []);

  // Categories
  const categories: Category[] = [
    { id: "all", name: "All Items" },
    { id: "pizza", name: "Pizza" },
    { id: "pasta", name: "Pasta" },
    { id: "salad", name: "Salads" },
    { id: "appetizer", name: "Appetizers" },
    { id: "dessert", name: "Desserts" },
    { id: "drinks", name: "Drinks" }
  ];

  // Filter menu items based on search and category
  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === "all" || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  // Add new menu item
  const handleAddItem = () => {
    if (!newItem.name || !newItem.category || newItem.price <= 0) {
      toast.error("Please fill in all required fields");
      return;
    }

    const id = (menuItems.length + 1).toString();
    const itemToAdd = {
      ...newItem,
      id
    };

    setMenuItems([...menuItems, itemToAdd]);
    setIsAddItemOpen(false);
    setNewItem({
      name: "",
      description: "",
      price: 0,
      category: "",
      isAvailable: true,
      allergens: [],
      ingredients: []
    });
    toast.success("Menu item added successfully");
  };

  // Edit menu item
  const handleEditItem = () => {
    if (!currentItem) return;

    if (!currentItem.name || !currentItem.category || currentItem.price <= 0) {
      toast.error("Please fill in all required fields");
      return;
    }

    setMenuItems(menuItems.map(item =>
      item.id === currentItem.id ? currentItem : item
    ));
    setIsEditItemOpen(false);
    setCurrentItem(null);
    toast.success("Menu item updated successfully");
  };

  // Delete menu item
  const handleDeleteItem = () => {
    if (!currentItem) return;

    setMenuItems(menuItems.filter(item => item.id !== currentItem.id));
    setIsDeleteConfirmOpen(false);
    setCurrentItem(null);
    toast.success("Menu item deleted successfully");
  };

  // Toggle item availability
  const toggleItemAvailability = (id: string) => {
    setMenuItems(menuItems.map(item =>
      item.id === id ? { ...item, isAvailable: !item.isAvailable } : item
    ));
    toast.success("Item availability updated");
  };

  // Filter add ons based on search only
  const filteredAddOns = addOns.filter(addon => {
    const matchesSearch = addon.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  // Add On handlers
  const handleAddAddOn = () => {
    if (!newAddOn.name || newAddOn.price <= 0) {
      toast.error("Please fill in all required fields");
      return;
    }

    const id = `addon_${Date.now()}`; // Generate unique ID
    const addOnToAdd = {
      ...newAddOn,
      id
    };

    // Add to centralized service
    addAddOn(addOnToAdd);
    
    // Update local state
    setAddOns(getAllAddOns());
    
    setIsAddOnOpen(false);
    setNewAddOn({
      name: "",
      price: 0,
      isAvailable: true
    });
    toast.success("Add-on added successfully - now available in EPOS!");
  };

  const handleEditAddOn = () => {
    if (!currentAddOn) return;

    if (!currentAddOn.name || currentAddOn.price <= 0) {
      toast.error("Please fill in all required fields");
      return;
    }

    // Update in centralized service
    updateAddOn(currentAddOn.id, currentAddOn);
    
    // Update local state
    setAddOns(getAllAddOns());
    
    setIsEditAddOnOpen(false);
    setCurrentAddOn(null);
    toast.success("Add-on updated successfully - changes reflected in EPOS!");
  };

  const handleDeleteAddOn = () => {
    if (!currentAddOn) return;

    // Delete from centralized service
    deleteAddOn(currentAddOn.id);
    
    // Update local state
    setAddOns(getAllAddOns());
    
    setIsDeleteAddOnConfirmOpen(false);
    setCurrentAddOn(null);
    toast.success("Add-on deleted successfully - removed from EPOS!");
  };

  const toggleAddOnAvailability = (id: string) => {
    setAddOns(addOns.map(addon =>
      addon.id === id ? { ...addon, isAvailable: !addon.isAvailable } : addon
    ));
    toast.success("Add-on availability updated");
  };

  return (
    <Layout title="Menu Management" requiredRoles={["admin", "manager"]}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder={showAddOns ? "Search add-ons..." : "Search menu items..."}
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button 
              variant={showAddOns ? "default" : "outline"}
              onClick={() => setShowAddOns(!showAddOns)}
            >
              {showAddOns ? "Show Menu Items" : "Add Ons"}
            </Button>
          </div>
          <div className="flex gap-2">
            {!showAddOns && (
              <Select value={activeCategory} onValueChange={setActiveCategory}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(category => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <Button onClick={() => showAddOns ? setIsAddOnOpen(true) : setIsAddItemOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> {showAddOns ? "Add Add-On" : "Add Menu Item"}
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{showAddOns ? "Add-Ons" : "Menu Items"}</CardTitle>
            <CardDescription>
              {showAddOns ? "Manage your restaurant's add-ons" : "Manage your restaurant's menu items"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  {!showAddOns && <TableHead>Category</TableHead>}
                  {!showAddOns && <TableHead>Allergens</TableHead>}
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {showAddOns ? (
                  filteredAddOns.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                        No add-ons found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredAddOns.map(addon => (
                      <TableRow key={addon.id}>
                        <TableCell>
                          <div className="font-medium">{addon.name}</div>
                        </TableCell>
                        <TableCell>£{addon.price.toFixed(2)}</TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <div
                              className={`h-2.5 w-2.5 rounded-full mr-2 ${
                                addon.isAvailable ? "bg-green-500" : "bg-red-500"
                              }`}
                            />
                            <span>{addon.isAvailable ? "Available" : "Unavailable"}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => toggleAddOnAvailability(addon.id)}
                              title={addon.isAvailable ? "Mark as unavailable" : "Mark as available"}
                            >
                              <SlidersHorizontal className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setCurrentAddOn(addon);
                                setIsEditAddOnOpen(true);
                              }}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setCurrentAddOn(addon);
                                setIsDeleteAddOnConfirmOpen(true);
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )
                ) : (
                  filteredItems.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No menu items found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredItems.map(item => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div className="font-medium">{item.name}</div>
                          <div className="text-sm text-muted-foreground">{item.description}</div>
                          {item.inventoryIngredients && item.inventoryIngredients.length > 0 && (
                            <div className="mt-1 text-xs text-muted-foreground">
                              <span className="font-medium">Average usage per item:</span>{" "}
                              {item.inventoryIngredients.map((ing, i) => (
                                <span key={ing.inventoryItemId}>
                                  {ing.name} ({ing.quantity}{ing.unit})
                                  {i < item.inventoryIngredients!.length - 1 ? ", " : ""}
                                </span>
                              ))}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="capitalize">{item.category}</TableCell>
                        <TableCell>
                          {item.allergens && item.allergens.length > 0 && (
                            <AllergenBadgeList allergens={item.allergens} />
                          )}
                        </TableCell>
                        <TableCell>£{item.price.toFixed(2)}</TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <div
                              className={`h-2.5 w-2.5 rounded-full mr-2 ${
                                item.isAvailable ? "bg-green-500" : "bg-red-500"
                              }`}
                            />
                            <span>{item.isAvailable ? "Available" : "Unavailable"}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => toggleItemAvailability(item.id)}
                              title={item.isAvailable ? "Mark as unavailable" : "Mark as available"}
                            >
                              <SlidersHorizontal className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setCurrentItem(item);
                                setIsEditItemOpen(true);
                              }}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setCurrentItem(item);
                                setIsDeleteConfirmOpen(true);
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Add Menu Item Dialog */}
      <Dialog open={isAddItemOpen} onOpenChange={setIsAddItemOpen}>
        <DialogContent className="sm:max-w-[650px] max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Add Menu Item</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4 overflow-y-auto flex-1 pr-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={newItem.category}
                  onValueChange={(value) => setNewItem({ ...newItem, category: value })}
                >
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.filter(c => c.id !== "all").map(category => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={newItem.description}
                onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="price">Price *</Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={newItem.price}
                  onChange={(e) => setNewItem({ ...newItem, price: parseFloat(e.target.value) })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="availability">Availability</Label>
                <Select
                  value={newItem.isAvailable ? "available" : "unavailable"}
                  onValueChange={(value) => setNewItem({ ...newItem, isAvailable: value === "available" })}
                >
                  <SelectTrigger id="availability">
                    <SelectValue placeholder="Select availability" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="unavailable">Unavailable</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="border-t pt-4 mt-2 space-y-6">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium">Raw Materials (Inventory)</h3>
                  <p className="text-sm text-muted-foreground">Track average raw ingredient quantities used in this item</p>
                </div>
                <InventoryIngredientSelector
                  inventoryItems={inventoryItems}
                  selectedIngredients={newItem.inventoryIngredients || []}
                  onChange={(ingredients) => setNewItem({ ...newItem, inventoryIngredients: ingredients })}
                />
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium">Prep Items</h3>
                  <p className="text-sm text-muted-foreground">Select pre-prepared items needed for this menu item</p>
                </div>
                <PrepItemSelector
                  prepItems={prepItems}
                  selectedPrepItems={newItem.prepIngredients || []}
                  onChange={(prepItems) => setNewItem({ ...newItem, prepIngredients: prepItems })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddItemOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddItem}>
              Add Item
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Menu Item Dialog */}
      <Dialog open={isEditItemOpen} onOpenChange={setIsEditItemOpen}>
        <DialogContent className="sm:max-w-[650px] max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Edit Menu Item</DialogTitle>
          </DialogHeader>
          {currentItem && (
            <div className="grid gap-4 py-4 overflow-y-auto flex-1 pr-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-name">Name *</Label>
                  <Input
                    id="edit-name"
                    value={currentItem.name}
                    onChange={(e) => setCurrentItem({ ...currentItem, name: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-category">Category *</Label>
                  <Select
                    value={currentItem.category}
                    onValueChange={(value) => setCurrentItem({ ...currentItem, category: value })}
                  >
                    <SelectTrigger id="edit-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.filter(c => c.id !== "all").map(category => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-description">Description</Label>
                <Input
                  id="edit-description"
                  value={currentItem.description}
                  onChange={(e) => setCurrentItem({ ...currentItem, description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-price">Price *</Label>
                  <Input
                    id="edit-price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={currentItem.price}
                    onChange={(e) => setCurrentItem({ ...currentItem, price: parseFloat(e.target.value) })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-availability">Availability</Label>
                  <Select
                    value={currentItem.isAvailable ? "available" : "unavailable"}
                    onValueChange={(value) => setCurrentItem({ ...currentItem, isAvailable: value === "available" })}
                  >
                    <SelectTrigger id="edit-availability">
                      <SelectValue placeholder="Select availability" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="available">Available</SelectItem>
                      <SelectItem value="unavailable">Unavailable</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="border-t pt-4 mt-2 space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium">Raw Materials (Inventory)</h3>
                    <p className="text-sm text-muted-foreground">Track average raw ingredient quantities used in this item</p>
                  </div>
                  <InventoryIngredientSelector
                    inventoryItems={inventoryItems}
                    selectedIngredients={currentItem.inventoryIngredients || []}
                    onChange={(ingredients) => setCurrentItem({ ...currentItem, inventoryIngredients: ingredients })}
                  />
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium">Prep Items</h3>
                    <p className="text-sm text-muted-foreground">Select pre-prepared items needed for this menu item</p>
                  </div>
                  <PrepItemSelector
                    prepItems={prepItems}
                    selectedPrepItems={currentItem.prepIngredients || []}
                    onChange={(prepItems) => setCurrentItem({ ...currentItem, prepIngredients: prepItems })}
                  />
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditItemOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditItem}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p>Are you sure you want to delete "{currentItem?.name}"? This action cannot be undone.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteItem}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Add-On Dialog */}
      <Dialog open={isAddOnOpen} onOpenChange={setIsAddOnOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Add Add-On</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4 overflow-y-auto flex-1 pr-2">
            <div className="grid gap-2">
              <Label htmlFor="addon-name">Name *</Label>
              <Input
                id="addon-name"
                value={newAddOn.name}
                onChange={(e) => setNewAddOn({ ...newAddOn, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="addon-price">Price *</Label>
                <Input
                  id="addon-price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={newAddOn.price}
                  onChange={(e) => setNewAddOn({ ...newAddOn, price: parseFloat(e.target.value) })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="addon-availability">Availability</Label>
                <Select
                  value={newAddOn.isAvailable ? "available" : "unavailable"}
                  onValueChange={(value) => setNewAddOn({ ...newAddOn, isAvailable: value === "available" })}
                >
                  <SelectTrigger id="addon-availability">
                    <SelectValue placeholder="Select availability" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="unavailable">Unavailable</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddOnOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddAddOn}>
              Add Add-On
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Add-On Dialog */}
      <Dialog open={isEditAddOnOpen} onOpenChange={setIsEditAddOnOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Edit Add-On</DialogTitle>
          </DialogHeader>
          {currentAddOn && (
            <div className="grid gap-4 py-4 overflow-y-auto flex-1 pr-2">
              <div className="grid gap-2">
                <Label htmlFor="edit-addon-name">Name *</Label>
                <Input
                  id="edit-addon-name"
                  value={currentAddOn.name}
                  onChange={(e) => setCurrentAddOn({ ...currentAddOn, name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-addon-price">Price *</Label>
                  <Input
                    id="edit-addon-price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={currentAddOn.price}
                    onChange={(e) => setCurrentAddOn({ ...currentAddOn, price: parseFloat(e.target.value) })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-addon-availability">Availability</Label>
                  <Select
                    value={currentAddOn.isAvailable ? "available" : "unavailable"}
                    onValueChange={(value) => setCurrentAddOn({ ...currentAddOn, isAvailable: value === "available" })}
                  >
                    <SelectTrigger id="edit-addon-availability">
                      <SelectValue placeholder="Select availability" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="available">Available</SelectItem>
                      <SelectItem value="unavailable">Unavailable</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditAddOnOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditAddOn}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Add-On Confirmation Dialog */}
      <Dialog open={isDeleteAddOnConfirmOpen} onOpenChange={setIsDeleteAddOnConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Add-On</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete "{currentAddOn?.name}"? This action cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteAddOnConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteAddOn}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default MenuManagement;
