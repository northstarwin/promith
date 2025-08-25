import { 
  RawMaterial, 
  PrepItem, 
  StockBatch, 
  InventoryOptions, 
  InventoryStats, 
  StockStatusInfo,
  InventoryFilters,
  SortOptions,
  WasteLogEntry
} from '@/types/inventory';

class MockInventoryService {
  private rawMaterials: RawMaterial[] = [];
  private prepItems: PrepItem[] = [];
  private stockBatches: StockBatch[] = [];
  private wasteLog: WasteLogEntry[] = [];

  constructor() {
    this.initializeMockData();
  }

  private initializeMockData() {
    // Initialize raw materials
    this.rawMaterials = this.createMockRawMaterials();
    // Initialize prep items
    this.prepItems = this.createMockPrepItems();
    // Initialize stock batches
    this.stockBatches = this.createMockStockBatches();
  }

  private createMockRawMaterials(): RawMaterial[] {
    const materials: Omit<RawMaterial, 'total_value' | 'stock_status'>[] = [
      {
        item_id: 'RM001',
        item_name: 'Tomatoes',
        item_number: 'TOM001',
        category: 'Vegetables',
        current_stock: 25,
        unit: 'kg',
        minimum_threshold: 10,
        maximum_capacity: 100,
        cost_per_unit: 3.20,
        vat_rate: 20,
        supplier: 'Fresh Farm Co',
        supplier_contact: '+44 123 456 789',
        location: 'Cold Storage A',
        expiry_date: '2025-08-30T23:59:59Z',
        created_at: '2025-08-01T00:00:00Z',
        updated_at: '2025-08-24T10:30:00Z',
        last_restocked: '2025-08-20T14:00:00Z'
      },
      {
        item_id: 'RM002',
        item_name: 'Chicken Breast',
        item_number: 'CHK001',
        category: 'Meat',
        current_stock: 8,
        unit: 'kg',
        minimum_threshold: 15,
        maximum_capacity: 50,
        cost_per_unit: 8.75,
        vat_rate: 20,
        supplier: 'Premium Meats Ltd',
        supplier_contact: '+44 987 654 321',
        location: 'Freezer A',
        expiry_date: '2025-09-15T23:59:59Z',
        created_at: '2025-07-15T00:00:00Z',
        updated_at: '2025-08-24T09:15:00Z',
        last_restocked: '2025-08-22T11:30:00Z'
      },
      {
        item_id: 'RM003',
        item_name: 'Olive Oil',
        item_number: 'OIL001',
        category: 'Cooking Oils',
        current_stock: 12,
        unit: 'L',
        minimum_threshold: 5,
        maximum_capacity: 30,
        cost_per_unit: 12.50,
        vat_rate: 20,
        supplier: 'Mediterranean Imports',
        supplier_contact: '+44 555 123 456',
        location: 'Pantry A',
        created_at: '2025-07-01T00:00:00Z',
        updated_at: '2025-08-24T08:45:00Z',
        last_restocked: '2025-08-15T16:20:00Z'
      },
      {
        item_id: 'RM004',
        item_name: 'Garlic',
        item_number: 'GAR001',
        category: 'Vegetables',
        current_stock: 3,
        unit: 'kg',
        minimum_threshold: 5,
        maximum_capacity: 20,
        cost_per_unit: 4.50,
        vat_rate: 20,
        supplier: 'Fresh Farm Co',
        supplier_contact: '+44 123 456 789',
        location: 'Dry Storage',
        expiry_date: '2025-09-10T23:59:59Z',
        created_at: '2025-07-20T00:00:00Z',
        updated_at: '2025-08-24T12:10:00Z',
        last_restocked: '2025-08-18T10:45:00Z'
      },
      {
        item_id: 'RM005',
        item_name: 'Italian Herbs',
        item_number: 'HERB001',
        category: 'Spices',
        current_stock: 800,
        unit: 'g',
        minimum_threshold: 200,
        maximum_capacity: 2000,
        cost_per_unit: 0.05,
        vat_rate: 20,
        supplier: 'Spice World',
        supplier_contact: '+44 777 888 999',
        location: 'Spice Rack',
        expiry_date: '2026-06-30T23:59:59Z',
        created_at: '2025-06-01T00:00:00Z',
        updated_at: '2025-08-24T07:30:00Z',
        last_restocked: '2025-08-10T13:15:00Z'
      },
      {
        item_id: 'RM006',
        item_name: 'Butter',
        item_number: 'BTR001',
        category: 'Dairy',
        current_stock: 5000,
        unit: 'g',
        minimum_threshold: 1000,
        maximum_capacity: 10000,
        cost_per_unit: 0.008,
        vat_rate: 20,
        supplier: 'Dairy Fresh Co',
        supplier_contact: '+44 111 222 333',
        location: 'Refrigerator A',
        expiry_date: '2025-09-05T23:59:59Z',
        created_at: '2025-07-10T00:00:00Z',
        updated_at: '2025-08-24T11:20:00Z',
        last_restocked: '2025-08-21T09:30:00Z'
      },
      {
        item_id: 'RM007',
        item_name: 'Fresh Basil',
        item_number: 'BAS001',
        category: 'Herbs',
        current_stock: 150,
        unit: 'g',
        minimum_threshold: 100,
        maximum_capacity: 500,
        cost_per_unit: 0.15,
        vat_rate: 20,
        supplier: 'Fresh Farm Co',
        supplier_contact: '+44 123 456 789',
        location: 'Herb Cooler',
        expiry_date: '2025-08-27T23:59:59Z',
        created_at: '2025-08-20T00:00:00Z',
        updated_at: '2025-08-24T06:45:00Z',
        last_restocked: '2025-08-23T14:00:00Z'
      },
      {
        item_id: 'RM008',
        item_name: 'Onions',
        item_number: 'ONI001',
        category: 'Vegetables',
        current_stock: 45,
        unit: 'kg',
        minimum_threshold: 20,
        maximum_capacity: 100,
        cost_per_unit: 2.80,
        vat_rate: 20,
        supplier: 'Fresh Farm Co',
        supplier_contact: '+44 123 456 789',
        location: 'Dry Storage',
        expiry_date: '2025-09-20T23:59:59Z',
        created_at: '2025-07-25T00:00:00Z',
        updated_at: '2025-08-24T13:00:00Z',
        last_restocked: '2025-08-19T12:15:00Z'
      },
      {
        item_id: 'RM009',
        item_name: 'Pasta',
        item_number: 'PST001',
        category: 'Grains',
        current_stock: 20,
        unit: 'kg',
        minimum_threshold: 15,
        maximum_capacity: 80,
        cost_per_unit: 3.20,
        vat_rate: 20,
        supplier: 'Italian Imports',
        supplier_contact: '+44 444 555 666',
        location: 'Dry Storage',
        expiry_date: '2026-02-28T23:59:59Z',
        created_at: '2025-06-15T00:00:00Z',
        updated_at: '2025-08-24T14:30:00Z',
        last_restocked: '2025-08-12T08:00:00Z'
      },
      {
        item_id: 'RM010',
        item_name: 'Sea Salt',
        item_number: 'SALT001',
        category: 'Seasonings',
        current_stock: 2500,
        unit: 'g',
        minimum_threshold: 500,
        maximum_capacity: 5000,
        cost_per_unit: 0.002,
        vat_rate: 20,
        supplier: 'Spice World',
        supplier_contact: '+44 777 888 999',
        location: 'Spice Rack',
        created_at: '2025-05-01T00:00:00Z',
        updated_at: '2025-08-24T15:45:00Z',
        last_restocked: '2025-07-30T11:00:00Z'
      }
    ];

    return materials.map(material => ({
      ...material,
      total_value: material.current_stock * material.cost_per_unit,
      stock_status: this.calculateStockStatus(material.current_stock, material.minimum_threshold, material.maximum_capacity)
    }));
  }

