/**
 * Task API Service for connecting to Flask backend
 * Updated to work with the new Task Module backend structure
 */

import { getApiUrl } from '../data/environment';

// API Base URL - update this to match your Flask backend
const API_BASE_URL = getApiUrl();

// Updated Task interface to match backend
export interface Task {
  id: string;
  title: string;
  description: string;
  
  // Task type and categorization
  task_type: "daily" | "priority";
  category: "cleaning" | "cutting" | "refilling" | "other";
  
  // Assignment
  assigned_to_primary: string;
  assigned_to_secondary?: string;
  created_by: string;
  assignee_names: string[];
  
  // Status and priority
  status: "created" | "assigned" | "in_progress" | "review_pending" | "completed" | "rejected";
  priority_level: "low" | "medium" | "high" | "urgent";
  
  // Dates and timing
  assigned_date: string; // ISO date
  due_by_end_of_shift: boolean;
  estimated_duration_minutes: number;
  
  // Completion and review
  completion_image_url?: string;
  completion_notes?: string;
  completed_at?: string;
  admin_review_notes?: string;
  rejection_reason?: string;
  reviewed_by?: string;
  reviewed_at?: string;
  
  // Daily task fields
  is_daily_instance: boolean;
  parent_template_id?: string;
  
  // Priority task fields
  priority_instance_group?: string;
  instance_number?: number;
  total_instances?: number;
  
  // Timestamps
  created_at: string;
  updated_at: string;
  started_at?: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: "admin" | "manager" | "staff" | "chef" | "server" | "bartender";
  permissions?: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  last_login?: string;
}

export interface TaskTemplate {
  id: string;
  title: string;
  description: string;
  category: "cleaning" | "cutting" | "refilling" | "other";
  estimated_duration_minutes: number;
  priority_level: "low" | "medium" | "high" | "urgent";
  frequency: "daily" | "weekly" | "custom";
  days_of_week?: string;
  default_assignee_role?: string;
  is_active: boolean;
  due_by_end_of_shift: boolean;
  created_at: string;
  created_by: string;
  instance_count: number;
}

// Auth token management
let authToken: string | null = localStorage.getItem('authToken');

export const setAuthToken = (token: string) => {
  authToken = token;
  localStorage.setItem('authToken', token);
};

export const clearAuthToken = () => {
  authToken = null;
  localStorage.removeItem('authToken');
};

// Helper function to make authenticated requests
const makeRequest = async (url: string, options: RequestInit = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    clearAuthToken();
    throw new Error('Unauthorized - please log in again');
  }

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || 'API request failed');
  }

  return data;
};

// Auth API
export const authApi = {
  login: async (username: string, password: string) => {
    const response = await makeRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    
    if (response.access_token) {
      setAuthToken(response.access_token);
    }
    
    return response;
  },

  logout: async () => {
    try {
      await makeRequest('/auth/logout', { method: 'POST' });
    } finally {
      clearAuthToken();
    }
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await makeRequest('/auth/me');
    return response.user;
  },
};

