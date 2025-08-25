/**
 * Prep Data Service for Prep Items and Inventory Management
 * 
 * This service provides methods to fetch data from JSON files
 * for the prep items functionality in the frontend.
 */

import logger from "@/components/utils/logger";

// Raw Materials
import rawMaterialsData from '../data/inventory/raw-materials.json';
import inventoryStatusData from '../data/inventory/status.json';

// Prep Items
import prepItemsData from '../data/prep/prep-items.json';
import prepRecipesData from '../data/prep/prep-recipes.json';
import productionLogData from '../data/prep/production-log.json';

// Menu Items
import menuItemsData from '../data/menu/menu-items.json';
import menuRecipesData from '../data/menu/menu-recipes.json';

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
  cooling_time_minutes: number;
  total_time_minutes: number;
  shelf_life_hours: number;
  storage_instructions: string;
  ingredient_cost: number;
  labor_cost: number;
  overhead_cost: number;
  total_cost: number;
  cost_per_portion: number;
  calories_per_portion: number;
  protein_per_portion: number;
  carbs_per_portion: number;
  fat_per_portion: number;
  allergens: string[];
  quality_standards: string;
  preparation_instructions: string;
  plating_notes: string;
  is_active: boolean;
  requires_freshness_check: boolean;
  created_at: string;
  updated_at: string;
}

export interface PrepRecipeIngredient {
  id: number;
  raw_material_id: number;
  material_name: string;
  material_code: string;
  quantity_required: number;
  unit: string;
  preparation_notes: string;
  order_in_recipe: number;
  is_primary_ingredient: boolean;
  cost_contribution: number;
  waste_percentage: number;
}

export interface PrepItemRecipe {
  id: number;
  prep_item_id: number;
  prep_item_name: string;
  ingredients: PrepRecipeIngredient[];
  total_ingredient_cost: number;
  total_yield: string;
  cost_per_kg?: number;
  cost_per_liter?: number;
  cost_per_piece?: number;
}

export interface MenuItem {
  id: number;
  item_name: string;
  item_code: string;
  description: string;
  category: string;
  subcategory: string;
  cuisine_type: string;
  dietary_tags: string[];
  base_price: number;
  cost_price: number;
  profit_margin: number;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  allergens: string[];
  prep_time_minutes: number;
  cook_time_minutes: number;
  is_available: boolean;
  is_popular: boolean;
  spice_level: number;
  created_at: string;
  updated_at: string;
}

export interface MenuItemComponent {
  id: number;
  type: string;
  prep_item_id?: number;
  raw_material_id?: number;
  component_name: string;
  quantity_required: number;
  unit: string;
  preparation_notes: string;
  order_in_recipe: number;
  is_primary_component: boolean;
  cost_contribution: number;
}

export interface MenuItemRecipe {
  id: number;
  menu_item_id: number;
  menu_item_name: string;
  components: MenuItemComponent[];
  total_cost: number;
  preparation_time_minutes: number;
  cooking_instructions: string;
  note?: string;
}

export interface ProductionLog {
  id: number;
  prep_item_id: number;
  prep_item_name: string;
  location_id: number;
  location_name: string;
  employee_id: number;
  employee_name: string;
  batch_number: string;
  quantity_produced: number;
  unit: string;
  production_date: string;
  start_time: string;
  end_time: string;
  actual_prep_time_minutes: number;
  estimated_prep_time_minutes: number;
  quality_rating: number;
  actual_ingredient_cost: number;
  actual_labor_cost: number;
  total_production_cost: number;
  expires_at: string;
  quantity_remaining: number;
  quantity_used: number;
  utilization_percentage: number;
  notes: string;
  created_at: string;
}

export interface InventoryAlert {
  type: string;
  message: string;
  priority: string;
  created_at: string;
}

export interface InventoryStatus {
  last_updated: string;
  summary: {
    total_materials: number;
    critical_count: number;
    low_count: number;
    normal_count: number;
    overstocked_count: number;
  };
  critical_items: any[];
  low_items: any[];
  normal_items: any[];
  overstocked_items: any[];
  alerts: InventoryAlert[];
  reorder_suggestions: any[];
}

class PrepDataService {
  private cache: Map<string, { data: any; timestamp: number }> = new Map();
  private cacheTimeout = 300000; // 5 minutes

  constructor() {
    logger.info('PrepDataService initialized with JSON data files', 'PrepDataService');
  }

  /**
   * Generic cache management
   */
  private getCachedData<T>(key: string): T | null {
    const cached = this.cache.get(key);
    if (cached && (Date.now() - cached.timestamp) < this.cacheTimeout) {
      return cached.data as T;
    }
    return null;
  }

