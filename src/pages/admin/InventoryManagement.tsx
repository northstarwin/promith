import React, { useState, useEffect } from "react";
import Layout from "@/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Package,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  ChefHat,
  Utensils,
  Filter,
  Download,
  Upload,
  FileUp,
  BarChart,
  Printer
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { InventoryItem, PrepItemManagement, PrepItemIngredient } from "@/data/types";
import ForecastedInventory from "@/components/inventory/ForecastedInventory";
import { ForecastData } from "@/components/dashboard/ForecastCard";
import { uploadFile, validateFileType } from "@/components/utils/fileUpload";
import { toast } from "@/components/ui/sonner";
import { useIsTablet, useIsTabletPortrait } from "@/components/hooks/use-mobile";

// Waste Item interface
interface WasteItem {
  id: string;
  itemId: string;
  itemName: string;
  category: string;
  quantity: number;
  unit: string;
  reason: string;
  notes?: string;
  costPerUnit: number;
  totalCost: number;
  recordedBy: string;
  recordedAt: string;
}

// Prep Waste Item interface
interface PrepWasteItem {
  id: string;
  prepItemId: string;
  prepItemName: string;
  category: string;
  quantity: number;
  unit: string;
  reason: string;
  notes?: string;
  costPerUnit: number;
  totalCost: number;
  recordedBy: string;
  recordedAt: string;
}

// Mock data for inventory items
const mockInventoryItems: InventoryItem[] = [
  {
    id: "inv-1",
    name: "Tomatoes",
    category: "Vegetables",
    currentStock: 25,
    unit: "kg",
    minimumThreshold: 10,
    maximumCapacity: 50,
    supplier: "Fresh Farm Co",
    costPerUnit: 3.50,
    lastRestocked: "2025-08-10T09:00:00Z",
    expiryDate: "2025-08-15T23:59:59Z",
    location: "Cold Storage A",
    createdAt: "2025-07-01T00:00:00Z",
    updatedAt: "2025-08-10T09:00:00Z",
    isPrepItem: false
  },
  {
    id: "inv-2",
    name: "Chicken Breast",
    category: "Meat",
    currentStock: 12,
    unit: "kg",
    minimumThreshold: 15,
    maximumCapacity: 30,
    supplier: "Premium Meats Ltd",
    costPerUnit: 8.75,
    lastRestocked: "2025-08-09T14:30:00Z",
    expiryDate: "2025-08-14T23:59:59Z",
    location: "Freezer B",
    createdAt: "2025-07-01T00:00:00Z",
    updatedAt: "2025-08-09T14:30:00Z",
    isPrepItem: false,
    flagged: true,
    flagReason: "Stock below minimum threshold"
  },
  {
    id: "inv-3",
    name: "Olive Oil",
    category: "Cooking Oils",
    currentStock: 8,
    unit: "liters",
    minimumThreshold: 5,
    maximumCapacity: 20,
    supplier: "Mediterranean Imports",
    costPerUnit: 12.00,
    lastRestocked: "2025-08-05T11:00:00Z",
    location: "Pantry A",
    createdAt: "2025-07-01T00:00:00Z",
    updatedAt: "2025-08-05T11:00:00Z",
    isPrepItem: false
  },
  {
    id: "inv-4",
    name: "Garlic",
    category: "Vegetables",
    currentStock: 50,
    unit: "pieces",
    minimumThreshold: 20,
    maximumCapacity: 100,
    supplier: "Fresh Farm Co",
    costPerUnit: 0.50,
    lastRestocked: "2025-08-08T10:00:00Z",
    expiryDate: "2025-08-20T23:59:59Z",
    location: "Dry Storage",
    createdAt: "2025-07-01T00:00:00Z",
    updatedAt: "2025-08-08T10:00:00Z",
    isPrepItem: false
  },
  {
    id: "inv-5",
    name: "Italian Herbs",
    category: "Spices",
    currentStock: 500,
    unit: "grams",
    minimumThreshold: 100,
    maximumCapacity: 1000,
    supplier: "Spice World",
    costPerUnit: 0.05,
    lastRestocked: "2025-08-05T12:00:00Z",
    expiryDate: "2025-12-31T23:59:59Z",
    location: "Spice Rack",
    createdAt: "2025-07-01T00:00:00Z",
    updatedAt: "2025-08-05T12:00:00Z",
    isPrepItem: false
  },
  {
    id: "inv-6",
    name: "Butter",
    category: "Dairy",
    currentStock: 2000,
    unit: "grams",
    minimumThreshold: 500,
    maximumCapacity: 5000,
    supplier: "Dairy Fresh Co",
    costPerUnit: 0.01,
    lastRestocked: "2025-08-11T08:00:00Z",
    expiryDate: "2025-08-18T23:59:59Z",
    location: "Refrigerator A",
    createdAt: "2025-07-01T00:00:00Z",
    updatedAt: "2025-08-11T08:00:00Z",
    isPrepItem: false
  },
  {
    id: "inv-7",
    name: "Fresh Herbs",
    category: "Vegetables",
    currentStock: 300,
    unit: "grams",
    minimumThreshold: 50,
    maximumCapacity: 500,
    supplier: "Fresh Farm Co",
    costPerUnit: 0.10,
    lastRestocked: "2025-08-12T06:00:00Z",
    expiryDate: "2025-08-16T23:59:59Z",
    location: "Cold Storage A",
    createdAt: "2025-07-01T00:00:00Z",
    updatedAt: "2025-08-12T06:00:00Z",
    isPrepItem: false
  },
  {
    id: "inv-8",
    name: "Salt",
    category: "Spices",
    currentStock: 1000,
    unit: "grams",
    minimumThreshold: 200,
    maximumCapacity: 2000,
    supplier: "Seasoning Co",
    costPerUnit: 0.001,
    lastRestocked: "2025-08-01T10:00:00Z",
    expiryDate: "2026-08-01T23:59:59Z",
    location: "Dry Storage",
    createdAt: "2025-07-01T00:00:00Z",
    updatedAt: "2025-08-01T10:00:00Z",
    isPrepItem: false
  },
  {
    id: "inv-9",
    name: "Onions",
    category: "Vegetables",
    currentStock: 15000,
    unit: "grams",
    minimumThreshold: 3000,
    maximumCapacity: 20000,
    supplier: "Fresh Farm Co",
    costPerUnit: 0.003,
    lastRestocked: "2025-08-10T09:00:00Z",
    expiryDate: "2025-08-25T23:59:59Z",
    location: "Dry Storage",
    createdAt: "2025-07-01T00:00:00Z",
    updatedAt: "2025-08-10T09:00:00Z",
    isPrepItem: false
  },
  {
    id: "inv-10",
    name: "Carrots",
    category: "Vegetables",
    currentStock: 8000,
    unit: "grams",
    minimumThreshold: 2000,
    maximumCapacity: 15000,
    supplier: "Fresh Farm Co",
    costPerUnit: 0.004,
    lastRestocked: "2025-08-09T11:00:00Z",
    expiryDate: "2025-08-22T23:59:59Z",
    location: "Cold Storage A",
    createdAt: "2025-07-01T00:00:00Z",
    updatedAt: "2025-08-09T11:00:00Z",
    isPrepItem: false
  },
  {
    id: "inv-11",
    name: "Celery",
    category: "Vegetables",
    currentStock: 3000,
    unit: "grams",
    minimumThreshold: 1000,
    maximumCapacity: 8000,
    supplier: "Fresh Farm Co",
    costPerUnit: 0.005,
    lastRestocked: "2025-08-08T13:00:00Z",
    expiryDate: "2025-08-18T23:59:59Z",
    location: "Cold Storage A",
    createdAt: "2025-07-01T00:00:00Z",
    updatedAt: "2025-08-08T13:00:00Z",
    isPrepItem: false
  },
  {
    id: "inv-12",
    name: "Bell Peppers",
    category: "Vegetables",
    currentStock: 5000,
    unit: "grams",
    minimumThreshold: 1500,
    maximumCapacity: 10000,
    supplier: "Fresh Farm Co",
    costPerUnit: 0.007,
    lastRestocked: "2025-08-11T14:00:00Z",
    expiryDate: "2025-08-20T23:59:59Z",
    location: "Cold Storage A",
    createdAt: "2025-07-01T00:00:00Z",
    updatedAt: "2025-08-11T14:00:00Z",
    isPrepItem: false
  }
];

