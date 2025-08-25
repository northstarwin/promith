/**
 * Inventory Depletion Service
 * 
 * This service handles the frontend communication with the backend
 * for the inventory depletion system that implements the logic:
 * 1. When prep items are made -> Raw materials are depleted
 * 2. When orders are placed -> Prep items and direct raw materials are depleted
 */

import logger from "@/components/utils/logger";
import { getApiUrl } from "@/data/environment";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8002";

// TypeScript interfaces
export interface RawMaterial {
  id: number;
  material_name: string;
  material_code: string;
  description: string;
  material_category: string;
  supplier_info: {
    supplier_name: string;
    supplier_code: string;
    contact: string;
  };
  base_unit: string;
  conversion_units: Record<string, number>;
  cost_per_unit: number;
  currency: string;
  current_stock: number;
  minimum_stock: number;
  maximum_stock: number;
  reorder_point: number;
  shelf_life_days: number;
  storage_requirements: string;
  allergen_info: string[];
  calories_per_unit: number;
  protein_per_unit: number;
  carbs_per_unit: number;
  fat_per_unit: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PrepItem {
  id: number;
  prep_item_name: string;
  prep_item_code: string;
  description: string;
  category: string;
  subcategory: string;
  prep_type: string;
  storage_type: string;
  yield_quantity: number;
  yield_unit: string;
  portion_size: number;
  portion_unit: string;
  portions_per_batch: number;
  prep_time_minutes: number;
  cook_time_minutes: number;
  total_time_minutes: number;
  shelf_life_hours: number;
  storage_instructions: string;
  preparation_instructions: string;
  nutritional_info: any;
  allergen_warnings: string[];
  temperature_requirements: string;
  quality_standards: string;
  cost_per_unit: number;
  current_stock: number;
  is_active: boolean;
  requires_freshness_check: boolean;
  created_at: string;
  updated_at: string;
}

export interface PrepItemRecipe {
  id: number;
  quantity_required: number;
  unit: string;
  preparation_notes: string;
  order_in_recipe: number;
  is_primary_ingredient: boolean;
  cost_contribution: number;
  waste_percentage: number;
  material_id: number;
  material_name: string;
  material_code: string;
  base_unit: string;
  cost_per_unit: number;
  current_stock: number;
}

export interface MenuItemRecipe {
  id: number;
  quantity_required: number;
  unit: string;
  preparation_notes: string;
  order_in_recipe: number;
  is_primary_component: boolean;
  cost_contribution: number;
  raw_material_id?: number;
  prep_item_id?: number;
  material_name?: string;
  material_code?: string;
  material_unit?: string;
  material_cost?: number;
  material_stock?: number;
  prep_item_name?: string;
  prep_item_code?: string;
  prep_unit?: string;
  prep_cost?: number;
  prep_stock?: number;
}

export interface InventoryStatus {
  raw_materials: {
    total: number;
    critical: number;
    low: number;
    normal: number;
    items: Array<RawMaterial & { status: string }>;
  };
  prep_items: {
    total: number;
    out_of_stock: number;
    low: number;
    normal: number;
    items: Array<PrepItem & { status: string }>;
  };
  alerts: {
    critical_items: number;
    total_alerts: number;
  };
}

export interface InventoryAlert {
  type: "raw_material" | "prep_item";
  id: number;
  name: string;
  current_stock: number;
  minimum_stock?: number;
  reorder_point?: number;
  unit: string;
  shelf_life_hours?: number;
  alert_level: "out_of_stock" | "critical" | "low" | "normal";
  message: string;
}

export interface PrepItemProductionRequest {
  prep_item_id: number;
  quantity_produced: number;
  employee_id: number;
  location_id?: number;
}

export interface OrderItem {
  menu_item_id: number;
  quantity: number;
}

export interface OrderDepletionRequest {
  order_items: OrderItem[];
  transaction_id?: string;
}

export interface ProductionResult {
  production_log_id: number;
  batch_number: string;
  quantity_produced: number;
  total_cost: number;
  depletion_details: Array<{
    material_id: number;
    material_name: string;
    usage: number;
    unit: string;
    waste_percentage: number;
    cost: number;
    remaining_stock: number;
  }>;
  prep_item_name: string;
}

export interface OrderDepletionResult {
  prep_items_depleted: Array<{
    prep_item_id: number;
    prep_item_name: string;
    usage: number;
    unit: string;
    menu_item: string;
    quantity_ordered: number;
    remaining_stock: number;
  }>;
  raw_materials_depleted: Array<{
    material_id: number;
    material_name: string;
    usage: number;
    unit: string;
    menu_item: string;
    quantity_ordered: number;
    remaining_stock: number;
  }>;
  total_items_processed: number;
  transaction_id?: string;
}

export interface OrderSimulationResult {
  can_fulfill: boolean;
  prep_items_impact: Array<{
    prep_item_name: string;
    usage: number;
    current_stock: number;
    remaining_after: number;
    sufficient: boolean;
  }>;
  raw_materials_impact: Array<{
    material_name: string;
    usage: number;
    current_stock: number;
    remaining_after: number;
    sufficient: boolean;
  }>;
  insufficient_items: Array<{
    type: "prep_item" | "raw_material";
    name: string;
    required: number;
    available: number;
    deficit: number;
  }>;
}

class InventoryDepletionService {
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    try {
      const response = await fetch(`${getApiUrl()}${endpoint}`, {
        headers: {
          "Content-Type": "application/json",
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      return data.data || data;
    } catch (error) {
      logger.error(`API request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  // Raw Materials
  async getRawMaterials(category?: string, activeOnly: boolean = true): Promise<RawMaterial[]> {
    const params = new URLSearchParams();
    if (category) params.append("category", category);
    params.append("active_only", activeOnly.toString());
    
    const response = await this.makeRequest<{ data: RawMaterial[], count: number }>
      (`/api/operations/inventory/raw-materials?${params.toString()}`);
    return response.data;
  }

  async getRawMaterialCategories(): Promise<string[]> {
    const response = await this.makeRequest<{ data: string[] }>
      ("/api/operations/inventory/categories/raw-materials");
    return response.data;
  }

  async updateRawMaterialStock(
    materialId: number,
    newStock: number,
    reason: string = "manual_update"
  ): Promise<any> {
    return this.makeRequest(`/api/operations/inventory/raw-materials/${materialId}/stock`, {
      method: "PUT",
      body: JSON.stringify({ new_stock: newStock, reason }),
    });
  }

  // Prep Items
  async getPrepItems(category?: string, activeOnly: boolean = true): Promise<PrepItem[]> {
    const params = new URLSearchParams();
    if (category) params.append("category", category);
    params.append("active_only", activeOnly.toString());
    
    const response = await this.makeRequest<{ data: PrepItem[], count: number }>
      (`/api/operations/inventory/prep-items?${params.toString()}`);
    return response.data;
  }

  async getPrepItemCategories(): Promise<string[]> {
    const response = await this.makeRequest<{ data: string[] }>
      ("/api/operations/inventory/categories/prep-items");
    return response.data;
  }

  async getPrepItemRecipe(prepItemId: number): Promise<PrepItemRecipe[]> {
    const response = await this.makeRequest<{ data: PrepItemRecipe[] }>
      (`/api/operations/inventory/prep-items/${prepItemId}/recipe`);
    return response.data;
  }

  async updatePrepItemStock(
    prepItemId: number,
    newStock: number,
    reason: string = "manual_update"
  ): Promise<any> {
    return this.makeRequest(`/api/operations/inventory/prep-items/${prepItemId}/stock`, {
      method: "PUT",
      body: JSON.stringify({ new_stock: newStock, reason }),
    });
  }

  // Menu Items
  async getMenuItemRecipe(menuItemId: number): Promise<MenuItemRecipe[]> {
    const response = await this.makeRequest<{ data: MenuItemRecipe[] }>
      (`/api/operations/inventory/menu-items/${menuItemId}/recipe`);
    return response.data;
  }

  // Inventory Status and Alerts
  async getInventoryStatus(): Promise<InventoryStatus> {
    const response = await this.makeRequest<{ data: InventoryStatus }>
      ("/api/operations/inventory/status");
    return response.data;
  }

  async getLowStockAlerts(): Promise<{
    alerts: InventoryAlert[];
    count: number;
    critical_count: number;
  }> {
    const response = await this.makeRequest<{
      data: InventoryAlert[];
      count: number;
      critical_count: number;
    }>("/api/operations/inventory/alerts");
    
    return {
      alerts: response.data,
      count: response.count,
      critical_count: response.critical_count,
    };
  }

  // Production and Depletion Operations
  async producePrepItem(request: PrepItemProductionRequest): Promise<ProductionResult> {
    const response = await this.makeRequest<{ data: ProductionResult }>
      ("/api/operations/inventory/prep-items/produce", {
        method: "POST",
        body: JSON.stringify(request),
      });
    return response.data;
  }

  async processOrder(request: OrderDepletionRequest): Promise<OrderDepletionResult> {
    const response = await this.makeRequest<{ data: OrderDepletionResult }>
      ("/api/operations/inventory/orders/process", {
        method: "POST",
        body: JSON.stringify(request),
      });
    return response.data;
  }

  async simulateOrder(request: OrderDepletionRequest): Promise<OrderSimulationResult> {
    const response = await this.makeRequest<{ data: OrderSimulationResult }>
      ("/api/inventory/orders/simulate", {
        method: "POST",
        body: JSON.stringify(request),
      });
    return response.data;
  }

  // Utility methods for the frontend
  getStockStatus(currentStock: number, minimumStock: number, reorderPoint?: number): {
    status: "critical" | "low" | "normal" | "overstocked";
    color: "destructive" | "warning" | "default" | "success";
    percentage: number;
  } {
    const effectiveReorderPoint = reorderPoint || minimumStock * 1.5;
    
    if (currentStock <= minimumStock) {
      return { status: "critical", color: "destructive", percentage: 0 };
    } else if (currentStock <= effectiveReorderPoint) {
      return { status: "low", color: "warning", percentage: 25 };
    } else if (currentStock >= minimumStock * 3) {
      return { status: "overstocked", color: "success", percentage: 100 };
    } else {
      return { status: "normal", color: "default", percentage: 75 };
    }
  }

  formatStockDisplay(stock: number, unit: string): string {
    if (stock < 1 && unit === "kg") {
      return `${(stock * 1000).toFixed(0)}g`;
    } else if (stock < 1 && unit === "liters") {
      return `${(stock * 1000).toFixed(0)}ml`;
    }
    return `${stock.toFixed(stock < 10 ? 1 : 0)} ${unit}`;
  }

  calculateCostImpact(depletionResult: OrderDepletionResult): {
    totalCost: number;
    prepItemsCost: number;
    rawMaterialsCost: number;
  } {
    // This would need additional cost data from the API response
    // For now, return placeholder calculations
    return {
      totalCost: 0,
      prepItemsCost: 0,
      rawMaterialsCost: 0,
    };
  }

  generateRestockSuggestions(alerts: InventoryAlert[]): Array<{
    item: InventoryAlert;
    suggestedQuantity: number;
    priority: "high" | "medium" | "low";
  }> {
    return alerts.map(alert => {
      let priority: "high" | "medium" | "low" = "low";
      let suggestedQuantity = 0;

      if (alert.alert_level === "out_of_stock") {
        priority = "high";
        suggestedQuantity = alert.minimum_stock || 10;
      } else if (alert.alert_level === "critical") {
        priority = "high";
        suggestedQuantity = (alert.minimum_stock || 10) - alert.current_stock;
      } else if (alert.alert_level === "low") {
        priority = "medium";
        suggestedQuantity = (alert.reorder_point || alert.minimum_stock || 10) - alert.current_stock;
      }

      return {
        item: alert,
        suggestedQuantity: Math.max(suggestedQuantity, 0),
        priority,
      };
    });
  }
}

// Export singleton instance
export const inventoryDepletionService = new InventoryDepletionService();
export default inventoryDepletionService;