  private setCachedData<T>(key: string, data: T): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  // ============================================================================
  // RAW MATERIALS
  // ============================================================================
  
  async getRawMaterials(): Promise<RawMaterial[]> {
    const cached = this.getCachedData<RawMaterial[]>('rawMaterials');
    if (cached) return cached;

    try {
      const materials = rawMaterialsData.raw_materials;
      this.setCachedData('rawMaterials', materials);
      logger.dataOperation('load', 'raw materials from JSON', 'PrepDataService', {
        count: materials.length
      });
      return materials;
    } catch (error) {
      logger.logError(error, 'loading raw materials', 'PrepDataService');
      return [];
    }
  }
  
  async getRawMaterialById(id: number): Promise<RawMaterial | null> {
    const materials = await this.getRawMaterials();
    return materials.find(m => m.id === id) || null;
  }
  
  async getRawMaterialsByCategory(category: string): Promise<RawMaterial[]> {
    const materials = await this.getRawMaterials();
    return materials.filter(m => 
      m.material_category.toLowerCase() === category.toLowerCase()
    );
  }
  
  async getRawMaterialCategories(): Promise<string[]> {
    const materials = await this.getRawMaterials();
    const categories = new Set(materials.map(m => m.material_category));
    return Array.from(categories);
  }
  
  // ============================================================================
  // PREP ITEMS
  // ============================================================================
  
  async getPrepItems(): Promise<PrepItem[]> {
    const cached = this.getCachedData<PrepItem[]>('prepItems');
    if (cached) return cached;

    try {
      const items = prepItemsData.prep_items;
      this.setCachedData('prepItems', items);
      logger.dataOperation('load', 'prep items from JSON', 'PrepDataService', {
        count: items.length
      });
      return items;
    } catch (error) {
      logger.logError(error, 'loading prep items', 'PrepDataService');
      return [];
    }
  }
  
  async getPrepItemById(id: number): Promise<PrepItem | null> {
    const items = await this.getPrepItems();
    return items.find(p => p.id === id) || null;
  }
  
  async getPrepItemsByCategory(category: string): Promise<PrepItem[]> {
    const items = await this.getPrepItems();
    return items.filter(p => 
      p.category.toLowerCase() === category.toLowerCase()
    );
  }
  
  async getPrepItemCategories(): Promise<string[]> {
    const items = await this.getPrepItems();
    const categories = new Set(items.map(p => p.category));
    return Array.from(categories);
  }
  
  async getActivePrepItems(): Promise<PrepItem[]> {
    const items = await this.getPrepItems();
    return items.filter(p => p.is_active);
  }
  
  // ============================================================================
  // PREP RECIPES
  // ============================================================================
  
  async getPrepItemRecipes(): Promise<PrepItemRecipe[]> {
    const cached = this.getCachedData<PrepItemRecipe[]>('prepRecipes');
    if (cached) return cached;

    try {
      const recipes = prepRecipesData.prep_item_recipes;
      this.setCachedData('prepRecipes', recipes);
      logger.dataOperation('load', 'prep recipes from JSON', 'PrepDataService', {
        count: recipes.length
      });
      return recipes;
    } catch (error) {
      logger.logError(error, 'loading prep recipes', 'PrepDataService');
      return [];
    }
  }
  
  async getPrepItemRecipe(prepItemId: number): Promise<PrepItemRecipe | null> {
    const recipes = await this.getPrepItemRecipes();
    return recipes.find(r => r.prep_item_id === prepItemId) || null;
  }
  
  async getPrepItemWithRecipe(prepItemId: number): Promise<{item: PrepItem, recipe: PrepItemRecipe} | null> {
    const [item, recipe] = await Promise.all([
      this.getPrepItemById(prepItemId),
      this.getPrepItemRecipe(prepItemId)
    ]);
    
    if (item && recipe) {
      return { item, recipe };
    }
    
    return null;
  }
  
  // ============================================================================
  // MENU ITEMS
  // ============================================================================
  
  async getMenuItems(): Promise<MenuItem[]> {
    const cached = this.getCachedData<MenuItem[]>('menuItems');
    if (cached) return cached;

    try {
      const items = menuItemsData.menu_items;
      this.setCachedData('menuItems', items);
      logger.dataOperation('load', 'menu items from JSON', 'PrepDataService', {
        count: items.length
      });
      return items;
    } catch (error) {
      logger.logError(error, 'loading menu items', 'PrepDataService');
      return [];
    }
  }
  
  async getMenuItemById(id: number): Promise<MenuItem | null> {
    const items = await this.getMenuItems();
    return items.find(m => m.id === id) || null;
  }
  