// Mock data for prep items
const mockPrepItems: PrepItemManagement[] = [
  {
    id: "prep-item-1",
    name: "Marinated Chicken Breast",
    category: "meat",
    unit: "kg",
    costPerUnit: 15.50,
    shelfLife: 2,
    ingredients: [
      { id: "ing-1", name: "Chicken Breast", quantity: 1, unit: "kg" },
      { id: "ing-2", name: "Olive Oil", quantity: 50, unit: "ml" },
      { id: "ing-3", name: "Garlic", quantity: 3, unit: "pieces" },
      { id: "ing-4", name: "Italian Herbs", quantity: 10, unit: "grams" }
    ]
  },
  {
    id: "prep-item-2", 
    name: "Herb Butter",
    category: "dairy",
    unit: "grams",
    costPerUnit: 0.02,
    shelfLife: 7,
    ingredients: [
      { id: "ing-5", name: "Butter", quantity: 200, unit: "grams" },
      { id: "ing-6", name: "Fresh Herbs", quantity: 15, unit: "grams" },
      { id: "ing-7", name: "Salt", quantity: 2, unit: "grams" }
    ]
  },
  {
    id: "prep-item-3",
    name: "Diced Vegetables Mix",
    category: "vegetable", 
    unit: "kg",
    costPerUnit: 8.00,
    shelfLife: 3,
    ingredients: [
      { id: "ing-8", name: "Onions", quantity: 300, unit: "grams" },
      { id: "ing-9", name: "Carrots", quantity: 200, unit: "grams" },
      { id: "ing-10", name: "Celery", quantity: 200, unit: "grams" },
      { id: "ing-11", name: "Bell Peppers", quantity: 300, unit: "grams" }
    ]
  }
];

// Mock forecast data for inventory planning
const mockForecastData: ForecastData[] = [
  {
    day: "Monday",
    actualRevenue: 0,
    projectedRevenue: 1150,
    customers: 47,
    confidence: 92,
    staffNeeded: 5,
    tableOccupancy: 65,
    peakHours: [
      { hour: 12, customers: 12 },
      { hour: 13, customers: 15 },
      { hour: 19, customers: 20 }
    ]
  },
  {
    day: "Tuesday",
    actualRevenue: 0,
    projectedRevenue: 1380,
    customers: 54,
    confidence: 90,
    staffNeeded: 6,
    tableOccupancy: 70,
    peakHours: [
      { hour: 12, customers: 14 },
      { hour: 13, customers: 16 },
      { hour: 19, customers: 24 }
    ]
  },
  {
    day: "Wednesday",
    actualRevenue: 0,
    projectedRevenue: 1520,
    customers: 63,
    confidence: 88,
    staffNeeded: 6,
    tableOccupancy: 75,
    peakHours: [
      { hour: 12, customers: 16 },
      { hour: 13, customers: 18 },
      { hour: 19, customers: 29 }
    ]
  },
  {
    day: "Thursday",
    actualRevenue: 0,
    projectedRevenue: 1750,
    customers: 72,
    confidence: 85,
    staffNeeded: 7,
    tableOccupancy: 80,
    peakHours: [
      { hour: 12, customers: 18 },
      { hour: 13, customers: 20 },
      { hour: 19, customers: 34 }
    ]
  },
  {
    day: "Friday",
    actualRevenue: 0,
    projectedRevenue: 2200,
    customers: 90,
    confidence: 82,
    staffNeeded: 8,
    tableOccupancy: 90,
    peakHours: [
      { hour: 12, customers: 22 },
      { hour: 13, customers: 25 },
      { hour: 19, customers: 43 }
    ]
  },
  {
    day: "Saturday",
    actualRevenue: 0,
    projectedRevenue: 2600,
    customers: 105,
    confidence: 80,
    staffNeeded: 9,
    tableOccupancy: 95,
    peakHours: [
      { hour: 12, customers: 26 },
      { hour: 13, customers: 28 },
      { hour: 19, customers: 51 }
    ]
  },
  {
    day: "Sunday",
    actualRevenue: 0,
    projectedRevenue: 2000,
    customers: 80,
    confidence: 84,
    staffNeeded: 7,
    tableOccupancy: 85,
    peakHours: [
      { hour: 12, customers: 20 },
      { hour: 13, customers: 22 },
      { hour: 19, customers: 38 }
    ]
  }
];