// Task API
export const taskApi = {
  getAllTasks: async (filters?: {
    status?: string;
    task_type?: string;
    assigned_to?: string;
    date?: string;
  }): Promise<Task[]> => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
    }
    
    const url = `/tasks${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await makeRequest(url);
    return response.tasks;
  },

  getTask: async (id: string): Promise<Task> => {
    const response = await makeRequest(`/tasks/${id}`);
    return response.task;
  },

  createTask: async (taskData: {
    title: string;
    description: string;
    task_type: "daily" | "priority";
    category: "cleaning" | "cutting" | "refilling" | "other";
    assigned_to_primary: string;
    assigned_to_secondary?: string;
    priority_level?: "low" | "medium" | "high" | "urgent";
    assigned_date?: string;
    due_by_end_of_shift?: boolean;
    estimated_duration_minutes?: number;
    parent_template_id?: string;
    priority_instance_group?: string;
    instance_number?: number;
    total_instances?: number;
  }): Promise<Task> => {
    const response = await makeRequest('/tasks', {
      method: 'POST',
      body: JSON.stringify(taskData),
    });
    return response.task;
  },

  updateTask: async (id: string, updates: Partial<Task>): Promise<Task> => {
    const response = await makeRequest(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    return response.task;
  },

  deleteTask: async (id: string): Promise<void> => {
    await makeRequest(`/tasks/${id}`, { method: 'DELETE' });
  },

  startTask: async (id: string): Promise<Task> => {
    const response = await makeRequest(`/tasks/${id}/start`, {
      method: 'POST',
    });
    return response.task;
  },

  completeTask: async (id: string, data: {
    completion_notes?: string;
    completion_image_url?: string;
  }): Promise<Task> => {
    const response = await makeRequest(`/tasks/${id}/complete`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.task;
  },

  reviewTask: async (id: string, data: {
    action: "approve" | "reject";
    admin_review_notes?: string;
    rejection_reason?: string;
  }): Promise<Task> => {
    const response = await makeRequest(`/tasks/${id}/review`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.task;
  },

  uploadTaskImage: async (id: string, imageFile: File): Promise<string> => {
    const formData = new FormData();
    formData.append('image', imageFile);

    const headers: Record<string, string> = {};
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    const response = await fetch(`${API_BASE_URL}/tasks/${id}/upload-image`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Image upload failed');
    }

    const data = await response.json();
    return data.image_url;
  },
};

// User API
export const userApi = {
  getAllUsers: async (): Promise<User[]> => {
    const response = await makeRequest('/users');
    return response.users;
  },

  getUser: async (id: string): Promise<User> => {
    const response = await makeRequest(`/users/${id}`);
    return response.user;
  },

  createUser: async (userData: {
    username: string;
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    role: string;
    permissions?: string;
    is_verified?: boolean;
  }): Promise<User> => {
    const response = await makeRequest('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    return response.user;
  },

  updateUser: async (id: string, updates: Partial<User>): Promise<User> => {
    const response = await makeRequest(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    return response.user;
  },

  deleteUser: async (id: string): Promise<void> => {
    await makeRequest(`/users/${id}`, { method: 'DELETE' });
  },
};

// Utility functions for compatibility with existing frontend code
export const convertTaskFromApi = (apiTask: Task): any => {
  // Convert API task format to frontend format for compatibility
  return {
    id: apiTask.id,
    title: apiTask.title,
    description: apiTask.description,
    category: apiTask.category,
    taskType: apiTask.task_type,
    assignedTo: apiTask.assignee_names,
    assignedBy: apiTask.created_by,
    status: apiTask.status === 'review_pending' ? 'review-pending' : apiTask.status,
    priority: apiTask.priority_level === 'urgent' ? 'high' : apiTask.priority_level,
    createdAt: apiTask.created_at,
    dueDate: apiTask.assigned_date,
    completedAt: apiTask.completed_at,
    completedBy: apiTask.assigned_to_primary,
    startedAt: apiTask.started_at,
    workingHours: {
      start: "09:00",
      end: "17:00"
    },
    imageRequired: !!apiTask.completion_image_url,
    proofImage: apiTask.completion_image_url ? {
      url: apiTask.completion_image_url,
      uploadedAt: apiTask.completed_at || '',
      uploadedBy: apiTask.assigned_to_primary
    } : undefined,
    rejectionReason: apiTask.rejection_reason,
    taskSchedule: apiTask.is_daily_instance ? 'everyday' : undefined,
    instanceCount: apiTask.total_instances,
    isRecurring: apiTask.is_daily_instance,
    parentTaskId: apiTask.parent_template_id,
    estimatedDuration: apiTask.estimated_duration_minutes
  };
};

export const convertTaskToApi = (frontendTask: any): Partial<Task> => {
  // Convert frontend task format to API format
  return {
    title: frontendTask.title,
    description: frontendTask.description,
    category: frontendTask.category,
    task_type: frontendTask.taskType,
    priority_level: frontendTask.priority === 'high' ? 'urgent' : frontendTask.priority,
    assigned_date: frontendTask.dueDate,
    estimated_duration_minutes: frontendTask.estimatedDuration || 30,
    due_by_end_of_shift: true,
    completion_notes: frontendTask.completionNotes,
  };
};

// Export compatibility functions for existing frontend code
export const getAllTasks = async (): Promise<any[]> => {
  const tasks = await taskApi.getAllTasks();
  return tasks.map(convertTaskFromApi);
};

export const getTasksByCategory = async (category: string): Promise<any[]> => {
  const tasks = await taskApi.getAllTasks({ task_type: undefined });
  return tasks.filter(task => task.category === category).map(convertTaskFromApi);
};

export const getTasksByStaff = async (staffId: string): Promise<any[]> => {
  const tasks = await taskApi.getAllTasks({ assigned_to: staffId });
  return tasks.map(convertTaskFromApi);
};

export const getTasksByStatus = async (status: string): Promise<any[]> => {
  const apiStatus = status === 'review-pending' ? 'review_pending' : status;
  const tasks = await taskApi.getAllTasks({ status: apiStatus });
  return tasks.map(convertTaskFromApi);
};

export const addTask = async (taskData: any): Promise<any> => {
  const apiTaskData = convertTaskToApi(taskData);
  // Add required fields
  const fullTaskData = {
    ...apiTaskData,
    assigned_to_primary: taskData.assignedTo?.[0] || '1', // Default to user 1 if no assignment
    task_type: taskData.taskType || 'daily',
    category: taskData.category || 'other',
  };
  
  const task = await taskApi.createTask(fullTaskData as any);
  return convertTaskFromApi(task);
};

export const updateTask = async (taskData: any): Promise<void> => {
  const apiTaskData = convertTaskToApi(taskData);
  await taskApi.updateTask(taskData.id, apiTaskData);
};

export const deleteTask = async (taskId: string): Promise<void> => {
  await taskApi.deleteTask(taskId);
};

export const markTaskAsCompleted = async (taskId: string, completedBy?: string): Promise<any> => {
  const task = await taskApi.completeTask(taskId, {
    completion_notes: 'Task completed via frontend',
  });
  return convertTaskFromApi(task);
};

export const markTaskAsInProgress = async (taskId: string, startedBy?: string): Promise<any> => {
  const task = await taskApi.startTask(taskId);
  return convertTaskFromApi(task);
};

// Initialize mock tasks function (no-op for API version)
export const initializeMockTasks = (staffData: any[]): void => {
  // No-op since we're using the API now
  console.log('Using API backend - no mock data initialization needed');
};

export default {
  authApi,
  taskApi,
  userApi,
  getAllTasks,
  getTasksByCategory,
  getTasksByStaff,
  getTasksByStatus,
  addTask,
  updateTask,
  deleteTask,
  markTaskAsCompleted,
  markTaskAsInProgress,
  convertTaskFromApi,
  convertTaskToApi,
};