  async getMenuItemsByCategory(category: string): Promise<MenuItem[]> {
    const items = await this.getMenuItems();
    return items.filter(m => 
      m.category.toLowerCase() === category.toLowerCase()
    );
  }
  
  async getAvailableMenuItems(): Promise<MenuItem[]> {
    const items = await this.getMenuItems();
    return items.filter(m => m.is_available);
  }
  
  async getMenuItemRecipes(): Promise<MenuItemRecipe[]> {
    const cached = this.getCachedData<MenuItemRecipe[]>('menuRecipes');
    if (cached) return cached;

    try {
      const recipes = menuRecipesData.menu_item_recipes;
      this.setCachedData('menuRecipes', recipes);
      logger.dataOperation('load', 'menu recipes from JSON', 'PrepDataService', {
        count: recipes.length
      });
      return recipes;
    } catch (error) {
      logger.logError(error, 'loading menu recipes', 'PrepDataService');
      return [];
    }
  }
  
  async getMenuItemRecipe(menuItemId: number): Promise<MenuItemRecipe | null> {
    const recipes = await this.getMenuItemRecipes();
    return recipes.find(r => r.menu_item_id === menuItemId) || null;
  }
  
  // ============================================================================
  // PRODUCTION LOG
  // ============================================================================
  
  async getProductionLog(): Promise<ProductionLog[]> {
    const cached = this.getCachedData<ProductionLog[]>('productionLog');
    if (cached) return cached;

    try {
      const logs = productionLogData.prep_production_log;
      this.setCachedData('productionLog', logs);
      logger.dataOperation('load', 'production log from JSON', 'PrepDataService', {
        count: logs.length
      });
      return logs;
    } catch (error) {
      logger.logError(error, 'loading production log', 'PrepDataService');
      return [];
    }
  }
  
  async getProductionLogByPrepItem(prepItemId: number): Promise<ProductionLog[]> {
    const logs = await this.getProductionLog();
    return logs.filter(log => log.prep_item_id === prepItemId);
  }
  
  async getRecentProduction(days: number = 7): Promise<ProductionLog[]> {
    const logs = await this.getProductionLog();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return logs.filter(log => {
      const logDate = new Date(log.production_date);
      return logDate >= cutoffDate;
    });
  }
  
  async getTodaysProduction(): Promise<ProductionLog[]> {
    const logs = await this.getProductionLog();
    const today = new Date().toISOString().split('T')[0];
    return logs.filter(log => log.production_date === today);
  }
  
  // ============================================================================
  // INVENTORY STATUS
  // ============================================================================
  
  async getInventoryStatus(): Promise<InventoryStatus> {
    const cached = this.getCachedData<InventoryStatus>('inventoryStatus');
    if (cached) return cached;

    try {
      const status = inventoryStatusData.inventory_status;
      this.setCachedData('inventoryStatus', status);
      logger.dataOperation('load', 'inventory status from JSON', 'PrepDataService', {
        alerts: status.alerts.length,
        criticalItems: status.critical_items.length
      });
      return status;
    } catch (error) {
      logger.logError(error, 'loading inventory status', 'PrepDataService');
      return {
        last_updated: new Date().toISOString(),
        summary: { total_materials: 0, critical_count: 0, low_count: 0, normal_count: 0, overstocked_count: 0 },
        critical_items: [],
        low_items: [],
        normal_items: [],
        overstocked_items: [],
        alerts: [],
        reorder_suggestions: []
      };
    }
  }
  
  async getCriticalInventoryItems(): Promise<any[]> {
    const status = await this.getInventoryStatus();
    return status.critical_items;
  }
  
  async getLowInventoryItems(): Promise<any[]> {
    const status = await this.getInventoryStatus();
    return status.low_items;
  }
  
  async getInventoryAlerts(): Promise<InventoryAlert[]> {
    const status = await this.getInventoryStatus();
    return status.alerts;
  }
  
  async getReorderSuggestions(): Promise<any[]> {
    const status = await this.getInventoryStatus();
    return status.reorder_suggestions;
  }
  
  // ============================================================================
  // ANALYTICS AND CALCULATIONS
  // ============================================================================
  
  async calculateMenuItemCost(menuItemId: number): Promise<number> {
    try {
      const recipe = await this.getMenuItemRecipe(menuItemId);
      if (!recipe) {
        logger.warn(`No recipe found for menu item ${menuItemId}`, 'PrepDataService');
        return 0;
      }
      
      let totalCost = 0;
      
      for (const component of recipe.components) {
        totalCost += component.cost_contribution;
      }
      
      logger.debug(`Calculated cost for menu item ${menuItemId}: ${totalCost}`, 'PrepDataService');
      return totalCost;
    } catch (error) {
      logger.logError(error, `calculating cost for menu item ${menuItemId}`, 'PrepDataService');
      return 0;
    }
  }
  
