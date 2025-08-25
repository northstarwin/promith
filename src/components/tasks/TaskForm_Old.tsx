import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Calendar, Clock, AlertTriangle, Users, MapPin, Wrench, Upload, Info, CheckCircle, Star } from 'lucide-react';
import { Task, Station, User as UserType } from '@/data/types';

interface TaskFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  stations: Station[];
  users: UserType[];
  currentUser: UserType;
  task?: Task; // For editing
  loading?: boolean; // Add loading state
}

const TaskForm: React.FC<TaskFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  stations,
  users,
  currentUser,
  task,
  loading = false
}) => {
  console.log('TaskForm render:', { isOpen, stations: stations.length, users: users.length }); // Debug log
  
  const [formData, setFormData] = useState({
    // Basic Information
    title: task?.title || '',
    description: task?.description || '',
    task_type: task?.type || 'daily' as 'daily' | 'priority',
    category: task?.category || 'other' as 'cleaning' | 'cutting' | 'refilling' | 'other',
    
    // Assignment
    assigned_to_primary: task?.assignedTo || '',
    assigned_to_secondary: '', // New field for second assignee
    station_id: task?.stationId || '',
    location: '', // Specific location within station
    
    // Status & Priority
    priority_level: 'medium' as 'low' | 'medium' | 'high' | 'urgent',
    
    // Dates & Time
    estimated_duration_minutes: task?.estimatedMinutes || 30,
    due_by_end_of_shift: true,
    due_time: '18:00', // End of shift by default
    reminder_minutes: 60, // Minutes before due time
    
    // Daily Task Fields
    days: task?.days || [] as string[],
    is_recurring: task?.type === 'daily',
    
    // Priority Task Fields
    instance_count: task?.instanceCount || 1,
    total_instances: task?.instanceCount || 1,
    
    // Additional Requirements
    instructions: task?.instructions || '',
    equipment_needed: [] as string[],
    skills_required: [] as string[],
    requires_approval: true,
    image_required: true,
    safety_requirements: [] as string[],
    
    // New Restaurant-Specific Fields
    completion_criteria: '', // What defines task completion
    quality_standards: '', // Quality expectations
    health_safety_notes: '', // Food safety, hygiene requirements
    customer_impact: 'none' as 'none' | 'low' | 'medium' | 'high', // Customer visibility/impact
    peak_hours_restriction: false, // Can't be done during peak hours
    temperature_sensitive: false, // Temperature-controlled environment needed
    food_handling: false, // Involves food handling
    cash_handling: false, // Involves cash/payment processing
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const dayOptions = [
    { id: 'monday', label: 'Monday', short: 'Mon' },
    { id: 'tuesday', label: 'Tuesday', short: 'Tue' },
    { id: 'wednesday', label: 'Wednesday', short: 'Wed' },
    { id: 'thursday', label: 'Thursday', short: 'Thu' },
    { id: 'friday', label: 'Friday', short: 'Fri' },
    { id: 'saturday', label: 'Saturday', short: 'Sat' },
    { id: 'sunday', label: 'Sunday', short: 'Sun' }
  ];

  const categoryOptions = [
    { value: 'cleaning', label: 'Cleaning & Sanitation', icon: '🧽', color: 'bg-blue-100 text-blue-800' },
    { value: 'cutting', label: 'Food Preparation', icon: '🔪', color: 'bg-green-100 text-green-800' },
    { value: 'refilling', label: 'Inventory & Restocking', icon: '📦', color: 'bg-purple-100 text-purple-800' },
    { value: 'other', label: 'General Operations', icon: '⚙️', color: 'bg-gray-100 text-gray-800' }
  ];

  const priorityOptions = [
    { value: 'low', label: 'Low', color: 'bg-green-100 text-green-800', icon: '⬇️', description: 'Can be completed when convenient' },
    { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-800', icon: '➡️', description: 'Normal priority, complete during shift' },
    { value: 'high', label: 'High', color: 'bg-orange-100 text-orange-800', icon: '⬆️', description: 'Important, complete soon' },
    { value: 'urgent', label: 'Urgent', color: 'bg-red-100 text-red-800', icon: '🚨', description: 'Critical, immediate attention required' }
  ];

  const customerImpactOptions = [
    { value: 'none', label: 'No Impact', description: 'Back-of-house task, customers won\'t notice' },
    { value: 'low', label: 'Low Impact', description: 'Minimal customer visibility' },
    { value: 'medium', label: 'Medium Impact', description: 'Customers may notice if not done properly' },
    { value: 'high', label: 'High Impact', description: 'Directly affects customer experience' }
  ];

  const commonEquipment = [
    'Cleaning supplies', 'Safety gloves', 'Apron', 'Hair net', 'Sanitizer',
    'Mop and bucket', 'Vacuum cleaner', 'Disinfectant', 'Paper towels', 'Trash bags',
    'Kitchen utensils', 'Cutting boards', 'Food containers', 'Labels', 'Thermometer',
    'Cash register', 'POS system', 'Credit card reader', 'Calculator', 'Receipt paper'
  ];

  const commonSkills = [
    'Food safety certification', 'Customer service', 'Equipment operation', 'Cleaning protocols',
    'Inventory management', 'Cash handling', 'Time management', 'Team communication',
    'HACCP knowledge', 'Allergen awareness', 'Portion control', 'Menu knowledge',
    'Conflict resolution', 'Multi-tasking', 'Attention to detail', 'Physical stamina'
  ];

  const safetyRequirements = [
    'Hand washing before task', 'Use of protective equipment', 'Temperature monitoring',
    'Cross-contamination prevention', 'Chemical safety protocols', 'Slip/fall prevention',
    'Fire safety awareness', 'Emergency procedures knowledge', 'First aid certified',
    'Allergen handling protocols', 'Sanitation standards', 'Equipment safety checks'
  ];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Task title is required';
    }
    if (!formData.description.trim()) {
      newErrors.description = 'Task description is required';
    }
    if (!formData.assigned_to_primary) {
      newErrors.assigned_to_primary = 'Please assign the task to someone';
    }
    if (!formData.station_id) {
      newErrors.station_id = 'Please select a work station';
    }
    if (formData.task_type === 'daily' && formData.days.length === 0) {
      newErrors.days = 'Please select at least one day for daily tasks';
    }
    if (formData.task_type === 'priority' && formData.instance_count < 1) {
      newErrors.instance_count = 'Instance count must be at least 1';
    }
    if (formData.estimated_duration_minutes < 5) {
      newErrors.estimated_duration_minutes = 'Estimated time must be at least 5 minutes';
    }
    if (formData.estimated_duration_minutes > 480) {
      newErrors.estimated_duration_minutes = 'Estimated time cannot exceed 8 hours (480 minutes)';
    }
    if (!formData.completion_criteria.trim()) {
      newErrors.completion_criteria = 'Please specify what defines task completion';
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
      type: formData.task_type,
      status: 'pending',
      assignedTo: formData.assigned_to_primary,
      assignedBy: currentUser.id,
      stationId: formData.station_id,
      category: formData.category,
      instructions: formData.instructions.trim() || undefined,
      estimatedMinutes: formData.estimated_duration_minutes > 0 ? formData.estimated_duration_minutes : undefined,
      ...(formData.task_type === 'daily' ? { days: formData.days as any } : {}),
      ...(formData.task_type === 'priority' ? { instanceCount: formData.instance_count } : {})
    };

    onSubmit(taskData);
    handleClose();
  };

  const handleClose = () => {
    setFormData({
      // Basic Information
      title: '',
      description: '',
      task_type: 'daily' as 'daily' | 'priority',
      category: 'other' as 'cleaning' | 'cutting' | 'refilling' | 'other',
      
      // Assignment
      assigned_to_primary: '',
      assigned_to_secondary: '',
      station_id: '',
      location: '',
      
      // Status & Priority
      priority_level: 'medium' as 'low' | 'medium' | 'high' | 'urgent',
      
      // Dates & Time
      estimated_duration_minutes: 30,
      due_by_end_of_shift: true,
      due_time: '18:00',
      reminder_minutes: 60,
      
      // Daily Task Fields
      days: [] as string[],
      is_recurring: true,
      
      // Priority Task Fields
      instance_count: 1,
      total_instances: 1,
      
      // Additional Requirements
      instructions: '',
      equipment_needed: [] as string[],
      skills_required: [] as string[],
      requires_approval: true,
      image_required: true,
      safety_requirements: [] as string[],
      
      // New Restaurant-Specific Fields
      completion_criteria: '',
      quality_standards: '',
      health_safety_notes: '',
      customer_impact: 'none' as 'none' | 'low' | 'medium' | 'high',
      peak_hours_restriction: false,
      temperature_sensitive: false,
      food_handling: false,
      cash_handling: false,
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
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            {task ? 'Edit Task' : 'Create New Task'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Basic Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <Label htmlFor="title">Task Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="e.g., Clean kitchen equipment, Update menu items"
                    className={errors.title ? 'border-red-500' : ''}
                  />
                  {errors.title && <p className="text-sm text-red-500 mt-1">{errors.title}</p>}
                </div>

                <div className="md:col-span-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Provide detailed instructions on what needs to be done..."
                    rows={3}
                    className={errors.description ? 'border-red-500' : ''}
                  />
                  {errors.description && <p className="text-sm text-red-500 mt-1">{errors.description}</p>}
                </div>

                <div>
                  <Label>Task Type *</Label>
                  <RadioGroup
                    value={formData.type}
                    onValueChange={(value) => setFormData(prev => ({ 
                      ...prev, 
                      type: value as 'daily' | 'priority',
                      isRecurring: value === 'daily'
                    }))}
                    className="flex gap-6 mt-2"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="daily" id="daily" />
                      <Label htmlFor="daily" className="cursor-pointer">Daily Task</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="priority" id="priority" />
                      <Label htmlFor="priority" className="cursor-pointer">Priority Task</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div>
                  <Label>Priority Level *</Label>
                  <Select
                    value={formData.priority}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, priority: value as any }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      {priorityOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          <div className="flex items-center gap-2">
                            <span>{option.icon}</span>
                            <Badge className={option.color}>{option.label}</Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Assignment Information */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Users className="h-4 w-4" />
                Assignment & Location
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="assignedTo">Primary Assignee *</Label>
                  <Select
                    value={formData.assignedTo}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, assignedTo: value }))}
                  >
                    <SelectTrigger className={errors.assignedTo ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Select primary staff member" />
                    </SelectTrigger>
                    <SelectContent>
                      {users
                        .filter(user => user.role === 'staff' || user.role === 'manager')
                        .map((user) => (
                          <SelectItem key={user.id} value={user.id}>
                            <div className="flex items-center gap-2">
                              <span>{user.name}</span>
                              <Badge variant="outline">{user.role}</Badge>
                            </div>
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  {errors.assignedTo && <p className="text-sm text-red-500 mt-1">{errors.assignedTo}</p>}
                </div>

                <div>
                  <Label htmlFor="assignedToSecondary">Secondary Assignee (Optional)</Label>
                  <Select
                    value={formData.assignedToSecondary}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, assignedToSecondary: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select secondary staff member" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">None</SelectItem>
                      {users
                        .filter(user => (user.role === 'staff' || user.role === 'manager') && user.id !== formData.assignedTo)
                        .map((user) => (
                          <SelectItem key={user.id} value={user.id}>
                            <div className="flex items-center gap-2">
                              <span>{user.name}</span>
                              <Badge variant="outline">{user.role}</Badge>
                            </div>
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="stationId">Work Station *</Label>
                  <Select
                    value={formData.stationId}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, stationId: value }))}
                  >
                    <SelectTrigger className={errors.stationId ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Select work station" />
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
                              <span className="text-sm text-gray-500">• {station.description}</span>
                            </div>
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  {errors.stationId && <p className="text-sm text-red-500 mt-1">{errors.stationId}</p>}
                </div>

                <div>
                  <Label htmlFor="location">Specific Location</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="e.g., Grill area, Table 5, Storage room B"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Schedule & Timing */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Schedule & Timing
              </h3>
              
              {formData.type === 'daily' && (
                <div className="mb-4">
                  <Label className="text-base font-medium">Days of Week *</Label>
                  <div className="grid grid-cols-7 gap-2 mt-2">
                    {dayOptions.map((day) => (
                      <div key={day.id} className="flex flex-col items-center">
                        <Checkbox
                          id={day.id}
                          checked={formData.days.includes(day.id)}
                          onCheckedChange={(checked) => handleDayChange(day.id, checked as boolean)}
                        />
                        <Label htmlFor={day.id} className="mt-1 text-sm cursor-pointer">
                          {day.short}
                        </Label>
                      </div>
                    ))}
                  </div>
                  {errors.days && <p className="text-sm text-red-500 mt-1">{errors.days}</p>}
                </div>
              )}

              {formData.type === 'priority' && (
                <div className="mb-4">
                  <Label htmlFor="instanceCount">Number of Instances *</Label>
                  <Input
                    id="instanceCount"
                    type="number"
                    min="1"
                    max="10"
                    value={formData.instance_count}
                    onChange={(e) => setFormData(prev => ({ ...prev, instance_count: parseInt(e.target.value) || 1 }))}
                    className={`w-32 ${errors.instanceCount ? 'border-red-500' : ''}`}
                  />
                  <p className="text-sm text-gray-500 mt-1">How many separate instances of this task are needed?</p>
                  {errors.instanceCount && <p className="text-sm text-red-500 mt-1">{errors.instanceCount}</p>}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="estimatedMinutes">Estimated Duration (minutes) *</Label>
                  <Input
                    id="estimatedMinutes"
                    type="number"
                    min="5"
                    max="480"
                    value={formData.estimated_duration_minutes}
                    onChange={(e) => setFormData(prev => ({ ...prev, estimatedMinutes: parseInt(e.target.value) || 30 }))}
                    className={errors.estimatedMinutes ? 'border-red-500' : ''}
                  />
                  {errors.estimatedMinutes && <p className="text-sm text-red-500 mt-1">{errors.estimatedMinutes}</p>}
                </div>

                <div>
                  <Label htmlFor="dueTime">Due By (Time)</Label>
                  <Input
                    id="dueTime"
                    type="time"
                    value={formData.due_time}
                    onChange={(e) => setFormData(prev => ({ ...prev, dueTime: e.target.value }))}
                  />
                  <p className="text-sm text-gray-500 mt-1">End of shift if not specified</p>
                </div>

                <div>
                  <Label htmlFor="reminderTime">Reminder (minutes before)</Label>
                  <Select
                    value={formData.reminder_minutes.toString()}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, reminderTime: parseInt(value) }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 minutes</SelectItem>
                      <SelectItem value="30">30 minutes</SelectItem>
                      <SelectItem value="60">1 hour</SelectItem>
                      <SelectItem value="120">2 hours</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Additional Requirements */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Wrench className="h-4 w-4" />
                Requirements & Instructions
              </h3>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="instructions">Special Instructions</Label>
                  <Textarea
                    id="instructions"
                    value={formData.instructions}
                    onChange={(e) => setFormData(prev => ({ ...prev, instructions: e.target.value }))}
                    placeholder="Any specific instructions, safety requirements, or special notes..."
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Equipment Needed</Label>
                    <div className="mt-2 space-y-2 max-h-32 overflow-y-auto border rounded-md p-2">
                      {commonEquipment.map((equipment) => (
                        <div key={equipment} className="flex items-center space-x-2">
                          <Checkbox
                            id={equipment}
                            checked={formData.equipment_needed.includes(equipment)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setFormData(prev => ({
                                  ...prev,
                                  equipment_needed: [...prev.equipment_needed, equipment]
                                }));
                              } else {
                                setFormData(prev => ({
                                  ...prev,
                                  equipmentNeeded: prev.equipmentNeeded.filter(item => item !== equipment)
                                }));
                              }
                            }}
                          />
                          <Label htmlFor={equipment} className="text-sm cursor-pointer">
                            {equipment}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Skills Required</Label>
                    <div className="mt-2 space-y-2 max-h-32 overflow-y-auto border rounded-md p-2">
                      {commonSkills.map((skill) => (
                        <div key={skill} className="flex items-center space-x-2">
                          <Checkbox
                            id={skill}
                            checked={formData.skillsRequired.includes(skill)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setFormData(prev => ({
                                  ...prev,
                                  skillsRequired: [...prev.skillsRequired, skill]
                                }));
                              } else {
                                setFormData(prev => ({
                                  ...prev,
                                  skillsRequired: prev.skillsRequired.filter(item => item !== skill)
                                }));
                              }
                            }}
                          />
                          <Label htmlFor={skill} className="text-sm cursor-pointer">
                            {skill}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-6">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="requiresApproval"
                      checked={formData.requiresApproval}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, requiresApproval: checked as boolean }))}
                    />
                    <Label htmlFor="requiresApproval" className="cursor-pointer">
                      Requires manager approval
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="imageRequired"
                      checked={formData.imageRequired}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, imageRequired: checked as boolean }))}
                    />
                    <Label htmlFor="imageRequired" className="cursor-pointer">
                      Photo proof required
                    </Label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : (task ? 'Update Task' : 'Create Task')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default TaskForm;
