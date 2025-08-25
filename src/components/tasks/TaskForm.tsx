import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Task, Station, User as UserType } from '@/data/types';

interface TaskFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  stations: Station[];
  users: UserType[];
  currentUser: UserType;
  task?: Task; // For editing
}

const TaskForm: React.FC<TaskFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  stations,
  users,
  currentUser,
  task
}) => {
  console.log('TaskForm render:', { isOpen, stations: stations.length, users: users.length }); // Debug log
  
  const [formData, setFormData] = useState({
    title: task?.title || '',
    description: task?.description || '',
    type: task?.type || 'daily' as 'daily' | 'priority',
    assignedTo: task?.assignedTo || [] as string[],
    stationId: task?.stationId || '',
    days: task?.days || [] as string[],
    instanceCount: task?.instanceCount || 1,
    instructions: task?.instructions || '',
    estimatedMinutes: task?.estimatedMinutes || 0
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const dayOptions = [
    { id: 'monday', label: 'Monday' },
    { id: 'tuesday', label: 'Tuesday' },
    { id: 'wednesday', label: 'Wednesday' },
    { id: 'thursday', label: 'Thursday' },
    { id: 'friday', label: 'Friday' },
    { id: 'saturday', label: 'Saturday' },
    { id: 'sunday', label: 'Sunday' }
  ];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }
    if (!formData.assignedTo) {
      newErrors.assignedTo = 'Please assign the task to someone';
    }
    if (!formData.stationId) {
      newErrors.stationId = 'Please select a station';
    }
    if (formData.type === 'daily' && formData.days.length === 0) {
      newErrors.days = 'Please select at least one day for daily tasks';
    }
    if (formData.type === 'priority' && formData.instanceCount < 1) {
      newErrors.instanceCount = 'Instance count must be at least 1';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'> = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      type: formData.type,
      status: 'pending',
      assignedTo: formData.assignedTo,
      assignedBy: currentUser.id,
      stationId: formData.stationId,
      instructions: formData.instructions.trim() || undefined,
      estimatedMinutes: formData.estimatedMinutes > 0 ? formData.estimatedMinutes : undefined,
      ...(formData.type === 'daily' ? { days: formData.days as any } : {}),
      ...(formData.type === 'priority' ? { instanceCount: formData.instanceCount } : {})
    };

    onSubmit(taskData);
    handleClose();
  };

  const handleClose = () => {
    setFormData({
      title: '',
      description: '',
      type: 'daily',
      assignedTo: [],
      stationId: '',
      days: [],
      instanceCount: 1,
      instructions: '',
      estimatedMinutes: 0
    });
    setErrors({});
    onClose();
  };

  const handleDayChange = (dayId: string, checked: boolean) => {
    if (checked) {
      setFormData(prev => ({
        ...prev,
        days: [...prev.days, dayId]
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        days: prev.days.filter(day => day !== dayId)
      }));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {task ? 'Edit Task' : 'Create New Task'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Basic Information */}
          <div>
            <Label htmlFor="title">Task Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Enter task title"
              className={errors.title ? 'border-red-500' : ''}
            />
            {errors.title && <p className="text-sm text-red-500 mt-1">{errors.title}</p>}
          </div>

          <div>
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Describe what needs to be done"
              rows={3}
              className={errors.description ? 'border-red-500' : ''}
            />
            {errors.description && <p className="text-sm text-red-500 mt-1">{errors.description}</p>}
          </div>

          {/* Assignment and Location */}
          <div className="grid grid-cols-1 gap-4">
            <div>
              <Label htmlFor="assignedTo">Assign To *</Label>
              <Select
                value={formData.assignedTo.length > 0 ? formData.assignedTo[0] : ''}
                onValueChange={(value) => setFormData(prev => ({ ...prev, assignedTo: [value] }))}
              >
                <SelectTrigger className={errors.assignedTo ? 'border-red-500' : ''}>
                  <SelectValue placeholder="Select staff member" />
                </SelectTrigger>
                <SelectContent>
                  {users
                    .filter(user => user.role === 'staff' || user.role === 'manager')
                    .map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {errors.assignedTo && <p className="text-sm text-red-500 mt-1">{errors.assignedTo}</p>}
            </div>

            <div>
              <Label htmlFor="stationId">Station *</Label>
              <Select
                value={formData.stationId}
                onValueChange={(value) => setFormData(prev => ({ ...prev, stationId: value }))}
              >
                <SelectTrigger className={errors.stationId ? 'border-red-500' : ''}>
                  <SelectValue placeholder="Select station" />
                </SelectTrigger>
                <SelectContent>
                  {stations
                    .filter(station => station.isActive)
                    .map((station) => (
                      <SelectItem key={station.id} value={station.id}>
                        <div className="flex items-center space-x-2">
                          <div 
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: station.color }}
                          />
                          <span>{station.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {errors.stationId && <p className="text-sm text-red-500 mt-1">{errors.stationId}</p>}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit">
              {task ? 'Update Task' : 'Create Task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default TaskForm;