  async calculatePrepItemUtilization(prepItemId: number): Promise<{
    total_produced: number;
    total_used: number;
    total_remaining: number;
    utilization_rate: number;
  }> {
    try {
      const logs = await this.getProductionLogByPrepItem(prepItemId);
      
      const total_produced = logs.reduce((sum, log) => sum + log.quantity_produced, 0);
      const total_used = logs.reduce((sum, log) => sum + log.quantity_used, 0);
      const total_remaining = logs.reduce((sum, log) => sum + log.quantity_remaining, 0);
      const utilization_rate = total_produced > 0 ? (total_used / total_produced) * 100 : 0;
      
      return {
        total_produced,
        total_used,
        total_remaining,
        utilization_rate
      };
    } catch (error) {
      logger.logError(error, `calculating utilization for prep item ${prepItemId}`, 'PrepDataService');
      return { total_produced: 0, total_used: 0, total_remaining: 0, utilization_rate: 0 };
    }
  }
  
  async getExpiringPrepItems(hours: number = 24): Promise<ProductionLog[]> {
    try {
      const logs = await this.getProductionLog();
      const cutoffTime = new Date();
      cutoffTime.setHours(cutoffTime.getHours() + hours);
      
      return logs.filter(log => {
        const expiryTime = new Date(log.expires_at);
        return expiryTime <= cutoffTime && log.quantity_remaining > 0;
      });
    } catch (error) {
      logger.logError(error, 'getting expiring prep items', 'PrepDataService');
      return [];
    }
  }
  
  async getPrepItemEfficiency(): Promise<{
    prep_item_name: string;
    average_time_variance: number;
    average_quality_rating: number;
    total_batches: number;
  }[]> {
    try {
      const logs = await this.getProductionLog();
      const itemStats = new Map();
      
      logs.forEach(log => {
        const key = log.prep_item_name;
        if (!itemStats.has(key)) {
          itemStats.set(key, {
            prep_item_name: key,
            time_variances: [],
            quality_ratings: [],
            batch_count: 0
          });
        }
        
        const stats = itemStats.get(key);
        const timeVariance = log.actual_prep_time_minutes - log.estimated_prep_time_minutes;
        stats.time_variances.push(timeVariance);
        stats.quality_ratings.push(log.quality_rating);
        stats.batch_count++;
      });
      
      return Array.from(itemStats.values()).map(stats => ({
        prep_item_name: stats.prep_item_name,
        average_time_variance: stats.time_variances.reduce((a: number, b: number) => a + b, 0) / stats.time_variances.length,
        average_quality_rating: stats.quality_ratings.reduce((a: number, b: number) => a + b, 0) / stats.quality_ratings.length,
        total_batches: stats.batch_count
      }));
    } catch (error) {
      logger.logError(error, 'calculating prep item efficiency', 'PrepDataService');
      return [];
    }
  }

  /**
   * Get comprehensive prep dashboard data
   */
  async getPrepDashboardData(): Promise<{
    activeItems: PrepItem[];
    todaysProduction: ProductionLog[];
    expiringItems: ProductionLog[];
    inventoryAlerts: InventoryAlert[];
    criticalMaterials: any[];
    efficiency: any[];
  }> {
    try {
      const [
        activeItems,
        todaysProduction,
        expiringItems,
        inventoryAlerts,
        criticalMaterials,
        efficiency
      ] = await Promise.all([
        this.getActivePrepItems(),
        this.getTodaysProduction(),
        this.getExpiringPrepItems(24),
        this.getInventoryAlerts(),
        this.getCriticalInventoryItems(),
        this.getPrepItemEfficiency()
      ]);

      logger.dataOperation('load', 'prep dashboard data', 'PrepDataService', {
        activeItems: activeItems.length,
        todaysProduction: todaysProduction.length,
        expiringItems: expiringItems.length,
        alerts: inventoryAlerts.length
      });

      return {
        activeItems,
        todaysProduction,
        expiringItems,
        inventoryAlerts,
        criticalMaterials,
        efficiency
      };
    } catch (error) {
      logger.logError(error, 'loading prep dashboard data', 'PrepDataService');
      return {
        activeItems: [],
        todaysProduction: [],
        expiringItems: [],
        inventoryAlerts: [],
        criticalMaterials: [],
        efficiency: []
      };
    }
  }

  /**
   * Clear cache to force reload
   */
  clearCache(): void {
    this.cache.clear();
    logger.debug('Prep data cache cleared', 'PrepDataService');
  }
}

// Export singleton instance
export const prepDataService = new PrepDataService();
export default prepDataService;
