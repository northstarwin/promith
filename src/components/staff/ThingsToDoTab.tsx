import logger from "@/components/utils/logger";
import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "@/components/ui/sonner";
import BackendStatusIndicator from "@/components/ui/BackendStatusIndicator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  CheckCircle,
  Clock,
  Calendar,
  AlertCircle,
  ClipboardList,
  Brush, // Replacing Broom with Brush
  Scissors,
  RefreshCw,
  MoreHorizontal,
  Camera,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Task, getAllTasks, getTasksByCategory, updateTask, deleteTask, markTaskAsCompleted, markTaskAsInProgress } from "@/api/taskService";

interface ThingsToDoTabProps {
  staffData: any[];
}

const ThingsToDoTab: React.FC<ThingsToDoTabProps> = ({ staffData }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedPriority, setSelectedPriority] = useState<string>("all");
  const [selectedTaskType, setSelectedTaskType] = useState<string>("all");
  const [isEditTaskDialogOpen, setIsEditTaskDialogOpen] = useState(false);
  const [isDeleteTaskDialogOpen, setIsDeleteTaskDialogOpen] = useState(false);
  const [isPhotoDialogOpen, setIsPhotoDialogOpen] = useState(false);
  const [selectedTaskForPhoto, setSelectedTaskForPhoto] = useState<Task | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [currentTask, setCurrentTask] = useState<Task | null>(null);

  // Task type data for filtering
  const taskTypes = [
    { value: "all", label: "All Types" },
    { value: "priority", label: "Priority Tasks" },
    { value: "prep", label: "Prep Tasks" },
    { value: "monday", label: "Monday" },
    { value: "tuesday", label: "Tuesday" },
    { value: "wednesday", label: "Wednesday" },
    { value: "thursday", label: "Thursday" },
    { value: "friday", label: "Friday" },
    { value: "saturday", label: "Saturday" },
    { value: "sunday", label: "Sunday" }
  ];

  // Load tasks on component mount
  useEffect(() => {
    logger.info("Component mounted", "ThingsToDoTab");
    toast.success("Things to Do tab loaded successfully");
    loadTasks();
  }, []);

  // Filter tasks when search query or filters change
  useEffect(() => {
    filterTasks();
  }, [tasks, searchQuery, selectedCategory, selectedStatus, selectedPriority, selectedTaskType]);

  // Load all tasks from API
  const loadTasks = async () => {
    try {
      const allTasks = await getAllTasks();
      setTasks(allTasks);
    } catch (error) {
      console.error('Error loading tasks:', error);
      toast.error('Failed to load tasks');
    }
  };

  // Filter tasks based on search query and selected filters
  const filterTasks = () => {
    let filtered = [...tasks];

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(task =>
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== "all") {
      filtered = filtered.filter(task => task.category === selectedCategory);
    }

    // Filter by status
    if (selectedStatus !== "all") {
      filtered = filtered.filter(task => task.status === selectedStatus);
    }

    // Filter by priority
    if (selectedPriority !== "all") {
      filtered = filtered.filter(task => task.priority === selectedPriority);
    }

    // Filter by task type or weekday
    if (selectedTaskType !== "all") {
      filtered = filtered.filter(task => {
        // Priority Tasks: Only show tasks marked as priority (high priority)
        if (selectedTaskType === "priority") {
          return task.priority === "high";
        }
        
        // Prep Tasks: Only show prep tasks
        if (selectedTaskType === "prep") {
          return task.type === "prep" || task.taskType === "prep";
        }
        
        // Weekday filters: Only show tasks assigned to that specific weekday
        const weekdays = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
        if (weekdays.includes(selectedTaskType)) {
          // Only show if task has days array and includes the selected weekday
          if (task.days && task.days.length > 0) {
            return task.days.includes(selectedTaskType as any);
          }
          // Don't show tasks without specific days in weekday filters
          return false;
        }
        
        return false;
      });
    }

    setFilteredTasks(filtered);
  };

  // Get staff member by ID
  const getStaffMember = (id: string) => {
    return staffData.find(staff => staff.id === id);
  };

  // Get category icon
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "cleaning":
        return <Brush className="h-4 w-4" />;
      case "cutting":
        return <Scissors className="h-4 w-4" />;
      case "refilling":
        return <RefreshCw className="h-4 w-4" />;
      default:
        return <ClipboardList className="h-4 w-4" />;
    }
  };

  // Get priority badge variant
  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return <Badge variant="destructive">🔥 Priority Task</Badge>;
      case "medium":
        return <Badge variant="default">Medium</Badge>;
      case "low":
        return <Badge variant="outline">Low</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  // Get status badge variant
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "done":
        return <Badge variant="default" className="bg-green-500">Done</Badge>;
      case "submitted":
        return <Badge variant="outline" className="border-blue-500 text-blue-500">Submitted</Badge>;
      case "declined":
        return <Badge variant="outline" className="border-red-500 text-red-500">Declined</Badge>;
      case "unknown":
        return <Badge variant="outline" className="border-gray-500 text-gray-500">Unknown</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Handle adding new task
  const handleAddTask = async () => {
    // Validate required fields
    if (!newTask.title || !newTask.dueDate) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      // Add the task
      const addedTask = await addTask(newTask as Omit<Task, 'id' | 'createdAt'>);

      // Update local state
      setTasks([...tasks, addedTask]);

      // Reset form and close dialog
      setNewTask({
        title: "",
        description: "",
        category: "cleaning",
        assignedTo: [],
        assignedBy: "1",
        status: "created",
        priority: "medium",
        dueDate: new Date(new Date().setDate(new Date().getDate() + 1)).toISOString().split('T')[0],
        completedAt: null
      });
      setIsAddTaskDialogOpen(false);

      // Show success message
      toast.success("Task added successfully");
    } catch (error) {
      console.error('Error adding task:', error);
      toast.error("Failed to add task");
    }
  };

  // Handle editing task
  const handleEditTask = async () => {
    // Validate required fields
    if (!currentTask || !currentTask.title || !currentTask.dueDate) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      // Update the task
      await updateTask(currentTask.id, currentTask);

      // Update local state
      setTasks(tasks.map(task => task.id === currentTask.id ? currentTask : task));

      // Reset and close dialog
      setCurrentTask(null);
      setIsEditTaskDialogOpen(false);

      // Show success message
      toast.success("Task updated successfully");
    } catch (error) {
      console.error('Error updating task:', error);
      toast.error("Failed to update task");
    }
  };

  // Handle deleting task
  const handleDeleteTask = async () => {
    if (!currentTask) return;

    try {
      // Delete the task
      await deleteTask(currentTask.id);

      // Update local state
      setTasks(tasks.filter(task => task.id !== currentTask.id));

      // Reset and close dialog
      setCurrentTask(null);
      setIsDeleteTaskDialogOpen(false);

      // Show success message
      toast.success("Task deleted successfully");
    } catch (error) {
      console.error('Error deleting task:', error);
      toast.error("Failed to delete task");
    }
  };

  // Handle photo capture from camera only
  const handlePhotoCapture = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setCapturedPhoto(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle completing task with photo requirement check
  const handleCompleteTaskClick = (task: Task) => {
    // Check if task requires image and none is captured yet
    if (task.imageRequired && !capturedPhoto) {
      setSelectedTaskForPhoto(task);
      setIsPhotoDialogOpen(true);
      return;
    }
    
    // If no photo required or photo already captured, complete directly
    handleMarkAsCompleted(task.id);
  };

  // Handle completing task with photo
  const handleCompleteTaskWithPhoto = () => {
    if (!selectedTaskForPhoto) return;
    
    if (selectedTaskForPhoto.imageRequired && !capturedPhoto) {
      toast.error("Please capture a photo to complete this task");
      return;
    }

    setIsUploading(true);
    
    // Simulate photo upload delay
    setTimeout(() => {
      handleMarkAsCompleted(selectedTaskForPhoto.id);
      setIsUploading(false);
      setIsPhotoDialogOpen(false);
      setCapturedPhoto(null);
      setSelectedTaskForPhoto(null);
      
      toast.success("Task completed with photo!");
    }, 1000);
  };

  // Handle marking task as completed
  const handleMarkAsCompleted = async (taskId: string) => {
    // Get the current user ID (assuming the first staff member for demo purposes)
    // In a real app, this would be the logged-in user's ID
    const currentUserId = staffData[0]?.id || "1";
    const staffName = staffData[0]?.name || "Unknown staff";

    logger.userAction(`task completion: ${taskId}`, "ThingsToDoTab", { userId: currentUserId, staffName });

    try {
      // Find the task before update
      const taskBeforeUpdate = tasks.find(task => task.id === taskId);
      logger.debug('Task before update', 'ThingsToDoTab', { task: taskBeforeUpdate });

      // Mark the task as completed with the current user ID
      const updatedTask = await markTaskAsCompleted(taskId, currentUserId);

      if (updatedTask) {
        logger.dataOperation('update', 'task', 'ThingsToDoTab', { taskId: updatedTask.id });

        // Update local state with the task returned from the service
        setTasks(tasks.map(task => {
          if (task.id === taskId) {
            return updatedTask;
          }
          return task;
        }));

        // Show success message with staff name
        toast.success(`Task marked as completed by ${staffName}`);
      } else {
        logger.error('Failed to update task', 'ThingsToDoTab');
        toast.error('Failed to mark task as completed');
      }
    } catch (error) {
      console.error('Error marking task as completed:', error);
      toast.error('Failed to mark task as completed');
    }
  };

  // Handle marking task as in-progress
  const handleMarkAsInProgress = async (taskId: string) => {
    // Get the current user ID (assuming the first staff member for demo purposes)
    // In a real app, this would be the logged-in user's ID
    const currentUserId = staffData[0]?.id || "1";
    const staffName = staffData[0]?.name || "Unknown staff";

    logger.userAction(`task in-progress: ${taskId}`, "ThingsToDoTab", { userId: currentUserId, staffName });

    try {
      // Find the task before update
      const taskBeforeUpdate = tasks.find(task => task.id === taskId);
      logger.debug('Task before update', 'ThingsToDoTab', { task: taskBeforeUpdate });

      // Mark the task as in-progress with the current user ID
      const updatedTask = await markTaskAsInProgress(taskId, currentUserId);

      if (updatedTask) {
        logger.dataOperation('update', 'task', 'ThingsToDoTab', { taskId: updatedTask.id });

        // Update local state with the task returned from the service
        setTasks(tasks.map(task => {
          if (task.id === taskId) {
            return updatedTask;
          }
          return task;
        }));

        // Show success message with staff name
        toast.success(`Task started by ${staffName}`);
      } else {
        logger.error('Failed to update task', 'ThingsToDoTab');
        toast.error('Failed to mark task as in-progress');
      }
    } catch (error) {
      console.error('Error marking task as in-progress:', error);
      toast.error('Failed to mark task as in-progress');
    }
  };

  return (
    <div className="space-y-4">
      {/* Backend Status Indicator */}
      <BackendStatusIndicator showDetails={false} />
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search tasks..."
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="cleaning">Cleaning</SelectItem>
              <SelectItem value="cutting">Cutting</SelectItem>
              <SelectItem value="refilling">Refilling</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="unknown">Unknown</SelectItem>
              <SelectItem value="submitted">Submitted</SelectItem>
              <SelectItem value="done">Done</SelectItem>
              <SelectItem value="declined">Declined</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedPriority} onValueChange={setSelectedPriority}>
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Task Types Filter */}
      <div className="border-b bg-gray-50/50 backdrop-blur-sm">
        <div className="flex space-x-1 p-2">
          {taskTypes.map((taskType) => (
            <button
              key={taskType.value}
              onClick={() => setSelectedTaskType(taskType.value)}
              className={`px-3 py-2 text-sm font-medium rounded backdrop-blur-sm ${
                selectedTaskType === taskType.value
                  ? "text-gray-800 bg-white/60 border border-gray-200/50"
                  : "text-gray-600 bg-white/30 border border-gray-100/30 hover:bg-white/40"
              }`}
            >
              {taskType.label}
            </button>
          ))}
        </div>
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Tasks</TabsTrigger>
          <TabsTrigger value="cleaning">
            <Brush className="h-4 w-4 mr-2" /> Cleaning
          </TabsTrigger>
          <TabsTrigger value="cutting">
            <Scissors className="h-4 w-4 mr-2" /> Cutting
          </TabsTrigger>
          <TabsTrigger value="refilling">
            <RefreshCw className="h-4 w-4 mr-2" /> Refilling
          </TabsTrigger>
          <TabsTrigger value="other">
            <ClipboardList className="h-4 w-4 mr-2" /> Other
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <TaskList
            tasks={filteredTasks}
            getStaffMember={getStaffMember}
            getCategoryIcon={getCategoryIcon}
            getPriorityBadge={getPriorityBadge}
            getStatusBadge={getStatusBadge}
            formatDate={formatDate}
            setCurrentTask={setCurrentTask}
            setIsEditTaskDialogOpen={setIsEditTaskDialogOpen}
            setIsDeleteTaskDialogOpen={setIsDeleteTaskDialogOpen}
            handleMarkAsCompleted={handleCompleteTaskClick}
            handleMarkAsInProgress={handleMarkAsInProgress}
          />
        </TabsContent>

        <TabsContent value="cleaning">
          <TaskList
            tasks={filteredTasks.filter(task => task.category === "cleaning")}
            getStaffMember={getStaffMember}
            getCategoryIcon={getCategoryIcon}
            getPriorityBadge={getPriorityBadge}
            getStatusBadge={getStatusBadge}
            formatDate={formatDate}
            setCurrentTask={setCurrentTask}
            setIsEditTaskDialogOpen={setIsEditTaskDialogOpen}
            setIsDeleteTaskDialogOpen={setIsDeleteTaskDialogOpen}
            handleMarkAsCompleted={handleCompleteTaskClick}
            handleMarkAsInProgress={handleMarkAsInProgress}
          />
        </TabsContent>

        <TabsContent value="cutting">
          <TaskList
            tasks={filteredTasks.filter(task => task.category === "cutting")}
            getStaffMember={getStaffMember}
            getCategoryIcon={getCategoryIcon}
            getPriorityBadge={getPriorityBadge}
            getStatusBadge={getStatusBadge}
            formatDate={formatDate}
            setCurrentTask={setCurrentTask}
            setIsEditTaskDialogOpen={setIsEditTaskDialogOpen}
            setIsDeleteTaskDialogOpen={setIsDeleteTaskDialogOpen}
            handleMarkAsCompleted={handleCompleteTaskClick}
            handleMarkAsInProgress={handleMarkAsInProgress}
          />
        </TabsContent>

        <TabsContent value="refilling">
          <TaskList
            tasks={filteredTasks.filter(task => task.category === "refilling")}
            getStaffMember={getStaffMember}
            getCategoryIcon={getCategoryIcon}
            getPriorityBadge={getPriorityBadge}
            getStatusBadge={getStatusBadge}
            formatDate={formatDate}
            setCurrentTask={setCurrentTask}
            setIsEditTaskDialogOpen={setIsEditTaskDialogOpen}
            setIsDeleteTaskDialogOpen={setIsDeleteTaskDialogOpen}
            handleMarkAsCompleted={handleCompleteTaskClick}
            handleMarkAsInProgress={handleMarkAsInProgress}
          />
        </TabsContent>

        <TabsContent value="other">
          <TaskList
            tasks={filteredTasks.filter(task => task.category === "other")}
            getStaffMember={getStaffMember}
            getCategoryIcon={getCategoryIcon}
            getPriorityBadge={getPriorityBadge}
            getStatusBadge={getStatusBadge}
            formatDate={formatDate}
            setCurrentTask={setCurrentTask}
            setIsEditTaskDialogOpen={setIsEditTaskDialogOpen}
            setIsDeleteTaskDialogOpen={setIsDeleteTaskDialogOpen}
            handleMarkAsCompleted={handleCompleteTaskClick}
            handleMarkAsInProgress={handleMarkAsInProgress}
          />
        </TabsContent>
      </Tabs>

      {/* Add Task Dialog */}
      <Dialog open={isAddTaskDialogOpen} onOpenChange={setIsAddTaskDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Task</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Task Title *</Label>
              <Input
                id="title"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={newTask.category as string}
                  onValueChange={(value) => setNewTask({ ...newTask, category: value as Task['category'] })}
                >
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cleaning">Cleaning</SelectItem>
                    <SelectItem value="cutting">Cutting</SelectItem>
                    <SelectItem value="refilling">Refilling</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={newTask.priority as string}
                  onValueChange={(value) => setNewTask({ ...newTask, priority: value as Task['priority'] })}
                >
                  <SelectTrigger id="priority">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="assignedTo">Assign To (Optional)</Label>
              <Select
                value={newTask.assignedTo && newTask.assignedTo.length > 0 ? newTask.assignedTo[0] : ""}
                onValueChange={(value) => setNewTask({ ...newTask, assignedTo: value ? [value] : [] })}
              >
                <SelectTrigger id="assignedTo">
                  <SelectValue placeholder="Select staff member" />
                </SelectTrigger>
                <SelectContent>
                  {staffData.map((staff) => (
                    <SelectItem key={staff.id} value={staff.id}>
                      {staff.name} ({staff.position})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">Leave unassigned to allow any staff to complete this task</p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="dueDate">Due Date *</Label>
              <Input
                id="dueDate"
                type="date"
                value={newTask.dueDate as string}
                onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddTaskDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAddTask}>Add Task</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Task Dialog */}
      <Dialog open={isEditTaskDialogOpen} onOpenChange={setIsEditTaskDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
          </DialogHeader>
          {currentTask && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-title">Task Title *</Label>
                <Input
                  id="edit-title"
                  value={currentTask.title}
                  onChange={(e) => setCurrentTask({ ...currentTask, title: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-description">Description</Label>
                <Input
                  id="edit-description"
                  value={currentTask.description}
                  onChange={(e) => setCurrentTask({ ...currentTask, description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-category">Category</Label>
                  <Select
                    value={currentTask.category}
                    onValueChange={(value) => setCurrentTask({ ...currentTask, category: value as Task['category'] })}
                  >
                    <SelectTrigger id="edit-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cleaning">Cleaning</SelectItem>
                      <SelectItem value="cutting">Cutting</SelectItem>
                      <SelectItem value="refilling">Refilling</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-priority">Priority</Label>
                  <Select
                    value={currentTask.priority}
                    onValueChange={(value) => setCurrentTask({ ...currentTask, priority: value as Task['priority'] })}
                  >
                    <SelectTrigger id="edit-priority">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-assignedTo">Assign To (Optional)</Label>
                <Select
                  value={currentTask.assignedTo && currentTask.assignedTo.length > 0 ? currentTask.assignedTo[0] : ""}
                  onValueChange={(value) => setCurrentTask({ ...currentTask, assignedTo: value ? [value] : [] })}
                >
                  <SelectTrigger id="edit-assignedTo">
                    <SelectValue placeholder="Select staff member" />
                  </SelectTrigger>
                  <SelectContent>
                    {staffData.map((staff) => (
                      <SelectItem key={staff.id} value={staff.id}>
                        {staff.name} ({staff.position})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">Leave unassigned to allow any staff to complete this task</p>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-status">Status</Label>
                <Select
                  value={currentTask.status}
                  onValueChange={(value) => setCurrentTask({ ...currentTask, status: value as Task['status'] })}
                >
                  <SelectTrigger id="edit-status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-dueDate">Due Date *</Label>
                <Input
                  id="edit-dueDate"
                  type="date"
                  value={currentTask.dueDate.split('T')[0]}
                  onChange={(e) => setCurrentTask({ ...currentTask, dueDate: e.target.value })}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditTaskDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleEditTask}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteTaskDialogOpen} onOpenChange={setIsDeleteTaskDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p>Are you sure you want to delete the task "{currentTask?.title}"? This action cannot be undone.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteTaskDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteTask}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Photo Upload Dialog */}
      <Dialog open={isPhotoDialogOpen} onOpenChange={setIsPhotoDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Camera className="h-5 w-5" />
              Task Photo Required
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="text-sm text-muted-foreground">
              This task requires a photo to be completed. Please capture or upload an image.
            </div>
            
            {selectedTaskForPhoto && (
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-medium">{selectedTaskForPhoto.title}</h4>
                <p className="text-sm text-muted-foreground mt-1">{selectedTaskForPhoto.description}</p>
              </div>
            )}
            
            <div className="space-y-3">
              <div className="flex flex-col gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*';
                    // Multiple approaches to force camera on different devices
                    input.setAttribute('capture', 'environment');
                    input.setAttribute('camera', 'true');
                    // Additional mobile-specific attributes
                    if (navigator.userAgent.match(/iPhone|iPad|iPod|Android/)) {
                      input.setAttribute('capture', 'camera');
                    }
                    input.onchange = (e) => handlePhotoCapture(e as any);
                    input.click();
                  }}
                  className="w-full h-16 flex items-center gap-2 text-lg"
                >
                  <Camera className="h-6 w-6" />
                  Take Photo with Camera
                </Button>
              </div>
              
              {capturedPhoto && (
                <div className="mt-4">
                  <p className="text-sm font-medium mb-2">Captured Photo:</p>
                  <div className="relative">
                    <img
                      src={capturedPhoto}
                      alt="Task completion photo"
                      className="w-full h-48 object-cover rounded-lg border"
                    />
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setCapturedPhoto(null)}
                      className="absolute top-2 right-2"
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setIsPhotoDialogOpen(false);
                setCapturedPhoto(null);
                setSelectedTaskForPhoto(null);
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleCompleteTaskWithPhoto}
              disabled={!capturedPhoto || isUploading}
              className="flex items-center gap-2"
            >
              {isUploading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Completing...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Complete Task
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Task List Component
interface TaskListProps {
  tasks: Task[];
  getStaffMember: (id: string) => any;
  getCategoryIcon: (category: string) => JSX.Element;
  getPriorityBadge: (priority: string) => JSX.Element;
  getStatusBadge: (status: string) => JSX.Element;
  formatDate: (dateString: string) => string;
  setCurrentTask: (task: Task) => void;
  setIsEditTaskDialogOpen: (open: boolean) => void;
  setIsDeleteTaskDialogOpen: (open: boolean) => void;
  handleMarkAsCompleted: (task: Task) => void;
  handleMarkAsInProgress: (taskId: string) => void;
}

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  getStaffMember,
  getCategoryIcon,
  getPriorityBadge,
  getStatusBadge,
  formatDate,
  setCurrentTask,
  setIsEditTaskDialogOpen,
  setIsDeleteTaskDialogOpen,
  handleMarkAsCompleted,
  handleMarkAsInProgress
}) => {
  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Task</TableHead>
              <TableHead>Assigned To</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tasks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No tasks found
                </TableCell>
              </TableRow>
            ) : (
              tasks.map((task) => {
                const staff = task.assignedTo && task.assignedTo.length > 0 ? getStaffMember(task.assignedTo[0]) : null;
                return (
                  <TableRow key={task.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="bg-muted p-2 rounded-full">
                          {getCategoryIcon(task.category)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <div className="font-medium">{task.title}</div>
                            {task.imageRequired && (
                              <div className="flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                                <Camera className="h-3 w-3" />
                                Photo Required
                              </div>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground">{task.description}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {staff ? (
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback>
                              {staff.name.split(" ").map((n: string) => n[0]).join("").toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{staff.name}</div>
                            <div className="text-xs text-muted-foreground">{staff.position}</div>
                          </div>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">Unassigned</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{formatDate(task.dueDate)}</span>
                      </div>
                    </TableCell>
                    <TableCell>{getPriorityBadge(task.priority)}</TableCell>
                    <TableCell>
                      {task.status === "completed" ? (
                        <div>
                          {getStatusBadge(task.status)}
                          <div className="text-xs text-muted-foreground mt-1">
                            Completed by: {task.completedBy ? getStaffMember(task.completedBy)?.name || "Unknown" : "Unknown"}
                            {task.completedBy && <span className="text-xs text-green-600 ml-1">(ID: {task.completedBy})</span>}
                          </div>
                        </div>
                      ) : task.status === "in-progress" ? (
                        <div>
                          {getStatusBadge(task.status)}
                          <div className="text-xs text-muted-foreground mt-1">
                            Started by: {task.assignedTo && task.assignedTo.length > 0 ? getStaffMember(task.assignedTo[0])?.name || "Unknown" : "Unknown"}
                            {task.assignedTo && <span className="text-xs text-blue-600 ml-1">(ID: {task.assignedTo})</span>}
                          </div>
                        </div>
                      ) : (
                        getStatusBadge(task.status)
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {task.status !== "completed" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleMarkAsCompleted(task)}
                            className="flex items-center gap-2"
                          >
                            <CheckCircle className="h-4 w-4" />
                            Complete
                            {task.imageRequired && <Camera className="h-3 w-3" />}
                          </Button>
                        )}
                        {task.status === "created" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleMarkAsInProgress(task.id)}
                          >
                            <Clock className="h-4 w-4 mr-2" /> Start
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setCurrentTask(task);
                            setIsEditTaskDialogOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setCurrentTask(task);
                            setIsDeleteTaskDialogOpen(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            logger.debug('Task details', 'ThingsToDoTab', { task });
                            toast.info(`Task ID: ${task.id}, Status: ${task.status}, CompletedBy: ${task.completedBy || 'None'}`);
                          }}
                        >
                          <AlertCircle className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default ThingsToDoTab;
