import React, { useState, useEffect } from "react";
import Layout from "@/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  ChefHat,
  ChevronDown,
  Plus,
  Pencil,
  Trash2,
  CheckCircle,
  Clock,
  Calendar,
  AlertCircle,
  ClipboardList,
  Brush,
  Scissors,
  RefreshCw,
  MoreHorizontal,
  Copy,
  FileText,
  Settings,
  Users,
  Camera,
  Video,
  Check,
  X,
  CalendarDays,
  Star
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/components/ui/sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import TaskList from "@/components/admin/TaskList";
import TaskReviewDialog from "@/components/admin/TaskReviewDialog";
import { Task } from "@/data/types";
import {
  getAllTasks,
  getTasksByCategory,
  addTask,
  updateTask,
  deleteTask,
  markTaskAsCompleted,
  markTaskAsInProgress,
  initializeMockTasks
} from "@/api/taskService";

const TaskManagement = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>("all");
  const [selectedTaskType, setSelectedTaskType] = useState<string>("all");
  const [selectedLocation, setSelectedLocation] = useState<string>("all");
  const [isAddTaskDialogOpen, setIsAddTaskDialogOpen] = useState(false);
  const [isAddPrepTaskDialogOpen, setIsAddPrepTaskDialogOpen] = useState(false);
  const [isEditTaskDialogOpen, setIsEditTaskDialogOpen] = useState(false);
  const [isDeleteTaskDialogOpen, setIsDeleteTaskDialogOpen] = useState(false);
  const [isTaskReviewDialogOpen, setIsTaskReviewDialogOpen] = useState(false);
  const [activeTaskSection, setActiveTaskSection] = useState<'days' | 'priority' | null>(null);

  const [currentTask, setCurrentTask] = useState<Task | null>(null);
  const [newTask, setNewTask] = useState<Partial<Task>>({
    title: "",
    description: "",
    category: "FOH",
    subCategory: "cleaning",
    assignedTo: [],
    assignedBy: "1", // Assuming admin ID is 1
    status: "unknown",
    priority: "medium",
    dueDate: new Date(new Date().setDate(new Date().getDate() + 1)).toISOString().split('T')[0],
    completedAt: null,
    imageRequired: false,
    videoRequired: false,
    estimatedTime: "",
    days: []
  });

  // Prep task state
  const [newPrepTask, setNewPrepTask] = useState<Partial<Task>>({
    title: "",
    description: "",
    category: "BOH",
    subCategory: "cutting",
    type: "prep",
    taskType: "prep",
    assignedTo: [],
    assignedBy: "1",
    status: "unknown",
    priority: "medium",
    prepItem: {
      menuItemId: "",
      itemName: "",
      quantity: 0,
      unit: "kg",
      targetAmount: 0
    }
  });

  // Available prep ingredients
  const prepIngredients = [
    { id: "prep-1", name: "Diced Tomatoes", unit: "kg" },
    { id: "prep-2", name: "Marinated Chicken", unit: "kg" },
    { id: "prep-3", name: "Herb Oil", unit: "ml" },
    { id: "prep-4", name: "Chopped Onions", unit: "kg" },
    { id: "prep-5", name: "Seasoned Rice", unit: "kg" },
    { id: "prep-6", name: "Grilled Vegetables", unit: "kg" },
    { id: "prep-7", name: "Pasta Sauce", unit: "liters" },
    { id: "prep-8", name: "Garlic Butter", unit: "grams" },
    { id: "prep-9", name: "Bread Crumbs", unit: "grams" },
    { id: "prep-10", name: "Mixed Salad", unit: "kg" }
  ];

  // Helper function to get current day of the week
  const getCurrentDay = (): string => {
    const today = new Date();
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[today.getDay()];
  };

  // Get today's day for default tab selection
  const todayDay = getCurrentDay();

  // Mock staff data
  const staffData = [
    {
      id: "1",
      name: "Michael Rodriguez",
      role: "waiter",
      position: "Head Waiter",
    },
    {
      id: "2",
      name: "Jennifer Smith",
      role: "waiter",
      position: "Waiter",
    },
    {
      id: "3",
      name: "David Chen",
      role: "waiter",
      position: "Waiter",
    },
    {
      id: "4",
      name: "Maria Lopez",
      role: "chef",
      position: "Head Chef",
    },
    {
      id: "5",
      name: "Robert Johnson",
      role: "manager",
      position: "Floor Manager",
    }
  ];

  // Task type data
  const taskTypes = [
    { value: "all", label: "All Types" },
    { value: "foh", label: "FOH Tasks" },
    { value: "boh", label: "BOH Tasks" },
    { value: "priority", label: "Priority Tasks" }
  ];



  // Load tasks on component mount
  useEffect(() => {
    console.log("=== ADMIN PAGE MOUNT ===");
    console.log("Loading tasks on component mount...");
    loadTasks();
  }, []);

  // Filter tasks when search query or filters change
  useEffect(() => {
    filterTasks();
  }, [tasks, searchQuery, selectedSubCategory, selectedTaskType, selectedLocation]);

  // Reset subcategory to "all" if "prep" is selected but BOH is not active
  useEffect(() => {
    if (selectedSubCategory === "prep" && selectedTaskType !== "boh") {
      setSelectedSubCategory("all");
    }
  }, [selectedTaskType, selectedSubCategory]);

  // Function to count tasks for specific task types
  const getTaskTypeCount = (taskType: string) => {
    if (taskType === "priority") {
      return tasks.filter(task => task.priority === "high").length;
    }
    if (taskType === "foh") {
      return tasks.filter(task => task.category === "FOH").length;
    }
    if (taskType === "boh") {
      return tasks.filter(task => task.category === "BOH").length;
    }
    const weekdays = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
    if (weekdays.includes(taskType)) {
      return tasks.filter(task => {
        if (task.days && task.days.length > 0) {
          return task.days.includes(taskType as any);
        }
        return false;
      }).length;
    }
    return 0;
  };

  // Load all tasks from localStorage
  const loadTasks = async () => {
    // Initialize mock tasks if needed
    initializeMockTasks(staffData);

    // Get all tasks
    const allTasks = await getAllTasks();
    console.log("Admin side loaded tasks:", allTasks); // Debug log
    console.log("Total tasks found:", allTasks.length); // Debug log
    
    // Add some mock submitted tasks for demonstration if no submitted tasks exist
    const submittedTasks = allTasks.filter(task => task.status === "submitted");
    if (submittedTasks.length === 0) {
      addMockSubmittedTasks();
    }
    
    setTasks(allTasks as any); // Temporary type cast to avoid type issues
  };

  // Add mock submitted tasks for demonstration
  const addMockSubmittedTasks = async () => {
    const now = new Date().toISOString();
    const mockSubmittedTasks = [
      {
        id: `submitted-task-${Date.now()}-1`,
        title: "Clean Kitchen Prep Area",
        description: "Deep clean all prep stations and sanitize surfaces",
        category: "cleaning" as const,
        type: "daily" as const,
        status: "submitted" as const,
        assignedTo: ["2"], // Jennifer Smith
        assignedBy: "1",
        priority: "medium" as const,
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
        updatedAt: now,
        submittedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
        submittedBy: "2",
        submissionImages: ["data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="], // Tiny placeholder image
        submissionVideos: [],
        submissionNotes: "Completed thorough cleaning. All surfaces sanitized with approved cleaner. Found minor wear on prep table #3 - may need attention soon.",
        imageRequired: true,
        videoRequired: false
      },
      {
        id: `submitted-task-${Date.now()}-2`,
        title: "Stock Check - Walk-in Freezer",
        description: "Count and record all frozen items, check expiration dates",
        category: "other" as const,
        type: "daily" as const,
        status: "submitted" as const,
        assignedTo: ["3"], // David Chen
        assignedBy: "1",
        priority: "high" as const,
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
        updatedAt: now,
        submittedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15 minutes ago
        submittedBy: "3",
        submissionImages: ["data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="],
        submissionVideos: ["data:video/mp4;base64,AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAAIZnJlZQAAAAEYbWRhdAAAAAEAAAEAAAAA"], // Tiny placeholder video
        submissionNotes: "Stock levels good. All items within expiration dates. Recorded inventory on clipboard as requested. Temperature holding steady at -18°C.",
        imageRequired: true,
        videoRequired: true
      }
    ];

    // Add these tasks to storage
    for (const task of mockSubmittedTasks) {
      try {
        await addTask(task as any);
      } catch (error) {
        console.error("Failed to add mock submitted task:", error);
      }
    }
    
    // Reload tasks to include the new ones
    const refreshedTasks = await getAllTasks();
    setTasks(refreshedTasks as any);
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

    // Filter by subcategory
    if (selectedSubCategory !== "all") {
      filtered = filtered.filter(task => task.subCategory === selectedSubCategory);
    }

    // Filter by task type or weekday
    if (selectedTaskType !== "all") {
      filtered = filtered.filter(task => {
        // Priority Tasks: Only show tasks marked as priority (high priority)
        if (selectedTaskType === "priority") {
          return task.priority === "high";
        }
        
        // FOH Tasks: Only show FOH tasks
        if (selectedTaskType === "foh") {
          return task.category === "FOH";
        }
        
        // BOH Tasks: Only show BOH tasks
        if (selectedTaskType === "boh") {
          return task.category === "BOH";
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

  // Get category icon (based on subCategory)
  const getCategoryIcon = (subCategory: string) => {
    switch (subCategory) {
      case "cleaning":
        return <Brush className="h-4 w-4" />;
      case "cutting":
        return <Scissors className="h-4 w-4" />;
      case "refilling":
        return <RefreshCw className="h-4 w-4" />;
      case "prep":
        return <ChefHat className="h-4 w-4" />;
      default:
        return <ClipboardList className="h-4 w-4" />;
    }
  };

  // Get status badge variant
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <div className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">Completed</div>;
      case "in-progress":
        return <div className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">In Progress</div>;
      case "pending":
        return <div className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">Pending</div>;
      case "submitted":
        return <div className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full">Submitted</div>;
      case "done":
        return <div className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">Done</div>;
      case "declined":
        return <div className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">Declined</div>;
      default:
        return <div className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full">Unknown</div>;
    }
  };

  // Get priority badge variant
  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return <div className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">High</div>;
      case "medium":
        return <div className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">Medium</div>;
      case "low":
        return <div className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">Low</div>;
      default:
        return <div className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full">-</div>;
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
    if (!newTask.title) {
      toast.error("Please fill in all required fields");
      return;
    }

    console.log("=== ADMIN DEBUG INFO ===");
    console.log("Creating task with data:", newTask);
    console.log("localStorage before creation:", localStorage.getItem('tasks_local'));

    // Add the task
    const addedTask = await addTask(newTask as any); // Temporary type bypass
    console.log("Task created successfully:", addedTask);
    console.log("localStorage after creation:", localStorage.getItem('tasks_local'));

    // Update local state
    setTasks([...tasks, addedTask as any]); // Temporary type bypass

    // Force reload on all components by using a different approach
    // Instead of storage events, let's use a custom event
    const customEvent = new CustomEvent('tasksUpdated', {
      detail: { timestamp: Date.now() }
    });
    window.dispatchEvent(customEvent);

    // Also try localStorage change notification
    localStorage.setItem('lastTaskUpdate', Date.now().toString());

    // Reset form and close dialog
    setNewTask({
      title: "",
      description: "",
      category: "FOH",
      subCategory: "cleaning",
      assignedTo: [],
      assignedBy: "1",
      status: "unknown",
      priority: "medium",
      dueDate: new Date(new Date().setDate(new Date().getDate() + 1)).toISOString().split('T')[0], // Keep for backend compatibility
      completedAt: null,
      imageRequired: false,
      videoRequired: false,
      estimatedTime: "",
      days: []
    });
    setActiveTaskSection(null);
    setIsAddTaskDialogOpen(false);

    loadTasks(); // Refresh tasks
  };

  // Handle adding new prep task
  const handleAddPrepTask = async () => {
    // Validate required fields
    if (!newPrepTask.prepItem?.itemName || !newPrepTask.prepItem?.quantity || newPrepTask.prepItem?.quantity <= 0) {
      toast.error("Please select an ingredient and specify a quantity greater than 0");
      return;
    }

    // Auto-generate title based on prep item
    const autoTitle = `Prepare ${newPrepTask.prepItem.quantity}${newPrepTask.prepItem.unit} ${newPrepTask.prepItem.itemName}`;
    
    const taskToAdd = {
      ...newPrepTask,
      title: autoTitle
    };

    console.log("=== PREP TASK DEBUG INFO ===");
    console.log("Creating prep task with data:", taskToAdd);

    // Add the prep task
    const addedTask = await addTask(taskToAdd as any);
    console.log("Prep task created successfully:", addedTask);

    // Update local state
    setTasks([...tasks, addedTask as any]);

    // Force reload
    const customEvent = new CustomEvent('tasksUpdated', {
      detail: { timestamp: Date.now() }
    });
    window.dispatchEvent(customEvent);
    localStorage.setItem('lastTaskUpdate', Date.now().toString());

    // Reset form and close dialog
    setNewPrepTask({
      title: "",
      description: "",
      category: "BOH",
      subCategory: "cutting",
      type: "prep",
      taskType: "prep",
      assignedTo: [],
      assignedBy: "1",
      status: "unknown",
      priority: "medium",
      prepItem: {
        menuItemId: "",
        itemName: "",
        quantity: 0,
        unit: "kg",
        targetAmount: 0
      }
    });
    setIsAddPrepTaskDialogOpen(false);

    // Show success message
    toast.success("Task added successfully");
  };

  // Handle editing task
  const handleEditTask = () => {
    // Validate required fields
    if (!currentTask || !currentTask.title) {
      toast.error("Please fill in all required fields");
      return;
    }

    // Update the task
    updateTask(currentTask.id, currentTask);

    // Update local state
    setTasks(tasks.map(task => task.id === currentTask.id ? currentTask : task));

    // Reset and close dialog
    setCurrentTask(null);
    setIsEditTaskDialogOpen(false);

    // Show success message
    toast.success("Task updated successfully");
  };

  // Handle deleting task
  const handleDeleteTask = () => {
    if (!currentTask) return;

    // Delete the task
    deleteTask(currentTask.id);

    // Update local state
    setTasks(tasks.filter(task => task.id !== currentTask.id));

    // Reset and close dialog
    setCurrentTask(null);
    setIsDeleteTaskDialogOpen(false);

    // Show success message
    toast.success("Task deleted successfully");
  };

  // Handle marking task as completed
  const handleMarkAsCompleted = (taskId: string) => {
    // For demo purposes, we'll use a random staff member as the completedBy
    const randomStaffIndex = Math.floor(Math.random() * staffData.length);
    const completedBy = staffData[randomStaffIndex].id;
    const completedAt = new Date().toISOString();

    // Mark the task as completed
    markTaskAsCompleted(taskId, completedBy);

    // Update local state
    setTasks(tasks.map(task => {
      if (task.id === taskId) {
        return {
          ...task,
          status: "done",
          completedAt,
          completedBy
        };
      }
      return task;
    }));

    // Show success message with staff name and time
    const formattedDate = formatDate(completedAt);
    const formattedTime = new Date(completedAt).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });

    toast(`Task Completed - Completed by ${staffData[randomStaffIndex].name} on ${formattedDate} at ${formattedTime}`);
  };

  // Handle marking task as in-progress
  const handleMarkAsInProgress = (taskId: string) => {
    // For demo purposes, we'll use a random staff member as the assignedTo
    const randomStaffIndex = Math.floor(Math.random() * staffData.length);
    const startedBy = staffData[randomStaffIndex].id;
    const startedAt = new Date().toISOString();

    // Mark the task as in-progress
    markTaskAsInProgress(taskId, startedBy);

    // Update local state
    setTasks(tasks.map(task => {
      if (task.id === taskId) {
        return {
          ...task,
          status: "submitted" as const,
          assignedTo: [startedBy],
          startedAt // Add this to track when the task was started
        };
      }
      return task;
    }));

    // Show success message with staff name and time
    const formattedDate = formatDate(startedAt);
    const formattedTime = new Date(startedAt).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });

    toast(`Task In Progress - Started by ${staffData[randomStaffIndex].name} on ${formattedDate} at ${formattedTime}`);
  };

  // Handle task click for review
  const handleTaskClickForReview = (task: Task) => {
    // Only open review dialog for submitted tasks
    if (task.status === "submitted") {
      setCurrentTask(task);
      setIsTaskReviewDialogOpen(true);
    } else {
      // For other tasks, open edit dialog
      setCurrentTask(task);
      setIsEditTaskDialogOpen(true);
    }
  };

  // Handle task approval
  const handleApproveTask = async (taskId: string, reviewNotes?: string) => {
    try {
      // Update task status to completed
      setTasks(tasks.map(t => 
        t.id === taskId 
          ? { 
              ...t, 
              status: "done" as const,
              completedAt: new Date().toISOString(),
              reviewedAt: new Date().toISOString(),
              reviewedBy: "current-admin-id", // In real app, get from auth context
              reviewNotes
            }
          : t
      ));

      toast.success("Task approved and marked as completed");
    } catch (error) {
      console.error("Failed to approve task:", error);
      toast.error("Failed to approve task");
      throw error;
    }
  };

  // Handle task rejection
  const handleRejectTask = async (taskId: string, rejectionReason: string) => {
    try {
      // Update task status back to in-progress with rejection reason
      setTasks(tasks.map(t => 
        t.id === taskId 
          ? { 
              ...t, 
              status: "declined" as const,
              rejectionReason,
              reviewedAt: new Date().toISOString(),
              reviewedBy: "current-admin-id", // In real app, get from auth context
            }
          : t
      ));

      toast.error(`Task rejected: ${rejectionReason}`);
    } catch (error) {
      console.error("Failed to reject task:", error);
      toast.error("Failed to reject task");
      throw error;
    }
  };



  return (
    <Layout title="Task Management" requiredRoles={["admin"]}>
      <div className="space-y-4">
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
            <Button 
              variant="outline" 
              onClick={loadTasks}
              className="flex items-center h-10"
              title="Refresh tasks"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>

            <Button 
              onClick={() => setIsAddPrepTaskDialogOpen(true)}
              className="flex items-center gap-2"
            >
              <ChefHat className="h-4 w-4" />
              Add Prep Task
            </Button>

            <Button 
              onClick={() => setIsAddTaskDialogOpen(true)}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Task
            </Button>
          </div>
        </div>

        {/* Task Types Filter */}
        <div className="border-b bg-gray-50/50 backdrop-blur-sm">
          <div className="flex space-x-1 p-2">
            {taskTypes.map((taskType) => {
              const count = (taskType.value === "priority" || taskType.value === "foh" || taskType.value === "boh") 
                ? getTaskTypeCount(taskType.value) 
                : 0;
              
              const isHighlighted = taskType.value === "priority" || taskType.value === "foh" || taskType.value === "boh";
              const isSelected = selectedTaskType === taskType.value;
              
              return (
                <button
                  key={taskType.value}
                  onClick={() => setSelectedTaskType(taskType.value)}
                  className={`px-3 py-2 text-sm font-medium rounded backdrop-blur-sm flex items-center gap-2 transition-all duration-200 relative ${
                    isSelected
                      ? "text-gray-800 bg-white/80 border border-gray-300 shadow-md"
                      : isHighlighted
                        ? "text-gray-700 bg-white/50 border border-gray-200 hover:bg-white/70 hover:shadow-sm"
                        : "text-gray-600 bg-white/30 border border-gray-100/30 hover:bg-white/40"
                  } ${isHighlighted ? 'border-l-4' : ''} ${
                    taskType.value === "priority" ? 'border-l-orange-400' : 
                    taskType.value === "foh" ? 'border-l-blue-400' :
                    taskType.value === "boh" ? 'border-l-purple-400' : ''
                  }`}
                >
                  <span className={isHighlighted ? "font-semibold" : ""}>{taskType.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Subcategory Filters */}
        <div className="border-b bg-gray-50/50 backdrop-blur-sm">
          <div className="flex space-x-1 p-2">
            <button
              onClick={() => setSelectedSubCategory("all")}
              className={`px-3 py-2 text-sm font-medium rounded flex items-center gap-2 transition-all duration-200 ${
                selectedSubCategory === "all"
                  ? "text-gray-800 bg-white/80 border border-gray-300 shadow-md"
                  : "text-gray-600 bg-white/30 border border-gray-100/30 hover:bg-white/40"
              }`}
            >
              All Types
            </button>
            {/* Only show Prep filter when BOH tasks are selected - before other filters */}
            {selectedTaskType === "boh" && (
              <button
                onClick={() => setSelectedSubCategory("prep")}
                className={`px-3 py-2 text-sm font-medium rounded flex items-center gap-2 transition-all duration-200 ${
                  selectedSubCategory === "prep"
                    ? "text-gray-800 bg-white/80 border border-gray-300 shadow-md"
                    : "text-orange-600 bg-white/30 border border-gray-100/30 hover:bg-white/40"
                }`}
              >
                <ChefHat className="h-4 w-4 mr-2" /> 
                Prep
              </button>
            )}
            <button
              onClick={() => setSelectedSubCategory("cleaning")}
              className={`px-3 py-2 text-sm font-medium rounded flex items-center gap-2 transition-all duration-200 ${
                selectedSubCategory === "cleaning"
                  ? "text-gray-800 bg-white/80 border border-gray-300 shadow-md"
                  : "text-blue-600 bg-white/30 border border-gray-100/30 hover:bg-white/40"
              }`}
            >
              <Brush className="h-4 w-4 mr-2" /> 
              Cleaning
            </button>
            <button
              onClick={() => setSelectedSubCategory("cutting")}
              className={`px-3 py-2 text-sm font-medium rounded flex items-center gap-2 transition-all duration-200 ${
                selectedSubCategory === "cutting"
                  ? "text-gray-800 bg-white/80 border border-gray-300 shadow-md"
                  : "text-green-600 bg-white/30 border border-gray-100/30 hover:bg-white/40"
              }`}
            >
              <Scissors className="h-4 w-4 mr-2" /> 
              Cutting
            </button>
            <button
              onClick={() => setSelectedSubCategory("refilling")}
              className={`px-3 py-2 text-sm font-medium rounded flex items-center gap-2 transition-all duration-200 ${
                selectedSubCategory === "refilling"
                  ? "text-gray-800 bg-white/80 border border-gray-300 shadow-md"
                  : "text-purple-600 bg-white/30 border border-gray-100/30 hover:bg-white/40"
              }`}
            >
              <RefreshCw className="h-4 w-4 mr-2" /> 
              Refilling
            </button>
          </div>
        </div>

        <Tabs defaultValue="all" className="space-y-4">
          <div className="space-y-2">
            {/* Day Filters */}
            <TabsList className="w-full justify-start">
              <TabsTrigger value="all">All Tasks</TabsTrigger>
              <TabsTrigger 
                value="monday" 
                className={todayDay === "monday" ? "text-blue-600 data-[state=active]:text-blue-600" : ""}
              >
                Mon
              </TabsTrigger>
              <TabsTrigger 
                value="tuesday" 
                className={todayDay === "tuesday" ? "text-blue-600 data-[state=active]:text-blue-600" : ""}
              >
                Tue
              </TabsTrigger>
              <TabsTrigger 
                value="wednesday" 
                className={todayDay === "wednesday" ? "text-blue-600 data-[state=active]:text-blue-600" : ""}
              >
                Wed
              </TabsTrigger>
              <TabsTrigger 
                value="thursday" 
                className={todayDay === "thursday" ? "text-blue-600 data-[state=active]:text-blue-600" : ""}
              >
                Thu
              </TabsTrigger>
              <TabsTrigger 
                value="friday" 
                className={todayDay === "friday" ? "text-blue-600 data-[state=active]:text-blue-600" : ""}
              >
                Fri
              </TabsTrigger>
              <TabsTrigger 
                value="saturday" 
                className={todayDay === "saturday" ? "text-blue-600 data-[state=active]:text-blue-600" : ""}
              >
                Sat
              </TabsTrigger>
              <TabsTrigger 
                value="sunday" 
                className={todayDay === "sunday" ? "text-blue-600 data-[state=active]:text-blue-600" : ""}
              >
                Sun
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="all">
            <TaskList
              tasks={filteredTasks}
              getStaffMember={getStaffMember}
              getCategoryIcon={getCategoryIcon}
              getStatusBadge={getStatusBadge}
              getPriorityBadge={getPriorityBadge}
              setCurrentTask={setCurrentTask}
              setIsEditTaskDialogOpen={setIsEditTaskDialogOpen}
              setIsDeleteTaskDialogOpen={setIsDeleteTaskDialogOpen}
              handleMarkAsCompleted={handleMarkAsCompleted}
              handleMarkAsInProgress={handleMarkAsInProgress}
              onTaskClick={handleTaskClickForReview}
            />
          </TabsContent>

          <TabsContent value="monday">
            <TaskList
              tasks={filteredTasks.filter(task => task.days?.includes("monday"))}
              getStaffMember={getStaffMember}
              getCategoryIcon={getCategoryIcon}
              getStatusBadge={getStatusBadge}
              getPriorityBadge={getPriorityBadge}
              setCurrentTask={setCurrentTask}
              setIsEditTaskDialogOpen={setIsEditTaskDialogOpen}
              setIsDeleteTaskDialogOpen={setIsDeleteTaskDialogOpen}
              handleMarkAsCompleted={handleMarkAsCompleted}
              handleMarkAsInProgress={handleMarkAsInProgress}
              onTaskClick={handleTaskClickForReview}
            />
          </TabsContent>

          <TabsContent value="tuesday">
            <TaskList
              tasks={filteredTasks.filter(task => task.days?.includes("tuesday"))}
              getStaffMember={getStaffMember}
              getCategoryIcon={getCategoryIcon}
              getStatusBadge={getStatusBadge}
              getPriorityBadge={getPriorityBadge}
              setCurrentTask={setCurrentTask}
              setIsEditTaskDialogOpen={setIsEditTaskDialogOpen}
              setIsDeleteTaskDialogOpen={setIsDeleteTaskDialogOpen}
              handleMarkAsCompleted={handleMarkAsCompleted}
              handleMarkAsInProgress={handleMarkAsInProgress}
              onTaskClick={handleTaskClickForReview}
            />
          </TabsContent>

          <TabsContent value="wednesday">
            <TaskList
              tasks={filteredTasks.filter(task => task.days?.includes("wednesday"))}
              getStaffMember={getStaffMember}
              getCategoryIcon={getCategoryIcon}
              getStatusBadge={getStatusBadge}
              getPriorityBadge={getPriorityBadge}
              setCurrentTask={setCurrentTask}
              setIsEditTaskDialogOpen={setIsEditTaskDialogOpen}
              setIsDeleteTaskDialogOpen={setIsDeleteTaskDialogOpen}
              handleMarkAsCompleted={handleMarkAsCompleted}
              handleMarkAsInProgress={handleMarkAsInProgress}
              onTaskClick={handleTaskClickForReview}
            />
          </TabsContent>

          <TabsContent value="thursday">
            <TaskList
              tasks={filteredTasks.filter(task => task.days?.includes("thursday"))}
              getStaffMember={getStaffMember}
              getCategoryIcon={getCategoryIcon}
              getStatusBadge={getStatusBadge}
              getPriorityBadge={getPriorityBadge}
              setCurrentTask={setCurrentTask}
              setIsEditTaskDialogOpen={setIsEditTaskDialogOpen}
              setIsDeleteTaskDialogOpen={setIsDeleteTaskDialogOpen}
              handleMarkAsCompleted={handleMarkAsCompleted}
              handleMarkAsInProgress={handleMarkAsInProgress}
              onTaskClick={handleTaskClickForReview}
            />
          </TabsContent>

          <TabsContent value="friday">
            <TaskList
              tasks={filteredTasks.filter(task => task.days?.includes("friday"))}
              getStaffMember={getStaffMember}
              getCategoryIcon={getCategoryIcon}
              getStatusBadge={getStatusBadge}
              getPriorityBadge={getPriorityBadge}
              setCurrentTask={setCurrentTask}
              setIsEditTaskDialogOpen={setIsEditTaskDialogOpen}
              setIsDeleteTaskDialogOpen={setIsDeleteTaskDialogOpen}
              handleMarkAsCompleted={handleMarkAsCompleted}
              handleMarkAsInProgress={handleMarkAsInProgress}
              onTaskClick={handleTaskClickForReview}
            />
          </TabsContent>

          <TabsContent value="saturday">
            <TaskList
              tasks={filteredTasks.filter(task => task.days?.includes("saturday"))}
              getStaffMember={getStaffMember}
              getCategoryIcon={getCategoryIcon}
              getStatusBadge={getStatusBadge}
              getPriorityBadge={getPriorityBadge}
              setCurrentTask={setCurrentTask}
              setIsEditTaskDialogOpen={setIsEditTaskDialogOpen}
              setIsDeleteTaskDialogOpen={setIsDeleteTaskDialogOpen}
              handleMarkAsCompleted={handleMarkAsCompleted}
              handleMarkAsInProgress={handleMarkAsInProgress}
              onTaskClick={handleTaskClickForReview}
            />
          </TabsContent>

          <TabsContent value="sunday">
            <TaskList
              tasks={filteredTasks.filter(task => task.days?.includes("sunday"))}
              getStaffMember={getStaffMember}
              getCategoryIcon={getCategoryIcon}
              getStatusBadge={getStatusBadge}
              getPriorityBadge={getPriorityBadge}
              setCurrentTask={setCurrentTask}
              setIsEditTaskDialogOpen={setIsEditTaskDialogOpen}
              setIsDeleteTaskDialogOpen={setIsDeleteTaskDialogOpen}
              handleMarkAsCompleted={handleMarkAsCompleted}
              handleMarkAsInProgress={handleMarkAsInProgress}
              onTaskClick={handleTaskClickForReview}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Add Task Dialog */}
      <Dialog open={isAddTaskDialogOpen} onOpenChange={setIsAddTaskDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle className="flex items-center gap-2 text-xl">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Plus className="h-5 w-5 text-blue-600" />
              </div>
              Create New Task
            </DialogTitle>
          </DialogHeader>
          
          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto py-4 space-y-8 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            
            <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category" className="text-sm font-medium flex items-center gap-1">
                      Category 
                      <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={newTask.category}
                      onValueChange={(value: "FOH" | "BOH") => setNewTask({ ...newTask, category: value })}
                    >
                      <SelectTrigger id="category">
                        <SelectValue placeholder="Select main category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="FOH">FOH (Front of House)</SelectItem>
                        <SelectItem value="BOH">BOH (Back of House)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subCategory" className="text-sm font-medium flex items-center gap-1">
                      Sub-Category 
                      <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={newTask.subCategory}
                      onValueChange={(value: "cleaning" | "cutting" | "refilling" | "prep") => setNewTask({ ...newTask, subCategory: value })}
                    >
                      <SelectTrigger id="subCategory">
                        <SelectValue placeholder="Select sub-category" />
                      </SelectTrigger>
                      <SelectContent>
                        {newTask.category === "BOH" ? (
                          <>
                            <SelectItem value="cleaning">Cleaning</SelectItem>
                            <SelectItem value="cutting">Cutting</SelectItem>
                            <SelectItem value="refilling">Refilling</SelectItem>
                            <SelectItem value="prep">Prep</SelectItem>
                          </>
                        ) : (
                          <>
                            <SelectItem value="cleaning">Cleaning</SelectItem>
                            <SelectItem value="cutting">Cutting</SelectItem>
                            <SelectItem value="refilling">Refilling</SelectItem>
                          </>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title" className="text-sm font-medium flex items-center gap-1">
                      Task Title 
                      <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="title"
                      placeholder="e.g., Clean and sanitize prep area"
                      value={newTask.title}
                      onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                      className="focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="assignedTo" className="text-sm font-medium">
                      Assign To
                    </Label>
                    <Select
                      value={newTask.assignedTo && newTask.assignedTo.length > 0 ? newTask.assignedTo[0] : "unassigned"}
                      onValueChange={(value) => setNewTask({ ...newTask, assignedTo: value === "unassigned" ? [] : [value] })}
                    >
                      <SelectTrigger id="assignedTo" className="focus:ring-2 focus:ring-blue-500">
                        <SelectValue placeholder="Select staff member" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="unassigned">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-gray-500" />
                            <span>Unassigned</span>
                          </div>
                        </SelectItem>
                        {staffData
                          .filter(staff => {
                            if (newTask.category === "BOH") return staff.role === "chef";
                            if (newTask.category === "FOH") return staff.role !== "chef";
                            return true; // Show all if no category selected
                          })
                          .map((staff) => (
                          <SelectItem key={staff.id} value={staff.id}>
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                                <span className="text-xs font-medium text-blue-600">
                                  {staff.name.charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <span>{staff.name}</span>
                              <span className="text-xs text-muted-foreground">({staff.position})</span>
                              {staff.role === "chef" && (
                                <ChefHat className="h-3 w-3 text-orange-600" />
                              )}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="estimatedTime" className="text-sm font-medium">
                    Estimated Time
                  </Label>
                  <Input
                    id="estimatedTime"
                    placeholder="e.g., 30 minutes, 2 hours"
                    value={newTask.estimatedTime || ""}
                    onChange={(e) => setNewTask({ ...newTask, estimatedTime: e.target.value })}
                    className="focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description" className="text-sm font-medium">
                    Description
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Provide detailed instructions for this task..."
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                    rows={3}
                    className="resize-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
            </div>

            {/* Evidence Requirements Section */}
            <div className="space-y-4">
              <div className="px-1 space-y-4">
                {/* Combined Evidence Requirements */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Image Requirement */}
                  <div className="space-y-3">
                    <Label className="text-sm font-medium flex items-center gap-2">
                      <Camera className="h-4 w-4" />
                      Photo Evidence Required
                    </Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        type="button"
                        variant={newTask.imageRequired ? "default" : "outline"}
                        size="sm"
                        onClick={() => setNewTask({ ...newTask, imageRequired: true })}
                        className={`transition-all ${newTask.imageRequired ? 'bg-green-600 hover:bg-green-700' : 'hover:bg-green-50 hover:border-green-300'}`}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Yes
                      </Button>
                      <Button
                        type="button"
                        variant={!newTask.imageRequired ? "default" : "outline"}
                        size="sm"
                        onClick={() => setNewTask({ ...newTask, imageRequired: false })}
                        className={`transition-all ${!newTask.imageRequired ? 'bg-gray-600 hover:bg-gray-700' : 'hover:bg-gray-50 hover:border-gray-300'}`}
                      >
                        <X className="h-4 w-4 mr-1" />
                        No
                      </Button>
                    </div>
                  </div>

                  {/* Video Requirement */}
                  <div className="space-y-3">
                    <Label className="text-sm font-medium flex items-center gap-2">
                      <Video className="h-4 w-4" />
                      Video Evidence Required
                    </Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        type="button"
                        variant={newTask.videoRequired ? "default" : "outline"}
                        size="sm"
                        onClick={() => setNewTask({ ...newTask, videoRequired: true })}
                        className={`transition-all ${newTask.videoRequired ? 'bg-green-600 hover:bg-green-700' : 'hover:bg-green-50 hover:border-green-300'}`}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Yes
                      </Button>
                      <Button
                        type="button"
                        variant={!newTask.videoRequired ? "default" : "outline"}
                        size="sm"
                        onClick={() => setNewTask({ ...newTask, videoRequired: false })}
                        className={`transition-all ${!newTask.videoRequired ? 'bg-gray-600 hover:bg-gray-700' : 'hover:bg-gray-50 hover:border-gray-300'}`}
                      >
                        <X className="h-4 w-4 mr-1" />
                        No
                      </Button>
                    </div>
                  </div>
                </div>
                
                {/* Help Text */}
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-600">
                    Staff will need to upload the selected evidence types when marking this task as complete
                  </p>
                </div>
              </div>
            </div>

            {/* Days and Priority Section */}
            <div className="space-y-4">
              <div className="px-1 space-y-4">
                {/* Side-by-side buttons */}
                <div className="grid grid-cols-2 gap-4">
                  <Button
                    type="button"
                    variant={activeTaskSection === 'days' ? "default" : "outline"}
                    size="sm"
                    onClick={() => setActiveTaskSection(activeTaskSection === 'days' ? null : 'days')}
                    className={`transition-all ${
                      activeTaskSection === 'days'
                        ? 'bg-purple-600 hover:bg-purple-700 text-white'
                        : 'hover:bg-purple-50 hover:border-purple-300'
                    }`}
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Select Days
                  </Button>
                  <Button
                    type="button"
                    variant={activeTaskSection === 'priority' ? "default" : "outline"}
                    size="sm"
                    onClick={() => setActiveTaskSection(activeTaskSection === 'priority' ? null : 'priority')}
                    className={`transition-all ${
                      activeTaskSection === 'priority'
                        ? 'bg-red-600 hover:bg-red-700 text-white'
                        : 'hover:bg-red-50 hover:border-red-300'
                    }`}
                  >
                    <Star className="h-4 w-4 mr-2" />
                    Priority Task
                  </Button>
                </div>

                {/* Days Selection Content */}
                {activeTaskSection === 'days' && (
                  <div className="space-y-3 animate-in slide-in-from-top-2 duration-200">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const allDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
                        const currentDays = newTask.days || [];
                        const allSelected = allDays.every(day => currentDays.includes(day as any));
                        
                        if (allSelected) {
                          setNewTask({ ...newTask, days: [] });
                        } else {
                          setNewTask({ ...newTask, days: allDays as any });
                        }
                      }}
                      className="w-full mb-2 transition-all hover:bg-purple-50 hover:border-purple-300"
                    >
                      {(() => {
                        const allDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
                        const currentDays = newTask.days || [];
                        const allSelected = allDays.every(day => currentDays.includes(day as any));
                        return allSelected ? 'Deselect All Days' : 'Select All Days';
                      })()}
                    </Button>
                    <div className="grid grid-cols-4 md:grid-cols-7 gap-2">
                      {[
                        { value: 'monday', label: 'Mon' },
                        { value: 'tuesday', label: 'Tue' },
                        { value: 'wednesday', label: 'Wed' },
                        { value: 'thursday', label: 'Thu' },
                        { value: 'friday', label: 'Fri' },
                        { value: 'saturday', label: 'Sat' },
                        { value: 'sunday', label: 'Sun' }
                      ].map((day) => (
                      <Button
                        key={day.value}
                        type="button"
                        variant={newTask.days?.includes(day.value as any) ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          const currentDays = newTask.days || [];
                          const isSelected = currentDays.includes(day.value as any);
                          const updatedDays = isSelected 
                            ? currentDays.filter(d => d !== day.value)
                            : [...currentDays, day.value as any];
                          setNewTask({ ...newTask, days: updatedDays });
                        }}
                        className={`transition-all ${
                          newTask.days?.includes(day.value as any) 
                            ? 'bg-purple-600 hover:bg-purple-700' 
                            : 'hover:bg-purple-50 hover:border-purple-300'
                        }`}
                      >
                        {day.label}
                      </Button>
                    ))}
                    </div>
                    <div className="bg-purple-50 rounded-lg p-3">
                      <p className="text-xs text-purple-700">
                        💡 Select days for recurring tasks. Leave empty for one-time tasks.
                      </p>
                    </div>
                  </div>
                )}

                {/* Priority Content */}
                {activeTaskSection === 'priority' && (
                  <div className="space-y-3 animate-in slide-in-from-top-2 duration-200">
                    <Button
                      type="button"
                      variant={newTask.priority === 'high' ? "default" : "outline"}
                      size="sm"
                      onClick={() => setNewTask({ 
                        ...newTask, 
                        priority: newTask.priority === 'high' ? undefined : 'high'
                      })}
                      className={`w-full transition-all ${
                        newTask.priority === 'high'
                          ? 'bg-red-600 hover:bg-red-700 text-white'
                          : 'hover:bg-red-50 hover:border-red-300'
                      }`}
                    >
                      <Star className="h-4 w-4 mr-2" />
                      {newTask.priority === 'high' ? 'Priority Task (ON)' : 'Mark as Priority Task'}
                    </Button>
                    <div className="bg-red-50 rounded-lg p-3">
                      <p className="text-xs text-red-700">
                        🎯 Priority tasks will be highlighted and shown first to staff.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Fixed Footer */}
          <DialogFooter className="flex-shrink-0 pt-6 border-t bg-gray-50 -mx-6 -mb-6 px-6 pb-6 rounded-b-lg">
            <div className="flex gap-3 w-full sm:w-auto">
              <Button 
                variant="outline" 
                onClick={() => {
                  setActiveTaskSection(null);
                  setIsAddTaskDialogOpen(false);
                }}
                className="flex-1 sm:flex-none"
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button 
                onClick={handleAddTask}
                className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700"
                disabled={!newTask.title.trim()}
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Task
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Prep Task Dialog */}
      <Dialog open={isAddPrepTaskDialogOpen} onOpenChange={setIsAddPrepTaskDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ChefHat className="h-5 w-5" />
              Add New Prep Task
            </DialogTitle>
            <p className="text-sm text-muted-foreground">
              Create a preparation task for kitchen ingredients
            </p>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="prep-description">Description (Optional)</Label>
                <Textarea
                  id="prep-description"
                  placeholder="Additional preparation instructions..."
                  value={newPrepTask.description || ""}
                  onChange={(e) => setNewPrepTask({ ...newPrepTask, description: e.target.value })}
                  rows={3}
                />
              </div>
            </div>

            {/* Prep Item Selection */}
            <div className="space-y-4 p-4 border rounded-lg bg-blue-50">
              <h3 className="font-medium text-blue-900">Prep Item Details</h3>
              
              <div>
                <Label htmlFor="prep-ingredient">Select Ingredient</Label>
                <Select 
                  value={newPrepTask.prepItem?.itemName || ""} 
                  onValueChange={(value) => {
                    const selectedIngredient = prepIngredients.find(ingredient => ingredient.name === value);
                    setNewPrepTask({ 
                      ...newPrepTask, 
                      prepItem: {
                        ...newPrepTask.prepItem!,
                        itemName: value,
                        menuItemId: selectedIngredient?.id || "",
                        unit: (selectedIngredient?.unit as any) || "kg"
                      }
                    });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose prep ingredient" />
                  </SelectTrigger>
                  <SelectContent>
                    {prepIngredients.map((ingredient) => (
                      <SelectItem key={ingredient.id} value={ingredient.name}>
                        {ingredient.name} ({ingredient.unit})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="prep-quantity">Quantity to Prepare</Label>
                  <Input
                    id="prep-quantity"
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="0"
                    value={newPrepTask.prepItem?.quantity || ""}
                    onChange={(e) => setNewPrepTask({ 
                      ...newPrepTask, 
                      prepItem: {
                        ...newPrepTask.prepItem!,
                        quantity: Number(e.target.value)
                      }
                    })}
                  />
                </div>
                
                <div>
                  <Label htmlFor="prep-unit">Unit</Label>
                  <Select 
                    value={newPrepTask.prepItem?.unit || "kg"} 
                    onValueChange={(value) => setNewPrepTask({ 
                      ...newPrepTask, 
                      prepItem: {
                        ...newPrepTask.prepItem!,
                        unit: value as any
                      }
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kg">kg</SelectItem>
                      <SelectItem value="grams">grams</SelectItem>
                      <SelectItem value="liters">liters</SelectItem>
                      <SelectItem value="ml">ml</SelectItem>
                      <SelectItem value="pieces">pieces</SelectItem>
                      <SelectItem value="ounces">ounces</SelectItem>
                      <SelectItem value="cups">cups</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="prep-target">Target Amount (for tracking)</Label>
                <Input
                  id="prep-target"
                  type="number"
                  min="0"
                  step="0.1"
                  placeholder="Same as quantity"
                  value={newPrepTask.prepItem?.targetAmount || ""}
                  onChange={(e) => setNewPrepTask({ 
                    ...newPrepTask, 
                    prepItem: {
                      ...newPrepTask.prepItem!,
                      targetAmount: Number(e.target.value)
                    }
                  })}
                />
              </div>
            </div>

            {/* Assignment */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="prep-assigned">Assign To Chef</Label>
                <Select 
                  value={newPrepTask.assignedTo?.[0] || ""} 
                  onValueChange={(value) => setNewPrepTask({ 
                    ...newPrepTask, 
                    assignedTo: value ? [value] : [] 
                  })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select chef" />
                  </SelectTrigger>
                  <SelectContent>
                    {staffData
                      .filter((staff) => staff.role === "chef" || staff.role === "kitchen")
                      .map((staff) => (
                      <SelectItem key={staff.id} value={staff.id}>
                        {staff.name} - {staff.position}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="prep-priority">Priority</Label>
                <Select 
                  value={newPrepTask.priority || "medium"} 
                  onValueChange={(value) => setNewPrepTask({ 
                    ...newPrepTask, 
                    priority: value as any 
                  })}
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
            </div>
          </div>
          
          <DialogFooter className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={() => setIsAddPrepTaskDialogOpen(false)}
            >
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button 
              onClick={handleAddPrepTask}
              className="bg-green-600 hover:bg-green-700"
              disabled={!newPrepTask.prepItem?.itemName || !newPrepTask.prepItem?.quantity || newPrepTask.prepItem?.quantity <= 0}
            >
              <ChefHat className="h-4 w-4 mr-2" />
              Create Prep Task
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Task Dialog */}
      <Dialog open={isEditTaskDialogOpen} onOpenChange={setIsEditTaskDialogOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[80vh] flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle>
              {currentTask && (currentTask.status === "completed" || currentTask.status === "done") 
                ? "View Task Details" 
                : "Edit Task"
              }
            </DialogTitle>
          </DialogHeader>
          {currentTask && (
            <div className="flex-1 overflow-y-auto pr-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {(currentTask.status === "completed" || currentTask.status === "done") && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md">
                  <div className="flex items-center gap-2 text-green-800">
                    <CheckCircle className="h-4 w-4" />
                    <span className="text-sm font-medium">Task Completed</span>
                  </div>
                  <p className="text-xs text-green-700 mt-1">
                    This task has been completed and cannot be edited. You can only view the details.
                  </p>
                </div>
              )}
              <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-title">Task Title</Label>
                  <Input
                    id="edit-title"
                    value={currentTask.title}
                    onChange={(e) => setCurrentTask({ ...currentTask, title: e.target.value })}
                    disabled={currentTask.status === "completed" || currentTask.status === "done"}
                    className={currentTask.status === "completed" || currentTask.status === "done" ? "opacity-60" : ""}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-assignedTo">
                    Assign To
                  </Label>
                  <Select
                    value={currentTask.assignedTo && currentTask.assignedTo.length > 0 ? currentTask.assignedTo[0] : "unassigned"}
                    onValueChange={(value) => setCurrentTask({ ...currentTask, assignedTo: value === "unassigned" ? [] : [value] })}
                    disabled={currentTask.status === "completed" || currentTask.status === "done"}
                  >
                    <SelectTrigger id="edit-assignedTo" className={currentTask.status === "completed" || currentTask.status === "done" ? "opacity-60" : ""}>
                      <SelectValue placeholder="Select staff member" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unassigned">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-gray-500" />
                          <span>Unassigned</span>
                        </div>
                      </SelectItem>
                      {staffData
                        .filter(staff => {
                          if (currentTask.category === "BOH") return staff.role === "chef";
                          if (currentTask.category === "FOH") return staff.role !== "chef";
                          return true; // Show all if no category selected
                        })
                        .map((staff) => (
                        <SelectItem key={staff.id} value={staff.id}>
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                              <span className="text-xs font-medium text-blue-600">
                                {staff.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <span>{staff.name}</span>
                            <span className="text-xs text-muted-foreground">({staff.position})</span>
                            {staff.role === "chef" && (
                              <ChefHat className="h-3 w-3 text-orange-600" />
                            )}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-estimatedTime">Estimated Time</Label>
                <Input
                  id="edit-estimatedTime"
                  placeholder="e.g., 30 minutes, 2 hours"
                  value={currentTask.estimatedTime || ""}
                  onChange={(e) => setCurrentTask({ ...currentTask, estimatedTime: e.target.value })}
                  disabled={currentTask.status === "completed" || currentTask.status === "done"}
                  className={currentTask.status === "completed" || currentTask.status === "done" ? "opacity-60" : ""}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  value={currentTask.description}
                  onChange={(e) => setCurrentTask({ ...currentTask, description: e.target.value })}
                  rows={3}
                  disabled={currentTask.status === "completed" || currentTask.status === "done"}
                  className={currentTask.status === "completed" || currentTask.status === "done" ? "opacity-60" : ""}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-category">Category</Label>
                  <Select
                    value={currentTask.category}
                    onValueChange={(value: "FOH" | "BOH") => setCurrentTask({ ...currentTask, category: value })}
                    disabled={currentTask.status === "completed" || currentTask.status === "done"}
                  >
                    <SelectTrigger id="edit-category" className={currentTask.status === "completed" || currentTask.status === "done" ? "opacity-60" : ""}>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="FOH">Front of House (FOH)</SelectItem>
                      <SelectItem value="BOH">Back of House (BOH)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-subcategory">Sub Category</Label>
                  <Select
                    value={currentTask.subCategory}
                    onValueChange={(value: "cleaning" | "cutting" | "refilling" | "prep") => setCurrentTask({ ...currentTask, subCategory: value })}
                    disabled={currentTask.status === "completed" || currentTask.status === "done"}
                  >
                    <SelectTrigger id="edit-subcategory" className={currentTask.status === "completed" || currentTask.status === "done" ? "opacity-60" : ""}>
                      <SelectValue placeholder="Select sub category" />
                    </SelectTrigger>
                    <SelectContent>
                      {currentTask.category === "BOH" ? (
                        <>
                          <SelectItem value="cleaning">Cleaning</SelectItem>
                          <SelectItem value="cutting">Cutting</SelectItem>
                          <SelectItem value="refilling">Refilling</SelectItem>
                          <SelectItem value="prep">Prep</SelectItem>
                        </>
                      ) : (
                        <>
                          <SelectItem value="cleaning">Cleaning</SelectItem>
                          <SelectItem value="cutting">Cutting</SelectItem>
                          <SelectItem value="refilling">Refilling</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-status">Status</Label>
                <div className="flex items-center gap-2 p-2 border rounded-md bg-gray-50">
                  <div className={`h-2 w-2 rounded-full ${
                    currentTask.status === "unknown" ? "bg-gray-400" :
                    currentTask.status === "submitted" ? "bg-blue-500" :
                    currentTask.status === "done" ? "bg-green-500" :
                    currentTask.status === "declined" ? "bg-red-500" : "bg-gray-400"
                  }`} />
                  <span className="text-sm font-medium capitalize">
                    {currentTask.status}
                  </span>
                  <span className="text-xs text-muted-foreground ml-auto">
                    (Read Only)
                  </span>
                </div>
              </div>

              {/* Task Activity Information */}
              <div className="mt-4 p-3 bg-muted rounded-md space-y-2">
                <h4 className="text-sm font-medium">Task Activity</h4>

                <div className="text-xs text-muted-foreground">
                  <span className="font-medium">Created:</span> {formatDate(currentTask.createdAt)}
                </div>

                {currentTask.startedAt && currentTask.assignedTo && currentTask.assignedTo.length > 0 && (
                  <div className="text-xs text-muted-foreground">
                    <span className="font-medium">Started by:</span> {getStaffMember(currentTask.assignedTo[0])?.name || "Unknown"} on {formatDate(currentTask.startedAt)} at {new Date(currentTask.startedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                )}

                {currentTask.status === "done" && currentTask.completedBy && currentTask.completedAt && (
                  <div className="text-xs text-muted-foreground">
                    <span className="font-medium">Completed by:</span> {getStaffMember(currentTask.completedBy)?.name || "Unknown"} on {formatDate(currentTask.completedAt)} at {new Date(currentTask.completedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                )}
              </div>
            </div>
            </div>
          )}
          <DialogFooter className="flex-shrink-0">
            <Button variant="outline" onClick={() => setIsEditTaskDialogOpen(false)}>
              {currentTask && (currentTask.status === "completed" || currentTask.status === "done") 
                ? "Close" 
                : "Cancel"
              }
            </Button>
            {currentTask && !(currentTask.status === "completed" || currentTask.status === "done") && (
              <Button onClick={handleEditTask}>Save Changes</Button>
            )}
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
            <p>Are you sure you want to delete this task? This action cannot be undone.</p>
            {currentTask && (
              <div className="mt-2 p-3 bg-muted rounded-md space-y-2">
                <p className="font-medium">{currentTask.title}</p>
                <p className="text-sm text-muted-foreground">{currentTask.description}</p>

                <div className="mt-3 space-y-1">
                  <div className="text-xs text-muted-foreground">
                    <span className="font-medium">Category:</span> {currentTask.category.charAt(0).toUpperCase() + currentTask.category.slice(1)}
                  </div>

                  <div className="text-xs text-muted-foreground">
                    <span className="font-medium">Status:</span> {currentTask.status.charAt(0).toUpperCase() + currentTask.status.slice(1)}
                  </div>

                  <div className="text-xs text-muted-foreground">
                    <span className="font-medium">Created:</span> {formatDate(currentTask.createdAt)}
                  </div>

                  {currentTask.startedAt && currentTask.assignedTo && currentTask.assignedTo.length > 0 && (
                    <div className="text-xs text-muted-foreground">
                      <span className="font-medium">Started by:</span> {getStaffMember(currentTask.assignedTo[0])?.name || "Unknown"} on {formatDate(currentTask.startedAt)}
                    </div>
                  )}

                  {currentTask.status === "done" && currentTask.completedBy && currentTask.completedAt && (
                    <div className="text-xs text-muted-foreground">
                      <span className="font-medium">Completed by:</span> {getStaffMember(currentTask.completedBy)?.name || "Unknown"} on {formatDate(currentTask.completedAt)}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteTaskDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteTask}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Task Review Dialog for Admin */}
      <TaskReviewDialog
        task={currentTask}
        isOpen={isTaskReviewDialogOpen}
        onClose={() => setIsTaskReviewDialogOpen(false)}
        onApproveTask={handleApproveTask}
        onRejectTask={handleRejectTask}
        getStaffMember={getStaffMember}
        getStatusBadge={getStatusBadge}
        getCategoryIcon={getCategoryIcon}
      />

    </Layout>
  );
};

export default TaskManagement;