  private createMockPrepItems(): PrepItem[] {
    const items: Omit<PrepItem, 'total_value' | 'stock_status'>[] = [
      {
        item_id: 'PI001',
        item_name: 'Garlic Bread',
        item_number: 'GB001',
        category: 'Bakery',
        current_stock: 15,
        unit: 'pieces',
        minimum_threshold: 20,
        maximum_capacity: 100,
        prep_time_minutes: 15,
        shelf_life_hours: 4,
        location: 'Hot Hold',
        cost_per_unit: 2.50,
        created_at: '2025-08-01T00:00:00Z',
        updated_at: '2025-08-24T10:30:00Z',
        last_prepared: '2025-08-24T08:00:00Z'
      },
      {
        item_id: 'PI002',
        item_name: 'Herb Butter',
        item_number: 'HB001',
        category: 'Condiments',
        current_stock: 800,
        unit: 'g',
        minimum_threshold: 500,
        maximum_capacity: 2000,
        prep_time_minutes: 10,
        shelf_life_hours: 72,
        location: 'Refrigerator B',
        cost_per_unit: 0.02,
        created_at: '2025-08-05T00:00:00Z',
        updated_at: '2025-08-24T09:15:00Z',
        last_prepared: '2025-08-23T16:30:00Z'
      },
      {
        item_id: 'PI003',
        item_name: 'Diced Vegetables Mix',
        item_number: 'VEG001',
        category: 'Prep Vegetables',
        current_stock: 5,
        unit: 'kg',
        minimum_threshold: 8,
        maximum_capacity: 25,
        prep_time_minutes: 45,
        shelf_life_hours: 24,
        location: 'Cold Storage B',
        cost_per_unit: 8.00,
        created_at: '2025-08-10T00:00:00Z',
        updated_at: '2025-08-24T11:45:00Z',
        last_prepared: '2025-08-24T06:00:00Z'
      },
      {
        item_id: 'PI004',
        item_name: 'Marinated Chicken',
        item_number: 'MC001',
        category: 'Meat Prep',
        current_stock: 3,
        unit: 'kg',
        minimum_threshold: 5,
        maximum_capacity: 20,
        prep_time_minutes: 60,
        shelf_life_hours: 48,
        location: 'Refrigerator C',
        cost_per_unit: 12.50,
        created_at: '2025-08-12T00:00:00Z',
        updated_at: '2025-08-24T12:20:00Z',
        last_prepared: '2025-08-23T14:00:00Z'
      },
      {
        item_id: 'PI005',
        item_name: 'Pizza Dough',
        item_number: 'PD001',
        category: 'Dough',
        current_stock: 12,
        unit: 'pieces',
        minimum_threshold: 10,
        maximum_capacity: 50,
        prep_time_minutes: 30,
        shelf_life_hours: 24,
        location: 'Dough Cooler',
        cost_per_unit: 1.80,
        created_at: '2025-08-08T00:00:00Z',
        updated_at: '2025-08-24T07:30:00Z',
        last_prepared: '2025-08-24T05:00:00Z'
      },
      {
        item_id: 'PI006',
        item_name: 'Caesar Salad Mix',
        item_number: 'CS001',
        category: 'Salads',
        current_stock: 8,
        unit: 'portions',
        minimum_threshold: 15,
        maximum_capacity: 40,
        prep_time_minutes: 20,
        shelf_life_hours: 12,
        location: 'Salad Station',
        cost_per_unit: 4.20,
        created_at: '2025-08-15T00:00:00Z',
        updated_at: '2025-08-24T13:10:00Z',
        last_prepared: '2025-08-24T10:00:00Z'
      }
    ];

    return items.map(item => ({
      ...item,
      total_value: item.current_stock * item.cost_per_unit,
      stock_status: this.calculateStockStatus(item.current_stock, item.minimum_threshold, item.maximum_capacity)
    }));
  }

