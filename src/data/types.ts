// Staff member interface
export interface StaffMember {
  id: string;
  name: string;
  role: string;
  position: string;
  email: string;
  phone: string;
  status: "active" | "inactive" | "on-leave";
  hireDate: string;
  pin: string;
  assignedHours?: number;
  availableDays?: string[];
  workStatus?: "clocked-in" | "clocked-out" | "on-break";
}

// Time entry interface
export interface TimeEntry {
  id: string;
  staffId: string;
  date: string;
  clockIn: string;
  clockOut: string | null;
  breakStart: string | null;
  breakEnd: string | null;
  totalHours: number | null;
  status: "active" | "completed";
}

export interface PrepItem {
  menuItemId: string;
  itemName: string;
  quantity: number;
  unit: 'ml' | 'kg' | 'grams' | 'pieces' | 'liters' | 'ounces' | 'cups';
  targetAmount: number;
  currentAmount?: number;
  lastUpdated?: string;
  prepIngredients?: PrepIngredient[]; // Ingredients needed for this prep item
}

export interface PrepIngredient {
  id: string;
  name: string;
  category: 'vegetable' | 'meat' | 'dairy' | 'spice' | 'sauce' | 'grain' | 'seafood' | 'fruit' | 'other';
  unit: 'ml' | 'kg' | 'grams' | 'pieces' | 'liters' | 'ounces' | 'cups';
  costPerUnit?: number;
  supplier?: string;
  shelfLife?: number; // in days
  storageInstructions?: string;
}

// Task Management Types
export interface Task {
  id: string;
  title: string;
  description: string;
  category?: "FOH" | "BOH" | "cleaning" | "cutting" | "refilling" | "other" | "prep";
  subCategory?: "cleaning" | "cutting" | "refilling" | "prep";
  type?: 'daily' | 'priority' | 'prep';
  taskType?: "daily" | "priority" | "prep";
  status: 'unknown' | 'submitted' | 'done' | 'declined' | 'pending' | 'in_progress' | 'completed' | 'approved' | 'rejected' | 'created' | 'assigned' | 'in-progress' | 'review-pending';
  assignedTo?: string[]; // Array of staff IDs (max 2)
  assignedBy: string;
  stationId?: string;
  priority?: "low" | "medium" | "high";
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  completedBy?: string; // ID of staff member who completed the task
  reviewedAt?: string;
  reviewedBy?: string;
  imageProof?: string;
  imageRequired?: boolean;
  videoRequired?: boolean;
  videoProof?: string;
  rejectionReason?: string;
  days?: ('monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday')[];
  instanceCount?: number;
  instructions?: string;
  estimatedMinutes?: number;
  estimatedDuration?: number;
  estimatedTime?: string;
  dueDate?: string;
  startedAt?: string;
  startedBy?: string;
  // Submission workflow fields
  submittedAt?: string;
  submittedBy?: string;
  submissionImages?: string[]; // Array of image URLs
  submissionVideos?: string[]; // Array of video URLs
  submissionNotes?: string;
  reviewNotes?: string;
  // Prep-specific fields
  prepItem?: PrepItem;
}

export interface TaskTemplate {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'priority';
  stationId: string;
  estimatedMinutes?: number;
  instructions?: string;
  days?: ('monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday')[];
  isActive: boolean;
}

export interface Station {
  id: string;
  name: string;
  description: string;
  color: string;
  isActive: boolean;
}

export interface User {
  id: string;
  name: string;
  role: 'admin' | 'manager' | 'staff' | 'waiter' | 'hostess' | 'bartender' | 'chef' | 'kitchen';
  permissions: string[];
  pin?: string;
  email?: string;
  phone?: string;
  status?: "active" | "inactive" | "on-leave";
  hireDate: string;
  position?: string;
  performance?: any;
  accessLevel?: "full" | "limited";
  assignedHours?: number;
  availableDays?: string;
  clockInHistory?: any[];
}

// Additional missing types
export interface CreateTaskData {
  title: string;
  description: string;
  category: "FOH" | "BOH" | "cleaning" | "cutting" | "refilling" | "other" | "prep";
  type: 'daily' | 'priority' | 'prep';
  assignedTo: string[];
  priority: "low" | "medium" | "high";
  estimatedMinutes?: number;
  instructions?: string;
  imageRequired?: boolean;
  videoRequired?: boolean;
  dueDate?: string;
  days?: ('monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday')[];
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  availability: boolean;
  image?: string;
  ingredients?: string[];
  allergens?: string[];
  prepTime?: number;
  nutritionalInfo?: {
    calories?: number;
    protein?: number;
    carbs?: number;
    fat?: number;
  };
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  currentStock: number;
  unit: 'ml' | 'kg' | 'grams' | 'pieces' | 'liters' | 'ounces' | 'cups';
  minimumLevel: number;
  maximumLevel?: number;
  costPerUnit: number;
  supplier?: string;
  lastRestocked?: string;
  expiryDate?: string;
  barcode?: string;
}

export interface PrepItemManagement {
  id: string;
  name: string;
  category: string;
  currentAmount: number;
  targetAmount: number;
  unit: 'ml' | 'kg' | 'grams' | 'pieces' | 'liters' | 'ounces' | 'cups';
  lastUpdated: string;
  ingredients: PrepIngredient[];
  instructions?: string;
  estimatedPrepTime?: number;
}

export interface PrepItemIngredient {
  id: string;
  name: string;
  amount: number;
  unit: 'ml' | 'kg' | 'grams' | 'pieces' | 'liters' | 'ounces' | 'cups';
}
