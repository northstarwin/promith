/**
 * Updated Task Service - Now uses hybrid backend/localStorage system
 * This file provides compatibility with existing frontend components
 * while automatically falling back to localStorage when backend is unavailable
 */

import * as hybridService from './taskServiceHybrid';
import { Task } from '../data/types';

// Define the task template interface
export interface TaskTemplate {
  id: string;
  title: string;
  description: string;
  category: "FOH" | "BOH";
  subCategory: "cleaning" | "cutting" | "refilling";
  priority: "low" | "medium" | "high";
  estimatedTime: string;
}

// Wrapper functions that use the hybrid service
export const getAllTasks = async (): Promise<Task[]> => {
  try {
    return await hybridService.getAllTasks();
  } catch (error) {
    console.error('Error getting all tasks:', error);
    return [];
  }
};

export const getTasksByCategory = async (category: Task['category']): Promise<Task[]> => {
  try {
    return await hybridService.getTasksByCategory(category);
  } catch (error) {
    console.error('Error getting tasks by category:', error);
    return [];
  }
};

export const getTasksByStaff = async (staffId: string): Promise<Task[]> => {
  try {
    return await hybridService.getTasksByStaff(staffId);
  } catch (error) {
    console.error('Error getting tasks by staff:', error);
    return [];
  }
};

export const getTasksByStatus = async (status: Task['status']): Promise<Task[]> => {
  try {
    return await hybridService.getTasksByStatus(status);
  } catch (error) {
    console.error('Error getting tasks by status:', error);
    return [];
  }
};

export const addTask = async (task: Omit<Task, 'id' | 'createdAt' | 'completedAt'>): Promise<Task> => {
  try {
    return await hybridService.addTask(task);
  } catch (error) {
    console.error('Error adding task:', error);
    throw error;
  }
};

export const updateTask = async (taskId: string, updates: Partial<Task>): Promise<Task | null> => {
  try {
    return await hybridService.updateTask(taskId, updates);
  } catch (error) {
    console.error('Error updating task:', error);
    return null;
  }
};

export const deleteTask = async (taskId: string): Promise<boolean> => {
  try {
    return await hybridService.deleteTask(taskId);
  } catch (error) {
    console.error('Error deleting task:', error);
    return false;
  }
};

export const markTaskAsCompleted = async (taskId: string, completedBy: string): Promise<Task | null> => {
  try {
    return await hybridService.markTaskAsCompleted(taskId, completedBy);
  } catch (error) {
    console.error('Error marking task as completed:', error);
    return null;
  }
};

export const markTaskAsInProgress = async (taskId: string, startedBy: string): Promise<Task | null> => {
  try {
    return await hybridService.markTaskAsInProgress(taskId, startedBy);
  } catch (error) {
    console.error('Error marking task as in progress:', error);
    return null;
  }
};

export const getTaskTemplates = async (): Promise<TaskTemplate[]> => {
  try {
    return await hybridService.getTaskTemplates();
  } catch (error) {
    console.error('Error getting task templates:', error);
    return [];
  }
};

export const addTaskTemplate = async (template: Omit<TaskTemplate, 'id'>): Promise<TaskTemplate> => {
  try {
    return await hybridService.addTaskTemplate(template);
  } catch (error) {
    console.error('Error adding task template:', error);
    throw error;
  }
};

// Backend status functions
export const getBackendStatus = (): boolean => {
  return hybridService.getBackendStatus();
};

export const recheckBackendAvailability = async (): Promise<boolean> => {
  return await hybridService.recheckBackendAvailability();
};

// Legacy functions for backward compatibility
export const initializeMockTasks = async (staffData: any[]): Promise<void> => {
  // This function is now a no-op since the hybrid service handles initialization
  console.log('Mock task initialization handled by hybrid service');
};

export const generateTaskId = (): string => {
  return `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const createTaskFromTemplate = async (templateId: string, assignedBy: string, dueDate: string): Promise<Task> => {
  const templates = await getTaskTemplates();
  const template = templates.find(t => t.id === templateId);

  if (!template) {
    throw new Error(`Template with ID ${templateId} not found`);
  }

  const taskData: Omit<Task, 'id' | 'createdAt' | 'completedAt'> = {
    title: template.title,
    description: template.description,
    category: template.category,
    subCategory: template.subCategory,
    taskType: "daily",
    assignedBy,
    status: "unknown",
    priority: template.priority,
    dueDate,
    estimatedDuration: parseInt(template.estimatedTime) || 30,
    updatedAt: new Date().toISOString(),
  };

  return await addTask(taskData);
};

// Default export
export default {
  getAllTasks,
  getTasksByCategory,
  getTasksByStaff,
  getTasksByStatus,
  addTask,
  updateTask,
  deleteTask,
  markTaskAsCompleted,
  markTaskAsInProgress,
  getTaskTemplates,
  addTaskTemplate,
  getBackendStatus,
  recheckBackendAvailability,
  initializeMockTasks,
  generateTaskId,
  createTaskFromTemplate,
};