  private createMockStockBatches(): StockBatch[] {
    return [
      // Tomatoes batches
      {
        batch_id: 'B001',
        item_id: 'RM001',
        item_number: 'TOM001-A',
        location: 'Cold Storage A',
        cost_per_unit: 3.20,
        stock_quantity: 15,
        supplier_name: 'Fresh Farm Co',
        expiry_date: '2025-08-30T23:59:59Z',
        vat_rate: 20,
        received_date: '2025-08-20T14:00:00Z',
        batch_value: 48.00
      },
      {
        batch_id: 'B002',
        item_id: 'RM001',
        item_number: 'TOM001-B',
        location: 'Cold Storage A',
        cost_per_unit: 3.50,
        stock_quantity: 10,
        supplier_name: 'Local Growers',
        expiry_date: '2025-09-02T23:59:59Z',
        vat_rate: 20,
        received_date: '2025-08-22T09:30:00Z',
        batch_value: 35.00
      },
      // Chicken batches
      {
        batch_id: 'B003',
        item_id: 'RM002',
        item_number: 'CHK001-A',
        location: 'Freezer A',
        cost_per_unit: 8.75,
        stock_quantity: 8,
        supplier_name: 'Premium Meats Ltd',
        expiry_date: '2025-09-15T23:59:59Z',
        vat_rate: 20,
        received_date: '2025-08-22T11:30:00Z',
        batch_value: 70.00
      },
      // Olive Oil batches
      {
        batch_id: 'B004',
        item_id: 'RM003',
        item_number: 'OIL001-A',
        location: 'Pantry A',
        cost_per_unit: 12.50,
        stock_quantity: 7,
        supplier_name: 'Mediterranean Imports',
        vat_rate: 20,
        received_date: '2025-08-15T16:20:00Z',
        batch_value: 87.50
      },
      {
        batch_id: 'B005',
        item_id: 'RM003',
        item_number: 'OIL001-B',
        location: 'Pantry A',
        cost_per_unit: 11.80,
        stock_quantity: 5,
        supplier_name: 'Mediterranean Imports',
        vat_rate: 20,
        received_date: '2025-08-10T14:00:00Z',
        batch_value: 59.00
      },
      // Butter batches
      {
        batch_id: 'B006',
        item_id: 'RM006',
        item_number: 'BTR001',
        location: 'Refrigerator A',
        cost_per_unit: 0.008,
        stock_quantity: 2500,
        supplier_name: 'Dairy Fresh Co',
        expiry_date: '2025-09-05T23:59:59Z',
        vat_rate: 20,
        received_date: '2025-08-21T09:30:00Z',
        batch_value: 20.00
      },
      {
        batch_id: 'B007',
        item_id: 'RM006',
        item_number: 'BTR002',
        location: 'Refrigerator A',
        cost_per_unit: 0.007,
        stock_quantity: 2500,
        supplier_name: 'Premium Dairy Ltd',
        expiry_date: '2025-09-08T23:59:59Z',
        vat_rate: 20,
        received_date: '2025-08-23T14:15:00Z',
        batch_value: 17.50
      },
      // Garlic batches  
      {
        batch_id: 'B008',
        item_id: 'RM004',
        item_number: 'GAR001-A',
        location: 'Dry Storage',
        cost_per_unit: 4.50,
        stock_quantity: 2,
        supplier_name: 'Fresh Farm Co',
        expiry_date: '2025-09-10T23:59:59Z',
        vat_rate: 20,
        received_date: '2025-08-18T10:45:00Z',
        batch_value: 9.00
      },
      {
        batch_id: 'B009',
        item_id: 'RM004',
        item_number: 'GAR001-B',
        location: 'Dry Storage',
        cost_per_unit: 4.20,
        stock_quantity: 1,
        supplier_name: 'Organic Gardens',
        expiry_date: '2025-09-15T23:59:59Z',
        vat_rate: 20,
        received_date: '2025-08-20T15:30:00Z',
        batch_value: 4.20
      }
    ];
  }

