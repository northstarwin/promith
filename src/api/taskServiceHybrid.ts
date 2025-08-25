/**
 * Hybrid Task Service - Works with or without backend
 * Automatically detects backend availability and falls back to localStorage
 */

import { Task, TaskTemplate } from '../data/types';
import * as taskApiService from './taskApiService';

// Backend task interface for API communication
interface BackendTask {
  id: string;
  title: string;
  description: string;
  category: string;
  task_type: string;
  assigned_to_primary: string;
  assigned_to_secondary: string | null;
  created_by: string;
  status: string;
  priority: string;
  priority_level?: string;
  due_date: string;
  assigned_date?: string;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  estimated_duration_minutes: number;
  completion_image_url: string | null;
  rejection_reason: string | null;
}

// Local storage keys
const TASKS_STORAGE_KEY = 'tasks_local';
const TASK_TEMPLATES_STORAGE_KEY = 'task_templates_local';
const BACKEND_STATUS_KEY = 'backend_available';

// Backend availability detection - disabled for frontend-only operation
let isBackendAvailable = false;
let backendCheckPromise: Promise<boolean> | null = null;

// Check if backend is available - disabled
const checkBackendAvailability = async (): Promise<boolean> => {
  // Always return false for frontend-only operation
  isBackendAvailable = false;
  localStorage.setItem(BACKEND_STATUS_KEY, 'false');
  return false;
};

// Initialize backend check on service load
const initializeBackendCheck = async () => {
  if (!backendCheckPromise) {
    backendCheckPromise = checkBackendAvailability();
  }
  return backendCheckPromise;
};

// Local storage task management
const getLocalTasks = (): Task[] => {
  try {
    console.log("=== getLocalTasks called ===");
    console.log("localStorage contents:", localStorage.getItem(TASKS_STORAGE_KEY));
    const tasksJson = localStorage.getItem(TASKS_STORAGE_KEY);
    let tasks;
    
    if (!tasksJson) {
      console.log("No tasks in localStorage, using default tasks");
      tasks = getDefaultTasks();
      // Save default tasks to localStorage
      saveLocalTasks(tasks);
    } else {
      tasks = JSON.parse(tasksJson);
      console.log("Loaded tasks from localStorage");
    }
    
    console.log("Parsed tasks:", tasks);
    return tasks;
  } catch (error) {
    console.error('Error loading tasks from localStorage:', error);
    const defaultTasks = getDefaultTasks();
    saveLocalTasks(defaultTasks);
    return defaultTasks;
  }
};

const saveLocalTasks = (tasks: Task[]): void => {
  try {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Error saving tasks to localStorage:', error);
  }
};

const getLocalTaskTemplates = (): TaskTemplate[] => {
  try {
    const templatesJson = localStorage.getItem(TASK_TEMPLATES_STORAGE_KEY);
    return templatesJson ? JSON.parse(templatesJson) : getDefaultTaskTemplates();
  } catch (error) {
    console.error('Error loading task templates from localStorage:', error);
    return getDefaultTaskTemplates();
  }
};

