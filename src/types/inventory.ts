// Enhanced Inventory System Types
// Supports Raw Materials and Prep Items with batch tracking

export interface RawMaterial {
  // System fields
  item_id: string;              // System assigned (auto-generated)
  item_name: string;
  item_number: string;          // Manual/barcode entry
  
  // Classification
  category: string;
  
  // Stock Management
  current_stock: number;
  unit: string;
  minimum_threshold: number;
  maximum_capacity: number;
  
  // Financial
  cost_per_unit: number;
  vat_rate: number;            // VAT percentage (0, 5, 20)
  
  // Supply Chain
  supplier: string;
  supplier_contact?: string;
  
  // Storage & Quality
  location: string;
  expiry_date?: string;
  
  // Audit
  created_at: string;
  updated_at: string;
  last_restocked?: string;
  
  // Calculated fields
  total_value: number;         // current_stock * cost_per_unit
  stock_status: 'critical' | 'low' | 'normal' | 'overstocked';
}

export interface StockBatch {
  batch_id: string;
  item_id: string;             // Reference to parent raw material
  item_number: string;
  location: string;
  cost_per_unit: number;
  stock_quantity: number;
  supplier_name: string;
  expiry_date?: string;
  vat_rate: number;
  received_date: string;
  
  // Calculated
  batch_value: number;         // stock_quantity * cost_per_unit
}

export interface PrepItem {
  // System fields
  item_id: string;
  item_name: string;
  item_number: string;
  category: string;
  
  // Stock Management
  current_stock: number;
  unit: string;
  minimum_threshold: number;
  maximum_capacity: number;
  
  // Prep-specific
  prep_time_minutes: number;
  shelf_life_hours: number;
  recipe?: PrepItemIngredient[];
  
  // Financial
  cost_per_unit: number;       // Calculated from ingredients or manual
  
  // Storage
  location: string;
  
  // Audit
  created_at: string;
  updated_at: string;
  last_prepared?: string;
  
  // Calculated fields
  total_value: number;
  stock_status: 'critical' | 'low' | 'normal' | 'overstocked';
}

export interface PrepItemIngredient {
  raw_material_id: string;
  quantity_needed: number;
  unit: string;
}

// Form data interfaces for dialogs
export interface RawMaterialFormData {
  item_name: string;
  item_number: string;
  category: string;
  current_stock: string;       // String for form inputs
  unit: string;
  cost_per_unit: string;
  expiry_date: string;
  minimum_threshold: string;
  maximum_capacity: string;
  supplier: string;
  supplier_contact: string;
  location: string;
  vat_rate: string;
}

export interface PrepItemFormData {
  item_name: string;
  item_number: string;
  category: string;
  current_stock: string;
  unit: string;
  minimum_threshold: string;
  maximum_capacity: string;
  prep_time_minutes: string;
  shelf_life_hours: string;
  location: string;
  cost_per_unit: string;
}

export interface StockBatchFormData {
  item_number: string;
  location: string;
  cost_per_unit: string;
  stock_quantity: string;
  supplier_name: string;
  expiry_date: string;
  vat_rate: string;
}

// Filter and sort interfaces
export interface InventoryFilters {
  search: string;
  category: string;
  status: 'all' | 'critical' | 'low' | 'normal' | 'overstocked';
  supplier: string;
  location: string;
}

export interface SortOptions {
  field: 'item_name' | 'current_stock' | 'stock_status' | 'category' | 'cost_per_unit' | 'supplier' | 'expiry_date' | 'location';
  direction: 'asc' | 'desc';
}

// Print options interface
export interface PrintOptions {
  type: 'full_inventory' | 'low_stock' | 'expiring_soon' | 'by_category';
  itemType: 'raw_materials' | 'prep_items' | 'both';
  includeStockBatches: boolean;
  includeCostInformation: boolean;
  includeSupplierInfo: boolean;
  dateRange?: { start: string; end: string };
  categories?: string[];
}

// Status calculation helpers
export interface StockStatusInfo {
  status: 'critical' | 'low' | 'normal' | 'overstocked';
  color: 'destructive' | 'warning' | 'default' | 'success';
  percentage: number;
  message: string;
}

// Dropdown options
export interface InventoryOptions {
  categories: {
    raw_materials: string[];
    prep_items: string[];
  };
  units: string[];
  suppliers: string[];
  locations: string[];
  vatRates: { value: number; label: string }[];
}

// Statistics interface
export interface InventoryStats {
  totalItems: number;
  totalValue: number;
  lowStockItems: number;
  criticalItems: number;
  expiringItems: number;
  categories: { name: string; count: number; value: number }[];
}

// Waste Log interface
export interface WasteLogEntry {
  id: string;
  item_id: string;
  item_name: string;
  batch_id?: string;
  quantity_wasted: number;
  unit: string;
  reason: string;
  cost: number;
  date: string;
  notes?: string;
}