  private calculateStockStatus(current: number, min: number, max: number): 'critical' | 'low' | 'normal' | 'overstocked' {
    if (current <= min * 0.5) return 'critical';
    if (current <= min) return 'low';
    if (current >= max * 0.9) return 'overstocked';
    return 'normal';
  }

  // Public methods
  public async getRawMaterials(): Promise<RawMaterial[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    return [...this.rawMaterials];
  }

  public async getPrepItems(): Promise<PrepItem[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return [...this.prepItems];
  }

  public async getStockBatches(itemId?: string): Promise<StockBatch[]> {
    await new Promise(resolve => setTimeout(resolve, 300));
    if (itemId) {
      return this.stockBatches.filter(batch => batch.item_id === itemId);
    }
    return [...this.stockBatches];
  }

  public async getRawMaterialById(itemId: string): Promise<RawMaterial> {
    await new Promise(resolve => setTimeout(resolve, 200));
    const material = this.rawMaterials.find(material => material.item_id === itemId);
    if (!material) {
      throw new Error(`Raw material with ID ${itemId} not found`);
    }
    return { ...material };
  }

  public async addRawMaterial(material: Omit<RawMaterial, 'item_id' | 'total_value' | 'stock_status' | 'created_at' | 'updated_at'>): Promise<RawMaterial> {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const newMaterial: RawMaterial = {
      ...material,
      item_id: `RM${String(this.rawMaterials.length + 1).padStart(3, '0')}`,
      total_value: material.current_stock * material.cost_per_unit,
      stock_status: this.calculateStockStatus(material.current_stock, material.minimum_threshold, material.maximum_capacity),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    this.rawMaterials.push(newMaterial);
    return newMaterial;
  }

  public async addRawMaterialFromForm(formData: import('../types/inventory').RawMaterialFormData): Promise<RawMaterial> {
    const material: Omit<RawMaterial, 'item_id' | 'total_value' | 'stock_status' | 'created_at' | 'updated_at'> = {
      item_name: formData.item_name,
      item_number: formData.item_number,
      category: formData.category,
      current_stock: parseFloat(formData.current_stock) || 0,
      unit: formData.unit,
      minimum_threshold: parseFloat(formData.minimum_threshold) || 0,
      maximum_capacity: parseFloat(formData.maximum_capacity) || 100,
      cost_per_unit: parseFloat(formData.cost_per_unit),
      vat_rate: parseFloat(formData.vat_rate) || 20,
      supplier: formData.supplier,
      supplier_contact: formData.supplier_contact,
      location: formData.location,
      expiry_date: formData.expiry_date || undefined
    };
    
    return this.addRawMaterial(material);
  }

  public async addPrepItem(item: Omit<PrepItem, 'item_id' | 'total_value' | 'stock_status' | 'created_at' | 'updated_at'>): Promise<PrepItem> {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const newItem: PrepItem = {
      ...item,
      item_id: `PI${String(this.prepItems.length + 1).padStart(3, '0')}`,
      total_value: item.current_stock * item.cost_per_unit,
      stock_status: this.calculateStockStatus(item.current_stock, item.minimum_threshold, item.maximum_capacity),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    this.prepItems.push(newItem);
    return newItem;
  }

  public async addPrepItemFromForm(formData: import('../types/inventory').PrepItemFormData): Promise<PrepItem> {
    const item: Omit<PrepItem, 'item_id' | 'total_value' | 'stock_status' | 'created_at' | 'updated_at'> = {
      item_name: formData.item_name,
      item_number: formData.item_number,
      category: formData.category,
      current_stock: parseFloat(formData.current_stock) || 0,
      unit: formData.unit,
      minimum_threshold: parseFloat(formData.minimum_threshold) || 0,
      maximum_capacity: parseFloat(formData.maximum_capacity) || 100,
      cost_per_unit: parseFloat(formData.cost_per_unit),
      prep_time_minutes: parseFloat(formData.prep_time_minutes),
      shelf_life_hours: parseFloat(formData.shelf_life_hours) || 24,
      location: formData.location,
      recipe: [] // Empty recipe array for now
    };
    
    return this.addPrepItem(item);
  }

  public async updateStock(itemId: string, newStock: number, itemType: 'raw_material' | 'prep_item'): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (itemType === 'raw_material') {
      const index = this.rawMaterials.findIndex(item => item.item_id === itemId);
      if (index !== -1) {
        this.rawMaterials[index] = {
          ...this.rawMaterials[index],
          current_stock: newStock,
          total_value: newStock * this.rawMaterials[index].cost_per_unit,
          stock_status: this.calculateStockStatus(newStock, this.rawMaterials[index].minimum_threshold, this.rawMaterials[index].maximum_capacity),
          updated_at: new Date().toISOString()
        };
      }
    } else {
      const index = this.prepItems.findIndex(item => item.item_id === itemId);
      if (index !== -1) {
        this.prepItems[index] = {
          ...this.prepItems[index],
          current_stock: newStock,
          total_value: newStock * this.prepItems[index].cost_per_unit,
          stock_status: this.calculateStockStatus(newStock, this.prepItems[index].minimum_threshold, this.prepItems[index].maximum_capacity),
          updated_at: new Date().toISOString()
        };
      }
    }
  }

  public getInventoryOptions(): InventoryOptions {
    return {
      categories: {
        raw_materials: ['Vegetables', 'Meat', 'Dairy', 'Spices', 'Herbs', 'Cooking Oils', 'Grains', 'Seasonings'],
        prep_items: ['Bakery', 'Condiments', 'Prep Vegetables', 'Meat Prep', 'Dough', 'Salads', 'Sauces']
      },
      units: ['kg', 'g', 'L', 'ml', 'pieces', 'portions', 'bottles', 'cans'],
      suppliers: ['Fresh Farm Co', 'Premium Meats Ltd', 'Mediterranean Imports', 'Dairy Fresh Co', 'Spice World', 'Italian Imports', 'Local Growers'],
      locations: ['Cold Storage A', 'Cold Storage B', 'Freezer A', 'Freezer B', 'Dry Storage', 'Pantry A', 'Refrigerator A', 'Refrigerator B', 'Refrigerator C', 'Spice Rack', 'Herb Cooler', 'Hot Hold', 'Dough Cooler', 'Salad Station'],
      vatRates: [
        { value: 0, label: '0%' },
        { value: 5, label: '5%' },
        { value: 20, label: '20%' }
      ]
    };
  }

  public getStockStatusInfo(current: number, min: number, max: number): StockStatusInfo {
    const status = this.calculateStockStatus(current, min, max);
    const percentage = Math.round((current / max) * 100);
    
    const statusMap = {
      critical: { color: 'destructive' as const, message: 'Critical - Immediate restock needed' },
      low: { color: 'warning' as const, message: 'Low stock - Reorder soon' },
      normal: { color: 'default' as const, message: 'Normal stock levels' },
      overstocked: { color: 'success' as const, message: 'Overstocked - Consider reducing orders' }
    };
    
    return {
      status,
      ...statusMap[status],
      percentage
    };
  }

  public getInventoryStats(): InventoryStats {
    const allItems = [...this.rawMaterials, ...this.prepItems];
    const totalValue = allItems.reduce((sum, item) => sum + item.total_value, 0);
    
    const stats = {
      totalItems: allItems.length,
      totalValue,
      lowStockItems: allItems.filter(item => item.stock_status === 'low').length,
      criticalItems: allItems.filter(item => item.stock_status === 'critical').length,
      expiringItems: this.rawMaterials.filter(item => {
        if (!item.expiry_date) return false;
        const expiryDate = new Date(item.expiry_date);
        const today = new Date();
        const daysUntilExpiry = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        return daysUntilExpiry <= 7;
      }).length,
      categories: [] as { name: string; count: number; value: number }[]
    };
    
    // Calculate category stats
    const categoryMap = new Map<string, { count: number; value: number }>();
    allItems.forEach(item => {
      const existing = categoryMap.get(item.category) || { count: 0, value: 0 };
      categoryMap.set(item.category, {
        count: existing.count + 1,
        value: existing.value + item.total_value
      });
    });
    
    stats.categories = Array.from(categoryMap.entries()).map(([name, data]) => ({
      name,
      ...data
    }));
    
    return stats;
  }

  // Update methods
  public async updateRawMaterial(
    itemId: string, 
    updateData: Partial<Omit<RawMaterial, 'item_id' | 'total_value' | 'stock_status' | 'created_at'>>
  ): Promise<RawMaterial> {
    const materialIndex = this.rawMaterials.findIndex(m => m.item_id === itemId);
    if (materialIndex === -1) {
      throw new Error(`Raw material with ID ${itemId} not found`);
    }

    const existingMaterial = this.rawMaterials[materialIndex];
    const updatedMaterial = {
      ...existingMaterial,
      ...updateData,
      updated_at: new Date().toISOString()
    };

    // Recalculate computed fields
    updatedMaterial.total_value = updatedMaterial.current_stock * updatedMaterial.cost_per_unit;
    updatedMaterial.stock_status = this.calculateStockStatus(
      updatedMaterial.current_stock,
      updatedMaterial.minimum_threshold,
      updatedMaterial.maximum_capacity
    );

    this.rawMaterials[materialIndex] = updatedMaterial;
    return updatedMaterial;
  }

  public async updatePrepItem(
    itemId: string,
    updateData: Partial<Omit<PrepItem, 'item_id' | 'total_value' | 'stock_status' | 'created_at'>>
  ): Promise<PrepItem> {
    const itemIndex = this.prepItems.findIndex(i => i.item_id === itemId);
    if (itemIndex === -1) {
      throw new Error(`Prep item with ID ${itemId} not found`);
    }

    const existingItem = this.prepItems[itemIndex];
    const updatedItem = {
      ...existingItem,
      ...updateData,
      updated_at: new Date().toISOString()
    };

    // Recalculate computed fields
    updatedItem.total_value = updatedItem.current_stock * updatedItem.cost_per_unit;
    updatedItem.stock_status = this.calculateStockStatus(
      updatedItem.current_stock,
      updatedItem.minimum_threshold,
      updatedItem.maximum_capacity
    );

    this.prepItems[itemIndex] = updatedItem;
    return updatedItem;
  }

  // Update stock batch and recalculate main material stock
  async updateStockBatch(batchId: string, newStockQuantity: number): Promise<StockBatch> {
    const batchIndex = this.stockBatches.findIndex(batch => batch.batch_id === batchId);
    if (batchIndex === -1) {
      throw new Error(`Stock batch with ID ${batchId} not found`);
    }

    const batch = this.stockBatches[batchIndex];
    
    // Update the batch
    const updatedBatch = {
      ...batch,
      stock_quantity: newStockQuantity,
      batch_value: newStockQuantity * batch.cost_per_unit
    };
    
    this.stockBatches[batchIndex] = updatedBatch;

    // Recalculate the main material's total stock
    await this.recalculateMaterialTotalStock(batch.item_id);

    return updatedBatch;
  }

  // Update all fields of a stock batch
  async updateStockBatchComplete(batchId: string, updateData: {
    stock_quantity?: number;
    cost_per_unit?: number;
    supplier_name?: string;
    location?: string;
    vat_rate?: number;
    expiry_date?: string;
  }): Promise<StockBatch> {
    const batchIndex = this.stockBatches.findIndex(batch => batch.batch_id === batchId);
    if (batchIndex === -1) {
      throw new Error(`Stock batch with ID ${batchId} not found`);
    }

    const batch = this.stockBatches[batchIndex];
    
    // Update the batch with new data
    const updatedBatch = {
      ...batch,
      ...updateData,
      batch_value: (updateData.stock_quantity ?? batch.stock_quantity) * (updateData.cost_per_unit ?? batch.cost_per_unit)
    };
    
    this.stockBatches[batchIndex] = updatedBatch;

    // If stock quantity changed, recalculate the main material's total stock
    if (updateData.stock_quantity !== undefined) {
      await this.recalculateMaterialTotalStock(batch.item_id);
    }

    return updatedBatch;
  }

  // Delete a stock batch
  async deleteStockBatch(batchId: string): Promise<void> {
    const batchIndex = this.stockBatches.findIndex(batch => batch.batch_id === batchId);
    if (batchIndex === -1) {
      throw new Error(`Stock batch with ID ${batchId} not found`);
    }

    const batch = this.stockBatches[batchIndex];
    const materialId = batch.item_id;
    
    // Remove the batch
    this.stockBatches.splice(batchIndex, 1);

    // Recalculate the main material's total stock
    await this.recalculateMaterialTotalStock(materialId);
  }

  // Recalculate main material total stock based on all its batches
  private async recalculateMaterialTotalStock(materialId: string): Promise<void> {
    const materialBatches = this.stockBatches.filter(batch => batch.item_id === materialId);
    const totalStock = materialBatches.reduce((sum, batch) => sum + batch.stock_quantity, 0);

    // Update raw material if found
    const materialIndex = this.rawMaterials.findIndex(material => material.item_id === materialId);
    if (materialIndex !== -1) {
      this.rawMaterials[materialIndex] = {
        ...this.rawMaterials[materialIndex],
        current_stock: totalStock,
        updated_at: new Date().toISOString()
      };

      // Recalculate derived fields
      const material = this.rawMaterials[materialIndex];
      material.total_value = material.current_stock * material.cost_per_unit;
      material.stock_status = this.calculateStockStatus(
        material.current_stock,
        material.minimum_threshold,
        material.maximum_capacity
      );
      return;
    }

    // Update prep item if found
    const prepItemIndex = this.prepItems.findIndex(item => item.item_id === materialId);
    if (prepItemIndex !== -1) {
      this.prepItems[prepItemIndex] = {
        ...this.prepItems[prepItemIndex],
        current_stock: totalStock,
        updated_at: new Date().toISOString()
      };

      // Recalculate derived fields
      const item = this.prepItems[prepItemIndex];
      item.total_value = item.current_stock * item.cost_per_unit;
      item.stock_status = this.calculateStockStatus(
        item.current_stock,
        item.minimum_threshold,
        item.maximum_capacity
      );
    }
  }

  // Record waste and reduce stock quantity
  async recordWaste(wasteData: {
    item_id: string;
    batch_id?: string;
    quantity_wasted: number;
    reason: string;
    notes?: string;
  }): Promise<void> {
    const { item_id, batch_id, quantity_wasted, reason, notes } = wasteData;

    if (batch_id) {
      // Record waste for specific batch
      const batch = this.stockBatches.find(b => b.batch_id === batch_id);
      if (!batch) {
        throw new Error(`Stock batch with ID ${batch_id} not found`);
      }

      if (batch.stock_quantity < quantity_wasted) {
        throw new Error(`Cannot waste ${quantity_wasted}. Only ${batch.stock_quantity} available in batch.`);
      }

      // Reduce stock in the specific batch
      const newStockQuantity = batch.stock_quantity - quantity_wasted;
      await this.updateStockBatch(batch_id, newStockQuantity);

      console.log(`Waste recorded: ${quantity_wasted} units from batch ${batch.item_number || batch_id} (${reason})`);
    } else {
      // Record waste for general item (reduce from total stock)
      const rawMaterialIndex = this.rawMaterials.findIndex(material => material.item_id === item_id);
      const prepItemIndex = this.prepItems.findIndex(item => item.item_id === item_id);

      if (rawMaterialIndex !== -1) {
        const material = this.rawMaterials[rawMaterialIndex];
        if (material.current_stock < quantity_wasted) {
          throw new Error(`Cannot waste ${quantity_wasted}. Only ${material.current_stock} available.`);
        }

        // Update raw material stock
        await this.updateStock(item_id, material.current_stock - quantity_wasted, 'raw_material');
        console.log(`Waste recorded: ${quantity_wasted} units from ${material.item_name} (${reason})`);
        
        // Create waste log entry
        const wasteEntry: WasteLogEntry = {
          id: `waste_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          item_id,
          item_name: material.item_name,
          batch_id: batch_id,
          quantity_wasted,
          unit: material.unit,
          reason,
          cost: quantity_wasted * material.cost_per_unit,
          date: new Date().toISOString(),
          notes: notes || undefined
        };
        this.wasteLog.push(wasteEntry);
        
      } else if (prepItemIndex !== -1) {
        const item = this.prepItems[prepItemIndex];
        if (item.current_stock < quantity_wasted) {
          throw new Error(`Cannot waste ${quantity_wasted}. Only ${item.current_stock} available.`);
        }

        // Update prep item stock
        await this.updateStock(item_id, item.current_stock - quantity_wasted, 'prep_item');
        console.log(`Waste recorded: ${quantity_wasted} units from ${item.item_name} (${reason})`);
        
        // Create waste log entry
        const wasteEntry: WasteLogEntry = {
          id: `waste_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          item_id,
          item_name: item.item_name,
          batch_id: batch_id,
          quantity_wasted,
          unit: item.unit,
          reason,
          cost: quantity_wasted * item.cost_per_unit,
          date: new Date().toISOString(),
          notes: notes || undefined
        };
        this.wasteLog.push(wasteEntry);
        
      } else {
        throw new Error(`Item with ID ${item_id} not found`);
      }
    }
  }

  // Get waste log entries
  async getWasteLog(): Promise<WasteLogEntry[]> {
    // Return waste log sorted by date (newest first)
    return [...this.wasteLog].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }
}

// Export singleton instance
export const mockInventoryService = new MockInventoryService();
export default mockInventoryService;
