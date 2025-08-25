import React, { createContext, useContext, useState, useEffect } from 'react';
import { onboardingApiService } from '@/api/onboardingApiService';

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  isCompleted: boolean;
  isActive: boolean;
}

export interface RestaurantProfile {
  name: string;
  address: string;
  phone: string;
  email: string;
  cuisineType: string;
  currency: string;
  timezone: string;
  operatingHours: {
    open: string;
    close: string;
  };
}

export interface MenuCategory {
  id: string;
  name: string;
  description: string;
  order: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  isAvailable: boolean;
}

export interface InventoryItem {
  id: string;
  name: string;
  unit: string;
  currentStock: number;
  minStock: number;
  cost: number;
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: string;
  hourlyRate: number;
}

export interface OnboardingData {
  restaurantProfile: Partial<RestaurantProfile>;
  menuCategories: MenuCategory[];
  menuItems: MenuItem[];
  inventoryItems: InventoryItem[];
  staffMembers: StaffMember[];
}

export interface OnboardingContextType {
  currentStep: number;
  totalSteps: number;
  steps: OnboardingStep[];
  data: OnboardingData;
  isLoading: boolean;
  error: string | null;
  
  // Navigation
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (stepIndex: number) => void;
  
  // Data management
  updateRestaurantProfile: (profile: Partial<RestaurantProfile>) => void;
  addMenuCategory: (category: Omit<MenuCategory, 'id'>) => void;
  updateMenuCategory: (id: string, category: Partial<MenuCategory>) => void;
  removeMenuCategory: (id: string) => void;
  
  addMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  updateMenuItem: (id: string, item: Partial<MenuItem>) => void;
  removeMenuItem: (id: string) => void;
  
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;
  updateInventoryItem: (id: string, item: Partial<InventoryItem>) => void;
  removeInventoryItem: (id: string) => void;
  
  addStaffMember: (staff: Omit<StaffMember, 'id'>) => void;
  updateStaffMember: (id: string, staff: Partial<StaffMember>) => void;
  removeStaffMember: (id: string) => void;
  
  // Validation
  validateCurrentStep: () => boolean;
  getStepErrors: () => string[];
  
  // Persistence
  saveProgress: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined);

const INITIAL_STEPS: OnboardingStep[] = [
  {
    id: 'welcome',
    title: 'Restaurant Profile',
    description: 'Set up your restaurant details',
    isCompleted: false,
    isActive: true,
  },
  {
    id: 'categories',
    title: 'Menu Categories',
    description: 'Create your menu categories',
    isCompleted: false,
    isActive: false,
  },
  {
    id: 'menu-items',
    title: 'Menu Items',
    description: 'Add your menu items',
    isCompleted: false,
    isActive: false,
  },
  {
    id: 'inventory',
    title: 'Inventory Setup',
    description: 'Set up your inventory',
    isCompleted: false,
    isActive: false,
  },
  {
    id: 'staff',
    title: 'Staff Setup',
    description: 'Add your team members',
    isCompleted: false,
    isActive: false,
  },
  {
    id: 'completion',
    title: 'Setup Complete',
    description: 'Tour and next steps',
    isCompleted: false,
    isActive: false,
  },
];

const INITIAL_DATA: OnboardingData = {
  restaurantProfile: {},
  menuCategories: [],
  menuItems: [],
  inventoryItems: [],
  staffMembers: [],
};

