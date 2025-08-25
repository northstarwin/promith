import { useState, useEffect } from 'react';
import { Task, Station, User } from '@/data/types';

// Mock data for development - replace with actual API calls
const mockStations: Station[] = [
  { id: 'station-1', name: 'Kitchen', description: 'Main cooking area', color: '#EF4444', isActive: true },
  { id: 'station-2', name: 'Bar', description: 'Beverage preparation', color: '#3B82F6', isActive: true },
  { id: 'station-3', name: 'Front of House', description: 'Customer service area', color: '#10B981', isActive: true },
  { id: 'station-4', name: 'Storage', description: 'Inventory and storage', color: '#F59E0B', isActive: true },
  { id: 'station-5', name: 'Cleaning', description: 'Maintenance and cleaning', color: '#8B5CF6', isActive: true },
  { id: 'station-6', name: 'Office', description: 'Administrative tasks', color: '#EC4899', isActive: true }
];

const mockUsers: User[] = [
  { id: 'user-1', name: 'John Manager', role: 'admin', permissions: ['task:create', 'task:review', 'task:assign', 'task:view_all'], hireDate: '2023-01-15' },
  { id: 'user-2', name: 'Sarah Chef', role: 'manager', permissions: ['task:create', 'task:assign', 'task:view_all'], hireDate: '2023-02-20' },
  { id: 'user-3', name: 'Mike Waiter', role: 'staff', permissions: ['task:view', 'task:complete'], hireDate: '2023-03-10' },
  { id: 'user-4', name: 'Lisa Bartender', role: 'staff', permissions: ['task:view', 'task:complete'], hireDate: '2023-04-05' },
  { id: 'user-5', name: 'Tom Cleaner', role: 'staff', permissions: ['task:view', 'task:complete'], hireDate: '2023-05-12' }
];

const mockTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Clean Kitchen Equipment',
    description: 'Deep clean all kitchen equipment including ovens, grills, and prep surfaces',
    type: 'daily',
    status: 'unknown',
    assignedTo: ['user-3'],
    assignedBy: 'user-1',
    stationId: 'station-1',
    createdAt: '2025-01-20T08:00:00Z',
    updatedAt: '2025-01-20T08:00:00Z',
    days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
    estimatedMinutes: 45
  },
  {
    id: 'task-2',
    title: 'Stock Bar Inventory',
    description: 'Check and restock all bar supplies including liquor, mixers, and garnishes',
    type: 'daily',
    status: 'submitted',
    assignedTo: ['user-4'],
    assignedBy: 'user-2',
    stationId: 'station-2',
    createdAt: '2025-01-20T09:00:00Z',
    updatedAt: '2025-01-20T10:30:00Z',
    days: ['monday', 'wednesday', 'friday'],
    estimatedMinutes: 30
  },
  {
    id: 'task-3',
    title: 'Prepare for VIP Event',
    description: 'Set up dining room for tonight\'s VIP customer event - 20 guests',
    type: 'priority',
    status: 'done',
    assignedTo: ['user-3'],
    assignedBy: 'user-1',
    stationId: 'station-3',
    createdAt: '2025-01-19T14:00:00Z',
    updatedAt: '2025-01-20T16:00:00Z',
    completedAt: '2025-01-20T16:00:00Z',
    instanceCount: 1,
    estimatedMinutes: 60,
    imageProof: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5WSVAgU2V0dXA8L3RleHQ+PC9zdmc+'
  },
  {
    id: 'task-4',
    title: 'Weekly Storage Organization',
    description: 'Organize storage room, check expiration dates, and update inventory logs',
    type: 'priority',
    status: 'done',
    assignedTo: ['user-5'],
    assignedBy: 'user-2',
    stationId: 'station-4',
    createdAt: '2025-01-18T10:00:00Z',
    updatedAt: '2025-01-19T15:00:00Z',
    completedAt: '2025-01-19T15:00:00Z',
    reviewedAt: '2025-01-19T16:00:00Z',
    reviewedBy: 'user-1',
    instanceCount: 1,
    estimatedMinutes: 90
  },
  {
    id: 'task-5',
    title: 'Sanitize Dining Tables',
    description: 'Clean and sanitize all dining tables and chairs according to health standards',
    type: 'daily',
    status: 'declined',
    assignedTo: ['user-5'],
    assignedBy: 'user-1',
    stationId: 'station-3',
    createdAt: '2025-01-19T12:00:00Z',
    updatedAt: '2025-01-20T11:00:00Z',
    completedAt: '2025-01-20T11:00:00Z',
    reviewedAt: '2025-01-20T12:00:00Z',
    reviewedBy: 'user-2',
    rejectionReason: 'Tables were not properly sanitized. Some spots were missed on tables 5 and 7.',
    days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
    estimatedMinutes: 25
  },
  {
    id: 'task-6',
    title: 'Update Menu Descriptions',
    description: 'Review and update menu item descriptions with allergen information',
    type: 'priority',
    status: 'unknown',
    assignedTo: ['user-2'],
    assignedBy: 'user-1',
    stationId: 'station-6',
    createdAt: '2025-01-20T11:00:00Z',
    updatedAt: '2025-01-20T11:00:00Z',
    instanceCount: 1,
    estimatedMinutes: 120,
    instructions: 'Make sure to include all allergen warnings as per the new regulations'
  }
];

export const useTasks = () => {
  const [tasks, setTasks] = useState<Task[]>(mockTasks);
  const [stations] = useState<Station[]>(mockStations);
  const [users] = useState<User[]>(mockUsers);
  const [loading, setLoading] = useState(false);

  // Simulate API delay
  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const createTask = async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    setLoading(true);
    await delay(500); // Simulate API call
    
    const newTask: Task = {
      ...taskData,
      id: `task-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    setTasks(prev => [newTask, ...prev]);
    setLoading(false);
    return newTask;
  };

  const updateTask = async (taskId: string, updates: Partial<Task>) => {
    setLoading(true);
    await delay(300);
    
    setTasks(prev => prev.map(task => 
      task.id === taskId 
        ? { ...task, ...updates, updatedAt: new Date().toISOString() }
        : task
    ));
    setLoading(false);
  };

  const deleteTask = async (taskId: string) => {
    setLoading(true);
    await delay(300);
    
    setTasks(prev => prev.filter(task => task.id !== taskId));
    setLoading(false);
  };

  const completeTask = async (taskId: string, imageProof?: string) => {
    await updateTask(taskId, {
      status: 'done',
      completedAt: new Date().toISOString(),
      imageProof
    });
  };

  const reviewTask = async (taskId: string, approved: boolean, reason?: string) => {
    const updates: Partial<Task> = {
      status: approved ? 'done' : 'declined',
      reviewedAt: new Date().toISOString(),
      reviewedBy: 'user-1' // This should be the current user's ID
    };

    if (!approved && reason) {
      updates.rejectionReason = reason;
      updates.status = 'unknown'; // Reset to unknown for rework
    }

    await updateTask(taskId, updates);
  };

  const startTask = async (taskId: string) => {
    await updateTask(taskId, {
      status: 'submitted'
    });
  };

  return {
    tasks,
    stations,
    users,
    loading,
    createTask,
    updateTask,
    deleteTask,
    completeTask,
    reviewTask,
    startTask
  };
};