const InventoryManagement: React.FC = () => {
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>(mockInventoryItems);
  const [prepItems, setPrepItems] = useState<PrepItemManagement[]>(mockPrepItems);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isAddItemDialogOpen, setIsAddItemDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("items");
  const [isAddPrepItemDialogOpen, setIsAddPrepItemDialogOpen] = useState(false);
  const [editingPrepItem, setEditingPrepItem] = useState<PrepItemManagement | null>(null);
  // Orientation state for inventory section (portrait <-> landscape)
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  
  // Waste management state
  const [isAddWasteOpen, setIsAddWasteOpen] = useState(false);
  const [wasteLog, setWasteLog] = useState<WasteItem[]>([]);
  const [wasteData, setWasteData] = useState({
    itemId: "",
    quantity: 0,
    reason: "",
    notes: ""
  });
  
  // Prep waste management state
  const [isAddPrepWasteOpen, setIsAddPrepWasteOpen] = useState(false);
  const [prepWasteLog, setPrepWasteLog] = useState<PrepWasteItem[]>([]);
  const [prepWasteData, setPrepWasteData] = useState({
    prepItemId: "",
    quantity: 0,
    reason: "",
    notes: ""
  });
  
  // Import functionality state
  const [isImportOpen, setIsImportOpen] = useState(false);
  
  // Ensure rotation only applies while this page is mounted
  useEffect(() => {
    // On enter, normalize orientation
    if (document.documentElement.classList.contains('orientation-landscape')) {
      document.documentElement.classList.remove('orientation-landscape');
      setOrientation('portrait');
      window.dispatchEvent(new Event('promith:orientation'));
    }
    return () => {
      // On leave, always normalize orientation
      if (document.documentElement.classList.contains('orientation-landscape')) {
        document.documentElement.classList.remove('orientation-landscape');
        window.dispatchEvent(new Event('promith:orientation'));
      }
    };
  }, []);

  // Auto-rotate to landscape on iPad-sized tablets when entering Inventory
  const isTablet = useIsTablet();
  const isTabletPortrait = useIsTabletPortrait();
  useEffect(() => {
    const shouldAutoRotate = isTablet || isTabletPortrait;
    if (shouldAutoRotate && !document.documentElement.classList.contains('orientation-landscape')) {
      document.documentElement.classList.add('orientation-landscape');
      setOrientation('landscape');
      window.dispatchEvent(new Event('promith:orientation'));
    }
  }, [isTablet, isTabletPortrait]);

  // Manual toggle removed; auto-rotate handled via tablet detection and lifecycle

  // New item state
  const [newItem, setNewItem] = useState<Partial<InventoryItem>>({
    name: "",
    category: "",
    currentStock: 0,
    unit: "kg",
    minimumThreshold: 0,
    maximumCapacity: 0,
    supplier: "",
    costPerUnit: 0,
    location: "",
  });

  // New prep item state
  const [newPrepItem, setNewPrepItem] = useState<Partial<PrepItemManagement>>({
    name: "",
    category: "other",
    unit: "kg",
    costPerUnit: 0,
    shelfLife: 7,
    ingredients: [],
  });

  // Current ingredient being added to prep item
  const [currentIngredient, setCurrentIngredient] = useState<Partial<PrepItemIngredient>>({
    name: "",
    quantity: 0,
    unit: "kg",
  });

  // Get unique categories for filtering
  const itemCategories = [...new Set(inventoryItems.map(item => item.category))];
  const prepItemCategories = [...new Set(prepItems.map(item => item.category))];

  // Filter functions
  const filteredInventoryItems = inventoryItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredPrepItems = prepItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Add new inventory item
  const handleAddItem = () => {
    if (newItem.name && newItem.category) {
      const item: InventoryItem = {
        id: `inv-${Date.now()}`,
        name: newItem.name!,
        category: newItem.category!,
        currentStock: newItem.currentStock || 0,
        unit: newItem.unit || "kg",
        minimumThreshold: newItem.minimumThreshold || 0,
        maximumCapacity: newItem.maximumCapacity || 0,
        supplier: newItem.supplier || "",
        costPerUnit: newItem.costPerUnit || 0,
        location: newItem.location || "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isPrepItem: false
      };

      setInventoryItems([...inventoryItems, item]);
      setNewItem({
        name: "",
        category: "",
        currentStock: 0,
        unit: "kg",
        minimumThreshold: 0,
        maximumCapacity: 0,
        supplier: "",
        costPerUnit: 0,
        location: "",
      });
      setIsAddItemDialogOpen(false);
    }
  };

  // Add new prep ingredient
  // Add new prep item
  const handleAddPrepItem = () => {
    if (newPrepItem.name && newPrepItem.category && newPrepItem.ingredients && newPrepItem.ingredients.length > 0) {
      if (editingPrepItem) {
        // Update existing prep item
        const updatedPrepItem: PrepItemManagement = {
          ...editingPrepItem,
          name: newPrepItem.name!,
          category: newPrepItem.category as any,
          unit: newPrepItem.unit || "kg",
          costPerUnit: newPrepItem.costPerUnit || 0,
          shelfLife: newPrepItem.shelfLife || 7,
          ingredients: newPrepItem.ingredients || [],
        };

        setPrepItems(prepItems.map(item => 
          item.id === editingPrepItem.id ? updatedPrepItem : item
        ));
      } else {
        // Add new prep item
        const prepItem: PrepItemManagement = {
          id: `prep-item-${Date.now()}`,
          name: newPrepItem.name!,
          category: newPrepItem.category as any,
          unit: newPrepItem.unit || "kg",
          costPerUnit: newPrepItem.costPerUnit || 0,
          shelfLife: newPrepItem.shelfLife || 7,
          ingredients: newPrepItem.ingredients || [],
        };

        setPrepItems([...prepItems, prepItem]);
        
        // Automatically create inventory transactions for ingredients
        createInventoryTransactions(prepItem.ingredients);
      }
      
      setNewPrepItem({
        name: "",
        category: "other",
        unit: "kg",
        costPerUnit: 0,
        shelfLife: 7,
        ingredients: [],
      });
      setIsAddPrepItemDialogOpen(false);
    }
  };

  // Create inventory transactions when prep item is added
  const createInventoryTransactions = (ingredients: PrepItemIngredient[]) => {
    ingredients.forEach(ingredient => {
      // Find matching inventory item
      const inventoryItem = inventoryItems.find(item => 
        item.name.toLowerCase() === ingredient.name.toLowerCase()
      );
      
      if (inventoryItem) {
        // Update inventory stock (subtract the used quantity)
        const updatedItems = inventoryItems.map(item => 
          item.id === inventoryItem.id 
            ? { ...item, currentStock: Math.max(0, item.currentStock - ingredient.quantity) }
            : item
        );
        setInventoryItems(updatedItems);
        
        console.log(`Transaction: Used ${ingredient.quantity} ${ingredient.unit} of ${ingredient.name}`);
      }
    });
  };

  // Add ingredient to current prep item
  const handleAddIngredientToPrepItem = () => {
    if (currentIngredient.name && currentIngredient.quantity && currentIngredient.quantity > 0) {
      const ingredient: PrepItemIngredient = {
        id: `ing-${Date.now()}`,
        name: currentIngredient.name!,
        quantity: currentIngredient.quantity!,
        unit: currentIngredient.unit || "kg",
      };

      setNewPrepItem({
        ...newPrepItem,
        ingredients: [...(newPrepItem.ingredients || []), ingredient]
      });

      setCurrentIngredient({
        name: "",
        quantity: 0,
        unit: "kg",
      });
    }
  };

  // Remove ingredient from prep item
  const handleRemoveIngredientFromPrepItem = (ingredientId: string) => {
    setNewPrepItem({
      ...newPrepItem,
      ingredients: (newPrepItem.ingredients || []).filter(ing => ing.id !== ingredientId)
    });
  };

  // Delete prep item
  const handleDeletePrepItem = (id: string) => {
    setPrepItems(prepItems.filter(item => item.id !== id));
  };

  // Edit prep item
  const handleEditPrepItem = (item: PrepItemManagement) => {
    setEditingPrepItem(item);
    setNewPrepItem({
      name: item.name,
      category: item.category,
      unit: item.unit,
      costPerUnit: item.costPerUnit,
      shelfLife: item.shelfLife,
      ingredients: [...item.ingredients],
    });
    setIsAddPrepItemDialogOpen(true);
  };

  // Handle waste recording
  const handleAddWaste = () => {
    const selectedItem = inventoryItems.find(item => item.id === wasteData.itemId);
    if (!selectedItem) return;

    const newWasteItem: WasteItem = {
      id: `waste-${Date.now()}`,
      itemId: selectedItem.id,
      itemName: selectedItem.name,
      category: selectedItem.category,
      quantity: wasteData.quantity,
      unit: selectedItem.unit,
      reason: wasteData.reason,
      notes: wasteData.notes,
      costPerUnit: selectedItem.costPerUnit,
      totalCost: wasteData.quantity * selectedItem.costPerUnit,
      recordedBy: "Current User", // TODO: Get from auth context
      recordedAt: new Date().toISOString()
    };

    // Add to waste log
    setWasteLog(prev => [...prev, newWasteItem]);

    // Reduce inventory stock
    setInventoryItems(prev => 
      prev.map(item => 
        item.id === selectedItem.id 
          ? { ...item, currentStock: Math.max(0, item.currentStock - wasteData.quantity) }
          : item
      )
    );

    // Reset form and close dialog
    setWasteData({ itemId: "", quantity: 0, reason: "", notes: "" });
    setIsAddWasteOpen(false);
  };

  // Handle prep waste recording
  const handleAddPrepWaste = () => {
    const selectedPrepItem = prepItems.find(item => item.id === prepWasteData.prepItemId);
    if (!selectedPrepItem) return;

    const newPrepWasteItem: PrepWasteItem = {
      id: `prep-waste-${Date.now()}`,
      prepItemId: selectedPrepItem.id,
      prepItemName: selectedPrepItem.name,
      category: selectedPrepItem.category,
      quantity: prepWasteData.quantity,
      unit: selectedPrepItem.unit,
      reason: prepWasteData.reason,
      notes: prepWasteData.notes,
      costPerUnit: (selectedPrepItem as any).costPerUnit || 0,
      totalCost: prepWasteData.quantity * ((selectedPrepItem as any).costPerUnit || 0),
      recordedBy: "Current User", // TODO: Get from auth context
      recordedAt: new Date().toISOString()
    };

    // Add to prep waste log
    setPrepWasteLog(prev => [...prev, newPrepWasteItem]);

    // Reset form and close dialog
    setPrepWasteData({ prepItemId: "", quantity: 0, reason: "", notes: "" });
    setIsAddPrepWasteOpen(false);
  };

  // Handle file upload for import functionality
  const handleFileUpload = async (file: File) => {
    if (!validateFileType(file)) {
      toast.error("Invalid file type. Only CSV, XLSX, and PDF files are allowed.");
      return;
    }

    try {
      // Upload the file to the server
      const response = await uploadFile(file);

      if (!response.success) {
        throw new Error(response.error || 'Error processing file');
      }

      // Process the results and update inventory
      let updatedCount = 0;
      const updatedItems = inventoryItems.map(item => {
        const uploadedItem = response.results.find((uploaded: any) =>
          item.name.toLowerCase().includes((uploaded.name || '').toLowerCase())
        );

        if (uploadedItem) {
          updatedCount++;
          return {
            ...item,
            currentStock: item.currentStock + (uploadedItem.quantity || 0)
          };
        }
        return item;
      });

      setInventoryItems(updatedItems);
      setIsImportOpen(false);
      toast.success(`Updated ${updatedCount} inventory items from import`);
    } catch (error) {
      console.error("Error processing file:", error);
      toast.error("Error processing file: " + (error as Error).message);
    }
  };

  // Get stock status
  const getStockStatus = (item: InventoryItem) => {
    // Note: These properties need to be added to InventoryItem type
    const minimumThreshold = (item as any).minimumThreshold || 10;
    const maximumCapacity = (item as any).maximumCapacity || 100;
    
    if (item.currentStock <= minimumThreshold) {
      return { status: "low", color: "destructive" };
    } else if (item.currentStock >= maximumCapacity * 0.8) {
      return { status: "high", color: "warning" };
    }
    return { status: "normal", color: "default" };
  };

  // Filter functions for different views
  const filterInventoryItems = (items: InventoryItem[], filterType: string) => {
    let filtered = [...items];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply category filter
    if (selectedCategory !== "all") {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }

    // Apply specific tab filters
    switch (filterType) {
      case "low":
        filtered = filtered.filter(item => {
          const minimumThreshold = (item as any).minimumThreshold || 10;
          return item.currentStock <= minimumThreshold;
        });
        break;
      case "expiring":
        filtered = filtered.filter(item => {
          if (!(item as any).expiryDate) return false;
          const today = new Date();
          const expiryDate = new Date((item as any).expiryDate);
          const daysUntilExpiry = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
          return daysUntilExpiry <= 7 && daysUntilExpiry >= 0;
        });
        break;
      default:
        // "all" - no additional filter
        break;
    }

    return filtered;
  };

  return (
    <Layout title="Inventory Management" requiredRoles={["admin", "manager"]}>
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Inventory Management</h1>
            <p className="text-muted-foreground">Manage your restaurant inventory and prep ingredients</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" size="sm">
              <Upload className="h-4 w-4 mr-2" />
              Import
            </Button>
          </div>
        </div>

    {/* Search and Filter Bar */}
      <Card>
              <CardContent className="p-4">
                <div className="flex gap-4 items-center">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      placeholder="Search items or ingredients..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger className="w-48">
                      <Filter className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="Filter by category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {activeTab === "items" 
                        ? itemCategories.map(category => (
                            <SelectItem key={category} value={category}>{category}</SelectItem>
                          ))
                        : prepItemCategories.map(category => (
                            <SelectItem key={category} value={category}>
                              {category.charAt(0).toUpperCase() + category.slice(1)}
                            </SelectItem>
                          ))
                      }
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Tabs for Items and Prep */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex justify-between items-center">
            <TabsList>
              <TabsTrigger value="items" className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                Inventory Items
              </TabsTrigger>
              <TabsTrigger value="prep-items" className="flex items-center gap-2">
                <Utensils className="h-4 w-4" />
                Prep Items
              </TabsTrigger>
            </TabsList>
            
            <div className="flex gap-2">
              <Button 
                onClick={() => {
                  if (activeTab === "items") {
                    setIsAddItemDialogOpen(true);
                  } else if (activeTab === "prep-items") {
                    setIsAddPrepItemDialogOpen(true);
                  }
                }}
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Add {activeTab === "items" ? "Item" : "Prep Item"}
              </Button>
              
              {activeTab === "items" && (
                <Button 
                  variant="secondary"
                  onClick={() => setIsAddWasteOpen(true)}
                  className="flex items-center gap-2"
                >
                  <AlertTriangle className="h-4 w-4" />
                  Record Waste
                </Button>
              )}
              
              {activeTab === "prep-items" && (
                <Button 
                  variant="secondary"
                  onClick={() => setIsAddPrepWasteOpen(true)}
                  className="flex items-center gap-2"
                >
                  <AlertTriangle className="h-4 w-4" />
                  Record Prep Waste
                </Button>
              )}
              
              <Button 
                variant="outline"
                onClick={() => setIsImportOpen(true)}
                className="flex items-center gap-2"
              >
                <FileUp className="h-4 w-4" />
                Import
              </Button>
            </div>
          </div>

          {/* Inventory Items Tab */}
          <TabsContent value="items" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Inventory Items ({filteredInventoryItems.length})
                </CardTitle>
                <CardDescription>
                  Manage your restaurant's inventory stock levels and suppliers
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Sub-tabs for inventory views */}
                <Tabs defaultValue="all" className="space-y-4">
                  <TabsList>
                    <TabsTrigger value="all">All Items</TabsTrigger>
                    <TabsTrigger value="low">Low Stock</TabsTrigger>
                    <TabsTrigger value="expiring">Expiring Soon</TabsTrigger>
                    <TabsTrigger value="waste-log">Waste Log ({wasteLog.length})</TabsTrigger>
                    <TabsTrigger value="forecast" className="flex items-center gap-2">
                      <BarChart className="h-4 w-4" />
                      Forecast
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="all">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Item Name</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Current Stock</TableHead>
                          <TableHead>Unit</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Supplier</TableHead>
                          <TableHead>Cost/Unit</TableHead>
                          <TableHead>Location</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredInventoryItems.map((item) => {
                          const stockStatus = getStockStatus(item);
                          return (
                            <TableRow key={item.id}>
                              <TableCell className="font-medium">
                                <div className="flex items-center gap-2">
                                  {(item as any).flagged && <AlertTriangle className="h-4 w-4 text-destructive" />}
                                  {item.name}
                                </div>
                              </TableCell>
                              <TableCell>{item.category}</TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  {item.currentStock}
                                  {stockStatus.status === "low" && <TrendingDown className="h-4 w-4 text-destructive" />}
                                  {stockStatus.status === "high" && <TrendingUp className="h-4 w-4 text-warning" />}
                                </div>
                              </TableCell>
                              <TableCell>{item.unit}</TableCell>
                              <TableCell>
                                <Badge variant={stockStatus.color as any}>
                                  {stockStatus.status === "low" ? "Low Stock" : 
                                   stockStatus.status === "high" ? "Overstocked" : "Normal"}
                                </Badge>
                              </TableCell>
                              <TableCell>{item.supplier}</TableCell>
                              <TableCell>${item.costPerUnit.toFixed(2)}</TableCell>
                              <TableCell>{(item as any).location || "—"}</TableCell>
                              <TableCell>
                                <div className="flex gap-1">
                                  <Button variant="ghost" size="sm">
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                  <Button variant="ghost" size="sm">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TabsContent>

                  <TabsContent value="low">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Item Name</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Current Stock</TableHead>
                          <TableHead>Min Threshold</TableHead>
                          <TableHead>Unit</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filterInventoryItems(inventoryItems, "low").map((item) => (
                          <TableRow key={item.id}>
                            <TableCell className="font-medium">{item.name}</TableCell>
                            <TableCell>{item.category}</TableCell>
                            <TableCell className="text-destructive font-medium">{item.currentStock}</TableCell>
                            <TableCell>{(item as any).minimumThreshold || 10}</TableCell>
                            <TableCell>{item.unit}</TableCell>
                            <TableCell>
                              <Badge variant="destructive">Low Stock</Badge>
                            </TableCell>
                            <TableCell>
                              <Button size="sm" variant="outline">
                                Reorder
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TabsContent>

                  <TabsContent value="expiring">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Item Name</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Current Stock</TableHead>
                          <TableHead>Expiry Date</TableHead>
                          <TableHead>Days Left</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filterInventoryItems(inventoryItems, "expiring").map((item) => {
                          const expiryDate = new Date((item as any).expiryDate || Date.now() + 7 * 24 * 60 * 60 * 1000);
                          const daysLeft = Math.ceil((expiryDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                          
                          return (
                            <TableRow key={item.id}>
                              <TableCell className="font-medium">{item.name}</TableCell>
                              <TableCell>{item.category}</TableCell>
                              <TableCell>{item.currentStock} {item.unit}</TableCell>
                              <TableCell>{expiryDate.toLocaleDateString()}</TableCell>
                              <TableCell className={daysLeft <= 3 ? "text-destructive font-medium" : "text-warning"}>
                                {daysLeft} days
                              </TableCell>
                              <TableCell>
                                <Badge variant={daysLeft <= 3 ? "destructive" : "secondary"}>
                                  {daysLeft <= 3 ? "Critical" : "Warning"}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Button size="sm" variant="outline">
                                  Use First
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TabsContent>

                  <TabsContent value="waste-log">
                    {wasteLog.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No inventory waste recorded yet</p>
                        <p className="text-sm">Use the "Record Waste" button to track inventory waste</p>
                      </div>
                    ) : (
                      <>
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
                            {wasteLog.map((waste) => (
                              <TableRow key={waste.id}>
                                <TableCell>
                                  <div>
                                    <div className="font-medium">{waste.itemName}</div>
                                    <div className="text-sm text-muted-foreground">{waste.category}</div>
                                  </div>
                                </TableCell>
                                <TableCell>{waste.quantity} {waste.unit}</TableCell>
                                <TableCell>
                                  <Badge variant="secondary">{waste.reason}</Badge>
                                </TableCell>
                                <TableCell className="text-destructive font-medium">
                                  ${waste.totalCost.toFixed(2)}
                                </TableCell>
                                <TableCell>
                                  {new Date(waste.recordedAt).toLocaleDateString()}
                                </TableCell>
                                <TableCell className="max-w-xs">
                                  <div className="text-sm text-muted-foreground truncate">
                                    {waste.notes || "—"}
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                        
                        <div className="mt-4 p-4 bg-muted rounded-lg">
                          <div className="flex justify-between items-center">
                            <span className="font-medium">Total Inventory Waste Cost:</span>
                            <span className="font-bold text-destructive text-lg">
                              ${wasteLog.reduce((total, waste) => total + waste.totalCost, 0).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </>
                    )}
                  </TabsContent>

                  <TabsContent value="forecast">
                    <ForecastedInventory
                      inventoryData={inventoryItems}
                      forecastData={mockForecastData}
                      onGenerateOrder={(items) => {
                        console.log("Inventory order generated:", items);
                        toast.success(`Inventory order generated for ${items.length} items`);
                      }}
                    />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Prep Items Tab */}
          <TabsContent value="prep-items" className="space-y-4">
            <Tabs defaultValue="all-prep" className="w-full">
              <div className="flex items-center justify-between">
                <TabsList className="grid w-auto grid-cols-3">
                  <TabsTrigger value="all-prep">All Prep Items</TabsTrigger>
                  <TabsTrigger value="prep-waste-log">Prep Waste Log</TabsTrigger>
                  <TabsTrigger value="prep-forecast">Prep Forecast</TabsTrigger>
                </TabsList>
              </div>

              {/* All Prep Items Sub-tab */}
              <TabsContent value="all-prep" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Utensils className="h-5 w-5" />
                      Prep Items ({filteredPrepItems.length})
                    </CardTitle>
                    <CardDescription>
                      Manage prep items with their required ingredients and automatic inventory transactions
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Item Name</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Unit</TableHead>
                          <TableHead>Cost/Unit</TableHead>
                          <TableHead>Shelf Life</TableHead>
                          <TableHead>Ingredients</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredPrepItems.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell className="font-medium">{item.name}</TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
                              </Badge>
                            </TableCell>
                            <TableCell>{item.unit}</TableCell>
                            <TableCell>${item.costPerUnit?.toFixed(2) || "0.00"}</TableCell>
                            <TableCell>{item.shelfLife} days</TableCell>
                            <TableCell>
                              <div className="max-w-48">
                                {item.ingredients.slice(0, 2).map(ing => (
                                  <div key={ing.id} className="text-xs text-muted-foreground">
                                    {ing.quantity} {ing.unit} {ing.name}
                                  </div>
                                ))}
                                {item.ingredients.length > 2 && (
                                  <div className="text-xs text-muted-foreground">
                                    +{item.ingredients.length - 2} more
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Button variant="ghost" size="sm" onClick={() => handleEditPrepItem(item)}>
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => handleDeletePrepItem(item.id)}>
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Prep Waste Log Sub-tab */}
              <TabsContent value="prep-waste-log" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-destructive" />
                      Prep Waste Log ({prepWasteLog.length} entries)
                    </CardTitle>
                    <CardDescription>
                      Track all recorded prep item waste and associated costs
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {prepWasteLog.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No prep waste recorded yet</p>
                        <p className="text-sm">Use the "Record Waste" button to track prep item waste</p>
                      </div>
                    ) : (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Prep Item</TableHead>
                            <TableHead>Quantity Wasted</TableHead>
                            <TableHead>Reason</TableHead>
                            <TableHead>Cost Impact</TableHead>
                            <TableHead>Recorded By</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {prepWasteLog.map((waste, index) => (
                            <TableRow key={index}>
                              <TableCell>{waste.date}</TableCell>
                              <TableCell className="font-medium">{waste.itemName}</TableCell>
                              <TableCell>{waste.quantity} {waste.unit}</TableCell>
                              <TableCell>{waste.reason}</TableCell>
                              <TableCell className="text-destructive font-medium">
                                ${waste.costImpact.toFixed(2)}
                              </TableCell>
                              <TableCell>{waste.recordedBy}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Prep Forecast Sub-tab */}
              <TabsContent value="prep-forecast" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart className="h-5 w-5" />
                      Prep Items Forecast & Planning
                    </CardTitle>
                    <CardDescription>
                      Predict prep item needs based on ingredient availability and demand patterns
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ForecastedInventory
                      inventoryData={prepItems}
                      forecastData={mockForecastData}
                      onGenerateOrder={(items) => {
                        console.log("Prep order generated:", items);
                        toast.success(`Prep order generated for ${items.length} items`);
                      }}
                    />
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </TabsContent>

            </Tabs>

        {/* Add Inventory Item Dialog */}
        <Dialog open={isAddItemDialogOpen} onOpenChange={setIsAddItemDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Inventory Item</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="item-name">Item Name</Label>
                <Input
                  id="item-name"
                  value={newItem.name || ""}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  placeholder="Enter item name"
                />
              </div>
              <div>
                <Label htmlFor="item-category">Category</Label>
                <Input
                  id="item-category"
                  value={newItem.category || ""}
                  onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                  placeholder="Enter category"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="current-stock">Current Stock</Label>
                  <Input
                    id="current-stock"
                    type="number"
                    value={newItem.currentStock || ""}
                    onChange={(e) => setNewItem({ ...newItem, currentStock: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="unit">Unit</Label>
                  <Select value={newItem.unit} onValueChange={(value) => setNewItem({ ...newItem, unit: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kg">kg</SelectItem>
                      <SelectItem value="grams">grams</SelectItem>
                      <SelectItem value="liters">liters</SelectItem>
                      <SelectItem value="ml">ml</SelectItem>
                      <SelectItem value="pieces">pieces</SelectItem>
                      <SelectItem value="ounces">ounces</SelectItem>
                      <SelectItem value="cups">cups</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="min-threshold">Min Threshold</Label>
                  <Input
                    id="min-threshold"
                    type="number"
                    value={newItem.minimumThreshold || ""}
                    onChange={(e) => setNewItem({ ...newItem, minimumThreshold: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="max-capacity">Max Capacity</Label>
                  <Input
                    id="max-capacity"
                    type="number"
                    value={newItem.maximumCapacity || ""}
                    onChange={(e) => setNewItem({ ...newItem, maximumCapacity: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="supplier">Supplier</Label>
                <Input
                  id="supplier"
                  value={newItem.supplier || ""}
                  onChange={(e) => setNewItem({ ...newItem, supplier: e.target.value })}
                  placeholder="Enter supplier name"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="cost-per-unit">Cost per Unit</Label>
                  <Input
                    id="cost-per-unit"
                    type="number"
                    step="0.01"
                    value={newItem.costPerUnit || ""}
                    onChange={(e) => setNewItem({ ...newItem, costPerUnit: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={newItem.location || ""}
                    onChange={(e) => setNewItem({ ...newItem, location: e.target.value })}
                    placeholder="Storage location"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddItemDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddItem}>Add Item</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Add Prep Item Dialog */}
        <Dialog open={isAddPrepItemDialogOpen} onOpenChange={setIsAddPrepItemDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingPrepItem ? "Edit" : "Add New"} Prep Item</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="prep-item-name">Item Name</Label>
                <Input
                  id="prep-item-name"
                  value={newPrepItem.name || ""}
                  onChange={(e) => setNewPrepItem({ ...newPrepItem, name: e.target.value })}
                  placeholder="Enter prep item name"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="prep-item-category">Category</Label>
                  <Select 
                    value={newPrepItem.category} 
                    onValueChange={(value) => setNewPrepItem({ ...newPrepItem, category: value as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="vegetable">Vegetable</SelectItem>
                      <SelectItem value="meat">Meat</SelectItem>
                      <SelectItem value="dairy">Dairy</SelectItem>
                      <SelectItem value="spice">Spice</SelectItem>
                      <SelectItem value="sauce">Sauce</SelectItem>
                      <SelectItem value="grain">Grain</SelectItem>
                      <SelectItem value="seafood">Seafood</SelectItem>
                      <SelectItem value="fruit">Fruit</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="prep-item-unit">Unit</Label>
                  <Select 
                    value={newPrepItem.unit} 
                    onValueChange={(value) => setNewPrepItem({ ...newPrepItem, unit: value as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kg">kg</SelectItem>
                      <SelectItem value="grams">grams</SelectItem>
                      <SelectItem value="liters">liters</SelectItem>
                      <SelectItem value="ml">ml</SelectItem>
                      <SelectItem value="pieces">pieces</SelectItem>
                      <SelectItem value="ounces">ounces</SelectItem>
                      <SelectItem value="cups">cups</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="prep-item-cost">Cost per Unit</Label>
                  <Input
                    id="prep-item-cost"
                    type="number"
                    step="0.01"
                    value={newPrepItem.costPerUnit || ""}
                    onChange={(e) => setNewPrepItem({ ...newPrepItem, costPerUnit: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="prep-item-shelf-life">Shelf Life (days)</Label>
                  <Input
                    id="prep-item-shelf-life"
                    type="number"
                    value={newPrepItem.shelfLife || ""}
                    onChange={(e) => setNewPrepItem({ ...newPrepItem, shelfLife: Number(e.target.value) })}
                  />
                </div>
              </div>
              
              {/* Ingredients Section */}
              <div className="space-y-3">
                <Label className="text-base font-medium">Required Ingredients</Label>
                
                {/* Add ingredient form */}
                <div className="border rounded-lg p-4 space-y-3">
                  <Label className="text-sm">Add Ingredient</Label>
                  <div className="grid grid-cols-4 gap-2">
                    <Input
                      placeholder="Ingredient name"
                      value={currentIngredient.name || ""}
                      onChange={(e) => setCurrentIngredient({ ...currentIngredient, name: e.target.value })}
                    />
                    <Input
                      type="number"
                      placeholder="Quantity"
                      value={currentIngredient.quantity || ""}
                      onChange={(e) => setCurrentIngredient({ ...currentIngredient, quantity: Number(e.target.value) })}
                    />
                    <Select 
                      value={currentIngredient.unit} 
                      onValueChange={(value) => setCurrentIngredient({ ...currentIngredient, unit: value as any })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="kg">kg</SelectItem>
                        <SelectItem value="grams">grams</SelectItem>
                        <SelectItem value="liters">liters</SelectItem>
                        <SelectItem value="ml">ml</SelectItem>
                        <SelectItem value="pieces">pieces</SelectItem>
                        <SelectItem value="ounces">ounces</SelectItem>
                        <SelectItem value="cups">cups</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button type="button" onClick={handleAddIngredientToPrepItem} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                {/* Ingredients list */}
                {newPrepItem.ingredients && newPrepItem.ingredients.length > 0 && (
                  <div className="border rounded-lg p-4">
                    <Label className="text-sm mb-2 block">Ingredients List</Label>
                    <div className="space-y-2">
                      {newPrepItem.ingredients.map((ingredient) => (
                        <div key={ingredient.id} className="flex items-center justify-between bg-muted/50 p-2 rounded">
                          <span className="text-sm">
                            {ingredient.quantity} {ingredient.unit} {ingredient.name}
                          </span>
                          <Button 
                            type="button" 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleRemoveIngredientFromPrepItem(ingredient.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => {
                setIsAddPrepItemDialogOpen(false);
                setEditingPrepItem(null);
                setNewPrepItem({
                  name: "",
                  category: "other",
                  unit: "kg",
                  costPerUnit: 0,
                  shelfLife: 7,
                  ingredients: [],
                });
              }}>
                Cancel
              </Button>
              <Button onClick={handleAddPrepItem}>
                {editingPrepItem ? "Update" : "Add"} Prep Item
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Record Waste Dialog */}
        <Dialog open={isAddWasteOpen} onOpenChange={setIsAddWasteOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                Record Waste
              </DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="waste-item">Item</Label>
                <Select value={wasteData.itemId} onValueChange={(value) => setWasteData({ ...wasteData, itemId: value })}>
                  <SelectTrigger id="waste-item">
                    <SelectValue placeholder="Select item to record waste for" />
                  </SelectTrigger>
                  <SelectContent>
                    {inventoryItems.map(item => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name} ({item.currentStock} {item.unit} available)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="waste-quantity">Quantity Wasted</Label>
                <Input
                  id="waste-quantity"
                  type="number"
                  placeholder="0"
                  value={wasteData.quantity || ""}
                  onChange={(e) => setWasteData({ ...wasteData, quantity: Number(e.target.value) })}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="waste-reason">Reason</Label>
                <Select value={wasteData.reason} onValueChange={(value) => setWasteData({ ...wasteData, reason: value })}>
                  <SelectTrigger id="waste-reason">
                    <SelectValue placeholder="Select reason for waste" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="expired">Expired</SelectItem>
                    <SelectItem value="spoiled">Spoiled</SelectItem>
                    <SelectItem value="damaged">Damaged</SelectItem>
                    <SelectItem value="contaminated">Contaminated</SelectItem>
                    <SelectItem value="overproduction">Overproduction</SelectItem>
                    <SelectItem value="preparation-error">Preparation Error</SelectItem>
                    <SelectItem value="customer-return">Customer Return</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="waste-notes">Notes (Optional)</Label>
                <Textarea
                  id="waste-notes"
                  placeholder="Additional details about the waste..."
                  value={wasteData.notes}
                  onChange={(e) => setWasteData({ ...wasteData, notes: e.target.value })}
                />
              </div>

              {wasteData.itemId && wasteData.quantity > 0 && (
                <div className="bg-muted p-3 rounded-lg">
                  <div className="text-sm space-y-1">
                    <div className="flex justify-between">
                      <span>Cost per unit:</span>
                      <span>${inventoryItems.find(item => item.id === wasteData.itemId)?.costPerUnit.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-medium">
                      <span>Total waste cost:</span>
                      <span className="text-destructive">
                        ${((inventoryItems.find(item => item.id === wasteData.itemId)?.costPerUnit || 0) * wasteData.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddWasteOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleAddWaste}
                disabled={!wasteData.itemId || !wasteData.quantity || !wasteData.reason}
                className="bg-destructive hover:bg-destructive/90"
              >
                Record Waste
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Record Prep Waste Dialog */}
        <Dialog open={isAddPrepWasteOpen} onOpenChange={setIsAddPrepWasteOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                Record Prep Item Waste
              </DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="prep-waste-item">Prep Item</Label>
                <Select value={prepWasteData.itemId} onValueChange={(value) => setPrepWasteData({ ...prepWasteData, itemId: value })}>
                  <SelectTrigger id="prep-waste-item">
                    <SelectValue placeholder="Select prep item to record waste for" />
                  </SelectTrigger>
                  <SelectContent>
                    {prepItems.map(item => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name} ({item.unit})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="prep-waste-quantity">Quantity Wasted</Label>
                <Input
                  id="prep-waste-quantity"
                  type="number"
                  placeholder="0"
                  value={prepWasteData.quantity || ""}
                  onChange={(e) => setPrepWasteData({ ...prepWasteData, quantity: Number(e.target.value) })}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="prep-waste-reason">Reason</Label>
                <Select value={prepWasteData.reason} onValueChange={(value) => setPrepWasteData({ ...prepWasteData, reason: value })}>
                  <SelectTrigger id="prep-waste-reason">
                    <SelectValue placeholder="Select reason for waste" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="expired">Expired</SelectItem>
                    <SelectItem value="spoiled">Spoiled</SelectItem>
                    <SelectItem value="overcooked">Overcooked</SelectItem>
                    <SelectItem value="undercooked">Undercooked</SelectItem>
                    <SelectItem value="burnt">Burnt</SelectItem>
                    <SelectItem value="wrong-recipe">Wrong Recipe</SelectItem>
                    <SelectItem value="presentation-issue">Presentation Issue</SelectItem>
                    <SelectItem value="contaminated">Contaminated</SelectItem>
                    <SelectItem value="customer-return">Customer Return</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="prep-waste-notes">Notes (Optional)</Label>
                <Textarea
                  id="prep-waste-notes"
                  placeholder="Additional details about the prep waste..."
                  value={prepWasteData.notes}
                  onChange={(e) => setPrepWasteData({ ...prepWasteData, notes: e.target.value })}
                />
              </div>

              {prepWasteData.itemId && prepWasteData.quantity > 0 && (
                <div className="bg-muted p-3 rounded-lg">
                  <div className="text-sm space-y-1">
                    <div className="flex justify-between">
                      <span>Cost per unit:</span>
                      <span>${prepItems.find(item => item.id === prepWasteData.itemId)?.costPerUnit?.toFixed(2) || "0.00"}</span>
                    </div>
                    <div className="flex justify-between font-medium">
                      <span>Total waste cost:</span>
                      <span className="text-destructive">
                        ${((prepItems.find(item => item.id === prepWasteData.itemId)?.costPerUnit || 0) * prepWasteData.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddPrepWasteOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleAddPrepWaste}
                disabled={!prepWasteData.itemId || !prepWasteData.quantity || !prepWasteData.reason}
                className="bg-destructive hover:bg-destructive/90"
              >
                Record Prep Waste
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Import Dialog */}
        <Dialog open={isImportOpen} onOpenChange={setIsImportOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileUp className="h-5 w-5" />
                Import Inventory Data
              </DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="text-sm text-muted-foreground">
                Upload a CSV, Excel, or PDF file to import inventory data. Supported formats include:
                <ul className="list-disc list-inside mt-2 ml-4">
                  <li>Supplier invoices (PDF)</li>
                  <li>Inventory spreadsheets (CSV, XLSX)</li>
                  <li>Stock count files</li>
                </ul>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="fileUpload">Select File</Label>
                <Input
                  id="fileUpload"
                  type="file"
                  accept=".csv,.xlsx,.xls,.pdf"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleFileUpload(file);
                    }
                  }}
                />
              </div>
              
              <div className="text-xs text-muted-foreground">
                Maximum file size: 10MB. The system will automatically match items by name and update stock levels.
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsImportOpen(false)}>
                Cancel
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default InventoryManagement;
