import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Badge } from './ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Calendar, Clock, User, Filter, Plus, ChefHat } from 'lucide-react';
import { Task, CreateTaskData, PrepItem, MenuItem } from '../data/types';

const TasksTab = () => {
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: '1',
      title: 'Clean kitchen equipment',
      description: 'Deep clean all kitchen equipment including ovens, fryers, and prep surfaces',
      category: 'cleaning',
      type: 'daily',
      priority: 'high',
      status: 'pending',
      assignedTo: ['staff-1'],
      assignedBy: 'manager-1',
      dueDate: '2025-08-12T10:00:00Z',
      estimatedDuration: 120,
      createdAt: '2025-08-11T08:00:00Z',
      updatedAt: '2025-08-11T08:00:00Z'
    },
    {
      id: '2',
      title: 'Inventory count',
      description: 'Complete inventory count for all dry goods',
      category: 'other',
      type: 'priority',
      priority: 'medium',
      status: 'in_progress',
      assignedTo: ['staff-2'],
      assignedBy: 'manager-1',
      dueDate: '2025-08-12T16:00:00Z',
      estimatedDuration: 90,
      createdAt: '2025-08-11T07:00:00Z',
      updatedAt: '2025-08-11T07:00:00Z'
    },
    {
      id: '3',
      title: 'Prepare pizza bases',
      description: 'Make 50 pizza bases for lunch service',
      category: 'BOH',
      type: 'prep',
      priority: 'high',
      status: 'pending',
      assignedTo: ['chef-1'],
      assignedBy: 'manager-1',
      dueDate: '2025-08-12T09:00:00Z',
      estimatedDuration: 90,
      createdAt: '2025-08-11T07:00:00Z',
      updatedAt: '2025-08-11T07:00:00Z',
      prepItem: {
        menuItemId: '1',
        itemName: 'Pizza Base',
        quantity: 50,
        unit: 'pieces',
        targetAmount: 50,
        currentAmount: 0
      }
    }
  ]);

  const [filters, setFilters] = useState({
    type: '',
    category: '',
    priority: '',
    status: '',
    assignedTo: ''
  });

  const [newTask, setNewTask] = useState<CreateTaskData>({
    title: '',
    description: '',
    category: 'other',
    type: 'daily',
    priority: 'medium',
    assignedTo: [],
    dueDate: '',
    estimatedDuration: 30
  });

  const [prepTask, setPrepTask] = useState<CreateTaskData>({
    title: '',
    description: '',
    category: 'BOH',
    type: 'prep',
    priority: 'high',
    assignedTo: [],
    dueDate: '',
    estimatedDuration: 60,
    prepItem: {
      menuItemId: '',
      itemName: '',
      quantity: 1,
      unit: 'pieces',
      targetAmount: 1,
      currentAmount: 0
    }
  });

  const [menuItems] = useState<MenuItem[]>([
    { id: '1', name: 'Pizza Base', description: 'Fresh pizza dough base', price: 0, category: 'Prep', available: true, isPrep: true },
    { id: '2', name: 'Boiled Rice', description: 'Pre-cooked rice for dishes', price: 0, category: 'Prep', available: true, isPrep: true },
    { id: '3', name: 'Pasta Sauce', description: 'Homemade tomato sauce', price: 0, category: 'Prep', available: true, isPrep: true },
    { id: '4', name: 'Chopped Vegetables', description: 'Pre-cut vegetables for cooking', price: 0, category: 'Prep', available: true, isPrep: true }
  ]);

  const [staffMembers] = useState([
    { id: 'chef-1', name: 'Head Chef' },
    { id: 'sous-chef-1', name: 'Sous Chef' },
    { id: 'prep-cook-1', name: 'Prep Cook 1' },
    { id: 'prep-cook-2', name: 'Prep Cook 2' },
    { id: 'staff-1', name: 'Kitchen Staff 1' },
    { id: 'staff-2', name: 'Kitchen Staff 2' }
  ]);

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isPrepDialogOpen, setIsPrepDialogOpen] = useState(false);

  const priorityColors = {
    low: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-orange-100 text-orange-800'
  };

  const statusColors = {
    pending: 'bg-gray-100 text-gray-800',
    in_progress: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    created: 'bg-purple-100 text-purple-800',
    assigned: 'bg-blue-100 text-blue-800',
    'in-progress': 'bg-blue-100 text-blue-800',
    'review-pending': 'bg-yellow-100 text-yellow-800'
  };

  const categoryColors = {
    cleaning: 'bg-blue-100 text-blue-800',
    cutting: 'bg-purple-100 text-purple-800',
    refilling: 'bg-teal-100 text-teal-800',
    prep: 'bg-orange-100 text-orange-800',
    other: 'bg-gray-100 text-gray-800'
  };

  const units = [
    { value: 'pieces', label: 'Pieces' },
    { value: 'kg', label: 'Kilograms' },
    { value: 'grams', label: 'Grams' },
    { value: 'ml', label: 'Milliliters' }
  ];

  const filteredTasks = tasks.filter(task => {
    return (
      (!filters.type || task.type === filters.type) &&
      (!filters.category || task.category === filters.category) &&
      (!filters.priority || task.priority === filters.priority) &&
      (!filters.status || task.status === filters.status) &&
      (!filters.assignedTo || task.assignedTo?.includes(filters.assignedTo))
    );
  });

  const handleCreateTask = () => {
    if (newTask.title && newTask.dueDate) {
      const task: Task = {
        id: Date.now().toString(),
        title: newTask.title,
        description: newTask.description || '',
        category: newTask.category,
        type: newTask.type,
        priority: newTask.priority,
        status: 'pending',
        assignedTo: newTask.assignedTo || [],
        assignedBy: 'current-user',
        dueDate: newTask.dueDate,
        estimatedDuration: newTask.estimatedDuration || 30,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setTasks([...tasks, task]);
      setNewTask({
        title: '',
        description: '',
        category: 'other',
        type: 'daily',
        priority: 'medium',
        assignedTo: [],
        dueDate: '',
        estimatedDuration: 30
      });
      setIsCreateDialogOpen(false);
    }
  };

  const handleCreatePrepTask = () => {
    if (prepTask.prepItem?.menuItemId && prepTask.prepItem?.targetAmount) {
      // Auto-generate title based on prep item
      const selectedMenuItem = menuItems.find(item => item.id === prepTask.prepItem?.menuItemId);
      const autoTitle = `Prepare ${prepTask.prepItem.targetAmount}${prepTask.prepItem.unit} ${selectedMenuItem?.name || prepTask.prepItem.itemName}`;
      
      const task: Task = {
        id: Date.now().toString(),
        title: autoTitle,
        description: prepTask.description || '',
        category: 'BOH',
        type: 'prep',
        priority: prepTask.priority,
        status: 'unknown',
        assignedTo: prepTask.assignedTo || [],
        assignedBy: 'current-user',
        dueDate: prepTask.dueDate,
        estimatedDuration: prepTask.estimatedDuration || 60,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        prepItem: prepTask.prepItem
      };
      setTasks([...tasks, task]);
      // Reset form
      setPrepTask({
        title: '',
        description: '',
        category: 'BOH',
        type: 'prep',
        priority: 'high',
        assignedTo: [],
        dueDate: '',
        estimatedDuration: 60,
        prepItem: {
          menuItemId: '',
          itemName: '',
          quantity: 1,
          unit: 'pieces',
          targetAmount: 1,
          currentAmount: 0
        }
      });
      setIsPrepDialogOpen(false);
    }
  };

  const handleMenuItemChange = (menuItemId: string) => {
    const selectedItem = menuItems.find(item => item.id === menuItemId);
    if (selectedItem) {
      setPrepTask(prev => ({
        ...prev,
        title: `Prepare ${selectedItem.name}`,
        description: `Prepare ${selectedItem.name} for restaurant service`,
        prepItem: {
          ...prev.prepItem!,
          menuItemId,
          itemName: selectedItem.name
        }
      }));
    }
  };

  const handleStatusChange = (taskId: string, status: Task['status']) => {
    setTasks(tasks.map(task => {
      if (task.id === taskId) {
        const updatedTask = { ...task, status, updatedAt: new Date().toISOString() };
        
        // If completing a prep task, this would trigger inventory update
        if (status === 'completed' && task.type === 'prep' && task.prepItem) {
          console.log('Prep task completed - updating inventory:', task.prepItem);
          // Here you would call your inventory update API
        }
        
        return updatedTask;
      }
      return task;
    }));
  };

  const getStaffName = (staffId: string) => {
    const staff = staffMembers.find(s => s.id === staffId);
    return staff ? staff.name : staffId;
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Task Management</h2>
        <div className="flex gap-2">
          <Dialog open={isPrepDialogOpen} onOpenChange={setIsPrepDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-orange-600 hover:bg-orange-700">
                <ChefHat className="w-4 h-4 mr-2" />
                Add Prep Task
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create Prep Task</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="menuItem">Prep Item</Label>
                  <Select 
                    value={prepTask.prepItem?.menuItemId || ''} 
                    onValueChange={handleMenuItemChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select prep item" />
                    </SelectTrigger>
                    <SelectContent>
                      {menuItems.filter(item => item.isPrep).map(item => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Textarea
                    id="description"
                    value={prepTask.description}
                    onChange={(e) => setPrepTask(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Additional instructions or notes"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="quantity">Quantity to Make</Label>
                    <Input
                      id="quantity"
                      type="number"
                      min="1"
                      max="999"
                      value={prepTask.prepItem?.targetAmount || 1}
                      onChange={(e) => setPrepTask(prev => ({
                        ...prev,
                        prepItem: {
                          ...prev.prepItem!,
                          targetAmount: parseInt(e.target.value) || 1,
                          quantity: parseInt(e.target.value) || 1
                        }
                      }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="unit">Unit</Label>
                    <Select 
                      value={prepTask.prepItem?.unit || 'pieces'} 
                      onValueChange={(value: 'ml' | 'kg' | 'grams' | 'pieces') => 
                        setPrepTask(prev => ({
                          ...prev,
                          prepItem: {
                            ...prev.prepItem!,
                            unit: value
                          }
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {units.map(unit => (
                          <SelectItem key={unit.value} value={unit.value}>
                            {unit.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="assignedTo">Assign To Chef</Label>
                  <Select 
                    value={prepTask.assignedTo?.[0] || ''} 
                    onValueChange={(value) => setPrepTask(prev => ({ ...prev, assignedTo: [value] }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select chef" />
                    </SelectTrigger>
                    <SelectContent>
                      {staffMembers
                        .filter(staff => staff.name.toLowerCase().includes('chef') || staff.name.toLowerCase().includes('cook'))
                        .map(staff => (
                        <SelectItem key={staff.id} value={staff.id}>
                          {staff.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="priority">Priority</Label>
                    <Select 
                      value={prepTask.priority} 
                      onValueChange={(value: 'low' | 'medium' | 'high') => 
                        setPrepTask(prev => ({ ...prev, priority: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="estimatedDuration">Duration (minutes)</Label>
                    <Input
                      id="estimatedDuration"
                      type="number"
                      min="5"
                      max="480"
                      value={prepTask.estimatedDuration}
                      onChange={(e) => setPrepTask(prev => ({ 
                        ...prev, 
                        estimatedDuration: parseInt(e.target.value) || 60 
                      }))}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="dueDate">Due Date & Time</Label>
                  <Input
                    id="dueDate"
                    type="datetime-local"
                    value={prepTask.dueDate}
                    onChange={(e) => setPrepTask(prev => ({ ...prev, dueDate: e.target.value }))}
                  />
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => setIsPrepDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleCreatePrepTask}
                    disabled={!prepTask.prepItem?.menuItemId || !prepTask.prepItem?.targetAmount}
                  >
                    Create Prep Task
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Task
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Create New Task</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    placeholder="Task title"
                  />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                    placeholder="Task description"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select value={newTask.category} onValueChange={(value) => setNewTask({ ...newTask, category: value as Task['category'] })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cleaning">Cleaning</SelectItem>
                        <SelectItem value="cutting">Cutting</SelectItem>
                        <SelectItem value="refilling">Refilling</SelectItem>
                        <SelectItem value="prep">Prep</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="priority">Priority</Label>
                    <Select value={newTask.priority} onValueChange={(value) => setNewTask({ ...newTask, priority: value as Task['priority'] })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="assignedTo">Assigned To</Label>
                  <Select value={newTask.assignedTo?.[0] || ''} onValueChange={(value) => setNewTask({ ...newTask, assignedTo: [value] })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select staff member" />
                    </SelectTrigger>
                    <SelectContent>
                      {staffMembers.map(staff => (
                        <SelectItem key={staff.id} value={staff.id}>
                          {staff.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="dueDate">Due Date</Label>
                  <Input
                    id="dueDate"
                    type="datetime-local"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="estimatedDuration">Estimated Duration (minutes)</Label>
                  <Input
                    id="estimatedDuration"
                    type="number"
                    value={newTask.estimatedDuration}
                    onChange={(e) => setNewTask({ ...newTask, estimatedDuration: parseInt(e.target.value) })}
                  />
                </div>
                <Button onClick={handleCreateTask} className="w-full">
                  Create Task
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <Label>Type</Label>
              <Select value={filters.type} onValueChange={(value) => setFilters({ ...filters, type: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All types</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="priority">Priority</SelectItem>
                  <SelectItem value="prep">Prep</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Category</Label>
              <Select value={filters.category} onValueChange={(value) => setFilters({ ...filters, category: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All categories</SelectItem>
                  <SelectItem value="cleaning">Cleaning</SelectItem>
                  <SelectItem value="cutting">Cutting</SelectItem>
                  <SelectItem value="refilling">Refilling</SelectItem>
                  <SelectItem value="prep">Prep</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Priority</Label>
              <Select value={filters.priority} onValueChange={(value) => setFilters({ ...filters, priority: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="All priorities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All priorities</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={filters.status} onValueChange={(value) => setFilters({ ...filters, status: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button variant="outline" onClick={() => setFilters({ type: '', category: '', priority: '', status: '', assignedTo: '' })}>
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tasks List */}
      <div className="space-y-4">
        {filteredTasks.map((task) => (
          <Card key={task.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold">{task.title}</h3>
                    {task.category && <Badge className={categoryColors[task.category]}>{task.category}</Badge>}
                    {task.priority && <Badge className={priorityColors[task.priority]}>{task.priority}</Badge>}
                    <Badge className={statusColors[task.status]}>{task.status}</Badge>
                    {task.type === 'prep' && <ChefHat className="w-4 h-4 text-orange-600" />}
                  </div>
                  {task.description && (
                    <p className="text-gray-600 mb-2">{task.description}</p>
                  )}
                  {task.prepItem && (
                    <div className="bg-orange-50 p-3 rounded-lg mb-2">
                      <h4 className="font-medium text-orange-800 mb-1">Prep Details</h4>
                      <p className="text-sm text-orange-700">
                        Item: {task.prepItem.itemName}
                      </p>
                      <p className="text-sm text-orange-700">
                        Target: {task.prepItem.targetAmount} {task.prepItem.unit}
                      </p>
                      <p className="text-sm text-orange-700">
                        Current: {task.prepItem.currentAmount || 0} {task.prepItem.unit}
                      </p>
                    </div>
                  )}
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    {task.assignedTo && task.assignedTo.length > 0 && (
                      <span className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        {task.assignedTo.map(id => getStaffName(id)).join(', ')}
                      </span>
                    )}
                    {task.dueDate && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}
                    {task.estimatedDuration && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {task.estimatedDuration}m
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  {task.status !== 'completed' && task.status !== 'approved' && (
                    <Button
                      size="sm"
                      onClick={() => handleStatusChange(task.id, 'completed')}
                    >
                      Complete
                    </Button>
                  )}
                  {task.status === 'pending' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(task.id, 'in_progress')}
                    >
                      Start
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredTasks.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No tasks found matching the current filters.
        </div>
      )}
    </div>
  );
};

export default TasksTab;
