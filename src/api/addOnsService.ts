// Shared add-ons service for centralized add-ons management
export interface AddOn {
  id: string;
  name: string;
  price: number;
  isAvailable: boolean;
}

export interface AddOnCategory {
  id: string;
  name: string;
  applicableToCategories: string[]; // Which menu categories this add-on applies to
}

// Centralized add-ons data - now mutable for dynamic updates
let centralizedAddOns: AddOn[] = [
  {
    id: "extra_cheese",
    name: "Extra Cheese",
    price: 2.50,
    isAvailable: true
  },
  {
    id: "bacon_bits",
    name: "Bacon Bits",
    price: 3.00,
    isAvailable: true  // Back to available
  },
  {
    id: "gluten_free_base",
    name: "Gluten-Free Base",
    price: 4.00,
    isAvailable: true
  },
  {
    id: "vegan_cheese",
    name: "Vegan Cheese",
    price: 3.50,
    isAvailable: true
  },
  {
    id: "extra_sauce",
    name: "Extra Sauce",
    price: 1.50,
    isAvailable: true
  },
  {
    id: "extra_basil",
    name: "Extra Basil",
    price: 1.00,
    isAvailable: true
  },
  {
    id: "olives",
    name: "Olives",
    price: 1.50,
    isAvailable: true
  },
  {
    id: "mushrooms",
    name: "Mushrooms",
    price: 2.00,
    isAvailable: true
  },
  {
    id: "extra_pepperoni",
    name: "Extra Pepperoni",
    price: 3.00,
    isAvailable: true
  },
  {
    id: "extra_vegetables",
    name: "Extra Vegetables",
    price: 2.00,
    isAvailable: true
  },
  {
    id: "extra_pancetta",
    name: "Extra Pancetta",
    price: 3.00,
    isAvailable: true
  },
  {
    id: "extra_parmesan",
    name: "Extra Parmesan",
    price: 2.00,
    isAvailable: true
  },
  {
    id: "garlic_bread",
    name: "Garlic Bread",
    price: 3.50,
    isAvailable: true
  },
  {
    id: "grilled_chicken",
    name: "Grilled Chicken",
    price: 4.00,
    isAvailable: true
  }
];

// Add-on category mappings - which add-ons are available for which menu categories
export const addOnCategoryMappings: Record<string, string[]> = {
  "pizza": [
    "extra_cheese",
    "extra_basil", 
    "olives",
    "mushrooms",
    "extra_pepperoni",
    "extra_vegetables",
    "gluten_free_base",
    "vegan_cheese",
    "extra_sauce"
  ],
  "pasta": [
    "extra_parmesan",
    "extra_pancetta",
    "garlic_bread",
    "grilled_chicken",
    "mushrooms",
    "extra_cheese"
  ],
  "salad": [
    "extra_cheese",
    "grilled_chicken",
    "olives",
    "extra_vegetables"
  ],
  "appetizer": [
    "extra_sauce",
    "extra_cheese"
  ],
  "dessert": [],
  "drinks": []
};

// Get available add-ons for a specific menu item category
export const getAvailableAddOnsForCategory = (category: string): AddOn[] => {
  // Return ALL available add-ons regardless of category
  return centralizedAddOns.filter(addOn => addOn.isAvailable === true);
};

// Get available add-ons for a specific menu item
export const getAvailableAddOnsForItem = (itemId: string, category: string): AddOn[] => {
  // Return ALL available add-ons for any item, regardless of category
  return centralizedAddOns.filter(addOn => addOn.isAvailable === true);
};

// Dynamic add-ons management functions
export const addAddOn = (addOn: AddOn): void => {
  centralizedAddOns.push(addOn);
  // Note: New add-ons will be available for all categories by default
  // Admin can manually configure category mappings if needed
};

export const updateAddOn = (id: string, updates: Partial<AddOn>): void => {
  const index = centralizedAddOns.findIndex(addOn => addOn.id === id);
  if (index !== -1) {
    centralizedAddOns[index] = { ...centralizedAddOns[index], ...updates };
  }
};

export const deleteAddOn = (id: string): void => {
  centralizedAddOns = centralizedAddOns.filter(addOn => addOn.id !== id);
  
  // Also remove from category mappings
  Object.keys(addOnCategoryMappings).forEach(category => {
    addOnCategoryMappings[category] = addOnCategoryMappings[category].filter(
      addOnId => addOnId !== id
    );
  });
};

export const setAddOns = (addOns: AddOn[]): void => {
  centralizedAddOns = [...addOns];
};

// Add an add-on to specific categories
export const addAddOnToCategories = (addOnId: string, categories: string[]): void => {
  categories.forEach(category => {
    if (addOnCategoryMappings[category] && !addOnCategoryMappings[category].includes(addOnId)) {
      addOnCategoryMappings[category].push(addOnId);
    }
  });
};

// Remove an add-on from specific categories
export const removeAddOnFromCategories = (addOnId: string, categories: string[]): void => {
  categories.forEach(category => {
    if (addOnCategoryMappings[category]) {
      addOnCategoryMappings[category] = addOnCategoryMappings[category].filter(
        id => id !== addOnId
      );
    }
  });
};

// Get all available add-ons (for admin management)
export const getAllAvailableAddOns = (): AddOn[] => {
  return centralizedAddOns.filter(addOn => addOn.isAvailable === true);
};

// Get all add-ons including unavailable ones (for admin management)
export const getAllAddOns = (): AddOn[] => {
  return [...centralizedAddOns];
};