export const OnboardingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [steps, setSteps] = useState<OnboardingStep[]>(INITIAL_STEPS);
  const [data, setData] = useState<OnboardingData>(INITIAL_DATA);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalSteps = steps.length;

  // Load saved progress on mount
  useEffect(() => {
    const loadProgress = async () => {
      // First try to load from backend
      const backendAvailable = await onboardingApiService.checkBackendHealth();
      
      if (backendAvailable) {
        const result = await onboardingApiService.loadOnboardingProgress();
        if (result.success && result.data) {
          setData(result.data.onboardingData || INITIAL_DATA);
          setCurrentStep(result.data.currentStep || 0);
          
          // Update steps based on loaded progress
          const updatedSteps = steps.map((step, index) => ({
            ...step,
            isCompleted: index < (result.data.currentStep || 0),
            isActive: index === (result.data.currentStep || 0),
          }));
          setSteps(updatedSteps);
          return;
        }
      }

      // Fallback to localStorage
      const savedData = localStorage.getItem('onboarding-progress');
      if (savedData) {
        try {
          const parsed = JSON.parse(savedData);
          setData(parsed.data || INITIAL_DATA);
          setCurrentStep(parsed.currentStep || 0);
          
          // Update steps based on saved progress
          const updatedSteps = steps.map((step, index) => ({
            ...step,
            isCompleted: index < (parsed.currentStep || 0),
            isActive: index === (parsed.currentStep || 0),
          }));
          setSteps(updatedSteps);
        } catch (err) {
          console.error('Failed to load onboarding progress:', err);
        }
      }
    };

    loadProgress();
  }, []);

  // Auto-save progress
  useEffect(() => {
    const progress = {
      currentStep,
      data,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem('onboarding-progress', JSON.stringify(progress));
  }, [currentStep, data]);

  const updateSteps = (newCurrentStep: number) => {
    const updatedSteps = steps.map((step, index) => ({
      ...step,
      isCompleted: index < newCurrentStep,
      isActive: index === newCurrentStep,
    }));
    setSteps(updatedSteps);
  };

  const nextStep = () => {
    if (currentStep < totalSteps - 1 && validateCurrentStep()) {
      const newStep = currentStep + 1;
      setCurrentStep(newStep);
      updateSteps(newStep);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      const newStep = currentStep - 1;
      setCurrentStep(newStep);
      updateSteps(newStep);
    }
  };

  const goToStep = (stepIndex: number) => {
    if (stepIndex >= 0 && stepIndex < totalSteps) {
      setCurrentStep(stepIndex);
      updateSteps(stepIndex);
    }
  };

  // Restaurant Profile
  const updateRestaurantProfile = (profile: Partial<RestaurantProfile>) => {
    setData(prev => ({
      ...prev,
      restaurantProfile: { ...prev.restaurantProfile, ...profile },
    }));
  };

  // Menu Categories
  const addMenuCategory = (category: Omit<MenuCategory, 'id'>) => {
    const newCategory: MenuCategory = {
      ...category,
      id: `category_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
    setData(prev => ({
      ...prev,
      menuCategories: [...prev.menuCategories, newCategory],
    }));
  };

  const updateMenuCategory = (id: string, category: Partial<MenuCategory>) => {
    setData(prev => ({
      ...prev,
      menuCategories: prev.menuCategories.map(cat =>
        cat.id === id ? { ...cat, ...category } : cat
      ),
    }));
  };

  const removeMenuCategory = (id: string) => {
    setData(prev => ({
      ...prev,
      menuCategories: prev.menuCategories.filter(cat => cat.id !== id),
      menuItems: prev.menuItems.filter(item => item.categoryId !== id),
    }));
  };

  // Menu Items
  const addMenuItem = (item: Omit<MenuItem, 'id'>) => {
    const newItem: MenuItem = {
      ...item,
      id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
    setData(prev => ({
      ...prev,
      menuItems: [...prev.menuItems, newItem],
    }));
  };

  const updateMenuItem = (id: string, item: Partial<MenuItem>) => {
    setData(prev => ({
      ...prev,
      menuItems: prev.menuItems.map(menuItem =>
        menuItem.id === id ? { ...menuItem, ...item } : menuItem
      ),
    }));
  };

  const removeMenuItem = (id: string) => {
    setData(prev => ({
      ...prev,
      menuItems: prev.menuItems.filter(item => item.id !== id),
    }));
  };

  // Inventory Items
  const addInventoryItem = (item: Omit<InventoryItem, 'id'>) => {
    const newItem: InventoryItem = {
      ...item,
      id: `inventory_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
    setData(prev => ({
      ...prev,
      inventoryItems: [...prev.inventoryItems, newItem],
    }));
  };

  const updateInventoryItem = (id: string, item: Partial<InventoryItem>) => {
    setData(prev => ({
      ...prev,
      inventoryItems: prev.inventoryItems.map(invItem =>
        invItem.id === id ? { ...invItem, ...item } : invItem
      ),
    }));
  };

  const removeInventoryItem = (id: string) => {
    setData(prev => ({
      ...prev,
      inventoryItems: prev.inventoryItems.filter(item => item.id !== id),
    }));
  };

  // Staff Members
  const addStaffMember = (staff: Omit<StaffMember, 'id'>) => {
    const newStaff: StaffMember = {
      ...staff,
      id: `staff_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
    setData(prev => ({
      ...prev,
      staffMembers: [...prev.staffMembers, newStaff],
    }));
  };

  const updateStaffMember = (id: string, staff: Partial<StaffMember>) => {
    setData(prev => ({
      ...prev,
      staffMembers: prev.staffMembers.map(member =>
        member.id === id ? { ...member, ...staff } : member
      ),
    }));
  };

  const removeStaffMember = (id: string) => {
    setData(prev => ({
      ...prev,
      staffMembers: prev.staffMembers.filter(member => member.id !== id),
    }));
  };

  // Validation
  const validateCurrentStep = (): boolean => {
    const errors = getStepErrors();
    return errors.length === 0;
  };

  const getStepErrors = (): string[] => {
    const errors: string[] = [];
    const step = steps[currentStep];

    switch (step.id) {
      case 'welcome':
        if (!data.restaurantProfile.name?.trim()) errors.push('Restaurant name is required');
        if (!data.restaurantProfile.address?.trim()) errors.push('Address is required');
        if (!data.restaurantProfile.phone?.trim()) errors.push('Phone number is required');
        if (!data.restaurantProfile.email?.trim()) errors.push('Email is required');
        if (!data.restaurantProfile.cuisineType?.trim()) errors.push('Cuisine type is required');
        break;

      case 'categories':
        if (data.menuCategories.length < 3) errors.push('At least 3 menu categories are required');
        break;

      case 'menu-items':
        if (data.menuItems.length < 5) errors.push('At least 5 menu items are required');
        break;

      case 'inventory':
        if (data.inventoryItems.length < 10) errors.push('At least 10 inventory items are required');
        break;

      case 'staff':
        if (data.staffMembers.length < 2) errors.push('At least 2 staff members are required');
        break;

      default:
        break;
    }

    return errors;
  };

  // Persistence
  const saveProgress = async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Try to save to backend first
      const backendAvailable = await onboardingApiService.checkBackendHealth();
      
      if (backendAvailable) {
        const result = await onboardingApiService.saveOnboardingProgress(data, currentStep);
        if (!result.success) {
          throw new Error(result.message);
        }
      }
      
      // Always save to localStorage as backup
      const progress = {
        currentStep,
        data,
        timestamp: new Date().toISOString(),
      };
      localStorage.setItem('onboarding-progress', JSON.stringify(progress));
      
    } catch (err: any) {
      setError(err.message || 'Failed to save progress. Please try again.');
      console.error('Save progress error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const completeOnboarding = async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Validate all data before completing
      const errors = getStepErrors();
      if (errors.length > 0) {
        throw new Error('Please complete all required fields before finishing setup.');
      }

      // Try to complete via backend
      const backendAvailable = await onboardingApiService.checkBackendHealth();
      
      if (backendAvailable) {
        const result = await onboardingApiService.completeOnboarding(data);
        if (!result.success) {
          throw new Error(result.message);
        }
        
        // Store restaurant ID if provided
        if (result.restaurantId) {
          localStorage.setItem('restaurantId', result.restaurantId);
        }
      } else {
        // If backend is not available, store data locally for later sync
        const completeData = {
          ...data,
          completedAt: new Date().toISOString(),
          needsSync: true,
        };
        localStorage.setItem('onboarding-complete-data', JSON.stringify(completeData));
        console.warn('Backend unavailable - data saved locally for later sync');
      }
      
      // Clear onboarding progress
      localStorage.removeItem('onboarding-progress');
      
      // Mark user as onboarded
      localStorage.setItem('user-onboarded', 'true');
      localStorage.setItem('onboarding-completed-at', new Date().toISOString());
      
    } catch (err: any) {
      setError(err.message || 'Failed to complete onboarding. Please try again.');
      console.error('Complete onboarding error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const value: OnboardingContextType = {
    currentStep,
    totalSteps,
    steps,
    data,
    isLoading,
    error,
    nextStep,
    prevStep,
    goToStep,
    updateRestaurantProfile,
    addMenuCategory,
    updateMenuCategory,
    removeMenuCategory,
    addMenuItem,
    updateMenuItem,
    removeMenuItem,
    addInventoryItem,
    updateInventoryItem,
    removeInventoryItem,
    addStaffMember,
    updateStaffMember,
    removeStaffMember,
    validateCurrentStep,
    getStepErrors,
    saveProgress,
    completeOnboarding,
  };

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
};

export const useOnboarding = (): OnboardingContextType => {
  const context = useContext(OnboardingContext);
  if (context === undefined) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
};