const saveLocalTaskTemplates = (templates: TaskTemplate[]): void => {
  try {
    localStorage.setItem(TASK_TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
  } catch (error) {
    console.error('Error saving task templates to localStorage:', error);
  }
};

// Default tasks for when no backend is available
const getDefaultTasks = (): Task[] => {
  return [
    {
      id: "1",
      title: "Michael's Task - Clean kitchen",
      description: "This task is specifically assigned to Michael Rodriguez for testing",
      category: "BOH",
      subCategory: "cleaning",
      taskType: "daily",
      assignedTo: ["1"], // Michael Rodriguez
      assignedBy: "6", // Admin User
      status: "unknown",
      priority: "high",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      dueDate: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(), // 8 hours from now
      completedAt: null,
      imageRequired: true,
      estimatedDuration: 15
    },
    {
      id: "2",
      title: "Jennifer's Task - Prep vegetables",
      description: "This task is specifically assigned to Jennifer Smith for testing",
      category: "BOH",
      subCategory: "cutting",
      taskType: "daily",
      assignedTo: ["2"], // Jennifer Smith
      assignedBy: "6", // Admin User
      status: "unknown",
      priority: "medium",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      dueDate: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(), // 4 hours from now
      completedAt: null,
      imageRequired: false,
      estimatedDuration: 30
    },
    {
      id: "3",
      title: "Refill coffee station",
      description: "Restock coffee beans, filters, and condiments at the coffee station",
      category: "FOH",
      subCategory: "refilling",
      taskType: "priority",
      assignedTo: ["3"], // David Chen
      assignedBy: "6", // Admin User
      status: "done",
      priority: "low",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
      updatedAt: new Date().toISOString(),
      dueDate: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      completedBy: "3",
      imageRequired: false,
      estimatedDuration: 10
    },
    {
      id: "4",
      title: "General cleanup task",
      description: "General restaurant cleanup - available to any staff member",
      category: "FOH",
      subCategory: "cleaning",
      taskType: "daily",
      assignedTo: [], // Unassigned - available to all staff
      assignedBy: "6", // Admin User
      status: "unknown",
      priority: "medium",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      dueDate: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(), // 6 hours from now
      completedAt: null,
      imageRequired: false,
      estimatedDuration: 20
    },
    {
      id: "5",
      title: "Table setup for evening",
      description: "Set up tables and prepare dining area for evening service",
      category: "FOH",
      subCategory: "cleaning",
      taskType: "daily",
      assignedTo: [], // Unassigned - available to all staff
      assignedBy: "6", // Admin User
      status: "unknown",
      priority: "high",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      dueDate: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(), // 3 hours from now
      completedAt: null,
      imageRequired: false,
      estimatedDuration: 45
    }
  ];
};

// Default task templates
const getDefaultTaskTemplates = (): TaskTemplate[] => {
  return [
    {
      id: "template-1",
      title: "Daily Kitchen Cleaning",
      description: "Complete kitchen cleaning routine",
      type: "daily",
      stationId: "kitchen-01",
      estimatedMinutes: 30,
      instructions: "Follow health and safety guidelines for deep cleaning",
      days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
      isActive: true
    },
    {
      id: "template-2",
      title: "Vegetable Preparation",
      description: "Prepare vegetables for daily service",
      type: "daily",
      stationId: "prep-station-01",
      estimatedMinutes: 45,
      instructions: "Prepare according to daily prep list and portion requirements",
      days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
      isActive: true
    },
    {
      id: "template-3",
      title: "Station Restocking",
      description: "Restock service stations",
      type: "priority",
      stationId: "service-station-01",
      estimatedMinutes: 20,
      instructions: "Check inventory levels and restock to minimum requirements",
      isActive: true
    }
  ];
};

// Helper function to convert backend task format to frontend format
const convertBackendTaskToFrontend = (backendTask: BackendTask): Task => {
  return {
    id: backendTask.id,
    title: backendTask.title,
    description: backendTask.description,
    category: backendTask.category as Task['category'],
    taskType: (backendTask.task_type as Task['taskType']) || "daily",
    assignedTo: [backendTask.assigned_to_primary, backendTask.assigned_to_secondary].filter(Boolean),
    assignedBy: backendTask.created_by,
    status: backendTask.status === "created" ? "unknown" :
           backendTask.status === "in_progress" ? "submitted" : 
           backendTask.status === "completed" ? "done" :
           backendTask.status === "review_pending" ? "declined" :
           backendTask.status === "in-progress" ? "submitted" : 
           backendTask.status === "review-pending" ? "declined" : 
           (backendTask.status as Task['status']),
    priority: backendTask.priority_level === "urgent" ? "high" : (backendTask.priority_level as Task['priority']) || "medium",
    createdAt: backendTask.created_at,
    updatedAt: backendTask.updated_at || backendTask.created_at,
    dueDate: backendTask.assigned_date || backendTask.due_date,
    completedAt: backendTask.completed_at,
    completedBy: backendTask.assigned_to_primary, // Assume primary assignee completed it
    imageRequired: !!backendTask.completion_image_url,
    estimatedDuration: backendTask.estimated_duration_minutes || 30,
    imageProof: backendTask.completion_image_url,
    rejectionReason: backendTask.rejection_reason
  };
};

// Helper function to convert frontend task format to backend format
const convertFrontendTaskToBackend = (frontendTask: Task): BackendTask => {
  return {
    id: frontendTask.id,
    title: frontendTask.title,
    description: frontendTask.description,
    category: frontendTask.category,
    task_type: frontendTask.taskType || "daily",
    assigned_to_primary: frontendTask.assignedTo?.[0] || "",
    assigned_to_secondary: frontendTask.assignedTo?.[1] || null,
    created_by: frontendTask.assignedBy || "",
    status: frontendTask.status === "unknown" ? "created" :
           frontendTask.status === "submitted" ? "in_progress" : 
           frontendTask.status === "done" ? "completed" : 
           frontendTask.status === "declined" ? "review_pending" :
           frontendTask.status,
    priority: frontendTask.priority || "medium",
    priority_level: frontendTask.priority === "high" ? "urgent" : frontendTask.priority,
    due_date: frontendTask.dueDate || new Date().toISOString(),
    assigned_date: frontendTask.dueDate,
    created_at: frontendTask.createdAt || new Date().toISOString(),
    updated_at: frontendTask.updatedAt || new Date().toISOString(),
    completed_at: frontendTask.completedAt,
    estimated_duration_minutes: frontendTask.estimatedDuration || 30,
    completion_image_url: frontendTask.imageProof,
    rejection_reason: frontendTask.rejectionReason
  };
};

// Main service functions
export const getAllTasks = async (): Promise<Task[]> => {
  console.log("=== HYBRID SERVICE: getAllTasks called ===");
  await initializeBackendCheck();
  
  console.log("Backend available:", isBackendAvailable);
  
  if (isBackendAvailable) {
    try {
      const backendTasks = await taskApiService.getAllTasks();
      console.log("Backend tasks received:", backendTasks);
      return backendTasks.map(convertBackendTaskToFrontend);
    } catch (error) {
      console.warn('Backend call failed, falling back to local storage');
      isBackendAvailable = false;
    }
  }
  
  const localTasks = getLocalTasks();
  console.log("Local tasks from localStorage:", localTasks);
  console.log("Number of local tasks:", localTasks.length);
  return localTasks;
};

export const getTasksByCategory = async (category: Task['category']): Promise<Task[]> => {
  const allTasks = await getAllTasks();
  return allTasks.filter(task => task.category === category);
};

export const getTasksByStaff = async (staffId: string): Promise<Task[]> => {
  const allTasks = await getAllTasks();
  return allTasks.filter(task => task.assignedTo?.includes(staffId));
};

export const getTasksByStatus = async (status: Task['status']): Promise<Task[]> => {
  const allTasks = await getAllTasks();
  return allTasks.filter(task => task.status === status);
};

export const addTask = async (task: Omit<Task, 'id' | 'createdAt' | 'completedAt'>): Promise<Task> => {
  console.log("=== HYBRID SERVICE: addTask called ===");
  console.log("Task to add:", task);
  await initializeBackendCheck();
  
  const newTask: Task = {
    ...task,
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    createdAt: new Date().toISOString(),
    completedAt: null
  };
  
  console.log("New task created:", newTask);
  
  if (isBackendAvailable) {
    try {
      const backendTask = await taskApiService.addTask(convertFrontendTaskToBackend(newTask));
      return convertBackendTaskToFrontend(backendTask);
    } catch (error) {
      console.warn('Backend call failed, saving to local storage');
      isBackendAvailable = false;
    }
  }
  
  // Local storage fallback
  const tasks = getLocalTasks();
  console.log("Current tasks before adding:", tasks);
  tasks.push(newTask);
  console.log("Tasks after adding new task:", tasks);
  saveLocalTasks(tasks);
  console.log("Task saved to localStorage");
  return newTask;
};

export const updateTask = async (taskId: string, updates: Partial<Task>): Promise<Task | null> => {
  await initializeBackendCheck();
  
  if (isBackendAvailable) {
    try {
      // Get the current task first, then merge with updates
      const allTasks = await taskApiService.getAllTasks();
      const currentTask = allTasks.find(t => t.id === taskId);
      if (!currentTask) return null;
      
      const updatedTask = { ...convertBackendTaskToFrontend(currentTask), ...updates };
      await taskApiService.updateTask(convertFrontendTaskToBackend(updatedTask));
      return updatedTask;
    } catch (error) {
      console.warn('Backend call failed, updating local storage');
      isBackendAvailable = false;
    }
  }
  
  // Local storage fallback
  const tasks = getLocalTasks();
  const taskIndex = tasks.findIndex(task => task.id === taskId);
  
  if (taskIndex === -1) return null;
  
  tasks[taskIndex] = { ...tasks[taskIndex], ...updates };
  saveLocalTasks(tasks);
  return tasks[taskIndex];
};

export const deleteTask = async (taskId: string): Promise<boolean> => {
  await initializeBackendCheck();
  
  if (isBackendAvailable) {
    try {
      await taskApiService.deleteTask(taskId);
      return true;
    } catch (error) {
      console.warn('Backend call failed, deleting from local storage');
      isBackendAvailable = false;
    }
  }
  
  // Local storage fallback
  const tasks = getLocalTasks();
  const filteredTasks = tasks.filter(task => task.id !== taskId);
  saveLocalTasks(filteredTasks);
  return true;
};

export const markTaskAsCompleted = async (taskId: string, completedBy: string): Promise<Task | null> => {
  const completedAt = new Date().toISOString();
  
  await initializeBackendCheck();
  
  if (isBackendAvailable) {
    try {
      const backendTask = await taskApiService.markTaskAsCompleted(taskId, completedBy);
      return convertBackendTaskToFrontend(backendTask);
    } catch (error) {
      console.warn('Backend call failed, updating local storage');
      isBackendAvailable = false;
    }
  }
  
  // Local storage fallback
  return await updateTask(taskId, {
    status: 'done',
    completedAt,
    completedBy
  });
};

export const markTaskAsInProgress = async (taskId: string, staffId: string): Promise<Task | null> => {
  const startedAt = new Date().toISOString();
  
  await initializeBackendCheck();
  
  if (isBackendAvailable) {
    try {
      const backendTask = await taskApiService.markTaskAsInProgress(taskId, staffId);
      return convertBackendTaskToFrontend(backendTask);
    } catch (error) {
      console.warn('Backend call failed, updating local storage');
      isBackendAvailable = false;
    }
  }
  
  // Local storage fallback
  return await updateTask(taskId, {
    status: 'submitted',
    startedAt,
    startedBy: staffId
  });
};

// Get task templates
export const getTaskTemplates = async (): Promise<TaskTemplate[]> => {
  await initializeBackendCheck();
  
  // For now, always use local templates since API doesn't have template endpoints
  return getLocalTaskTemplates();
};

// Add task template
export const addTaskTemplate = async (template: Omit<TaskTemplate, 'id'>): Promise<TaskTemplate> => {
  await initializeBackendCheck();
  
  const newTemplate: TaskTemplate = {
    ...template,
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
  };
  
  // For now, always use local storage for templates
  const templates = getLocalTaskTemplates();
  templates.push(newTemplate);
  saveLocalTaskTemplates(templates);
  return newTemplate;
};

// Force backend check (useful for retrying connection) - disabled
export const recheckBackendAvailability = async (): Promise<boolean> => {
  // Always return false for frontend-only operation
  return false;
};

// Get current backend status
export const getBackendStatus = (): boolean => {
  return isBackendAvailable;
};

// Initialize the service
initializeBackendCheck();
