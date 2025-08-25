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
  Search,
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
  ChefHat,
  RotateCcw,
  Users,
  Settings,
  Camera,
  CalendarDays,
  X,
  Check
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/components/ui/sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import TaskList from "@/components/admin/TaskList";
import TaskDetailDialog, { TaskSubmission } from "@/components/staff/TaskDetailDialog";
import { Task } from "@/data/types";
import { useStaffPIN } from "@/components/contexts/StaffPINContext";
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

const StaffTasksPage = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>("all");
  const [selectedPriority, setSelectedPriority] = useState<string>("all");
  const [selectedTaskType, setSelectedTaskType] = useState<string>("all");
  const [selectedLocation, setSelectedLocation] = useState<string>("all");
  const [isEditTaskDialogOpen, setIsEditTaskDialogOpen] = useState(false);
  const [isDeleteTaskDialogOpen, setIsDeleteTaskDialogOpen] = useState(false);
  const [isTaskDetailDialogOpen, setIsTaskDetailDialogOpen] = useState(false);

  const [currentTask, setCurrentTask] = useState<Task | null>(null);

  // Get the active staff member from context
  const { activeStaff, staffMembers } = useStaffPIN();
  
  // Use the active staff member or fallback to Michael Rodriguez for testing
  const currentStaffMember = activeStaff ? {
    id: activeStaff.id,
    name: activeStaff.name,
    role: activeStaff.role,
    position: activeStaff.position,
  } : {
    id: "1", // Michael Rodriguez - fallback for testing
    name: "Michael Rodriguez",
    role: "waiter",
    position: "Head Waiter",
  };

  console.log("=== STAFF PAGE CURRENT USER ===");
  console.log("Active staff from context:", activeStaff);
  console.log("Active staff ID:", activeStaff?.id);
  console.log("Active staff name:", activeStaff?.name);
  console.log("Current staff member being used:", currentStaffMember);
  console.log("Final current staff member ID:", currentStaffMember.id);
  console.log("Final current staff member name:", currentStaffMember.name);

  // Mock staff data (keeping for backward compatibility)
  const staffData = staffMembers.length > 0 ? staffMembers : [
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

  // Helper function to get current day of the week
  const getCurrentDay = (): string => {
    const today = new Date();
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[today.getDay()];
  };

  // Get today's day for default tab selection
  const todayDay = getCurrentDay();

  // Weekdays data
  const weekdays = [
    { value: "all", label: "All Days" },
    { value: "sunday", label: "Sunday" },
    { value: "monday", label: "Monday" },
    { value: "tuesday", label: "Tuesday" },
    { value: "wednesday", label: "Wednesday" },
    { value: "thursday", label: "Thursday" },
    { value: "friday", label: "Friday" },
    { value: "saturday", label: "Saturday" }
  ];

  // Task type data for quick filters (matching admin interface)
  const taskTypes = [
    { value: "all", label: "All Types" },
    { value: "foh", label: "FOH Tasks" },
    { value: "boh", label: "BOH Tasks" },
    { value: "priority", label: "Priority Tasks" }
  ];

  // Load tasks on component mount
  useEffect(() => {
    console.log("=== STAFF PAGE MOUNT ===");
    console.log("Loading tasks on component mount...");
    loadTasks();

    // Listen for task updates from other pages
    const handleStorageChange = (e: StorageEvent) => {
      console.log("=== STAFF STORAGE EVENT ===");
      console.log("Storage event received:", e.key, e.newValue);
      if (e.key === 'tasksUpdated') {
        console.log('Tasks updated event detected, reloading...');
        loadTasks();
      }
    };

    const handleTaskUpdate = (e: CustomEvent) => {
      console.log("=== STAFF CUSTOM EVENT ===");
      console.log("Custom tasksUpdated event received:", e.detail);
      loadTasks();
    };

    // Listen for both storage events and custom events
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('tasksUpdated', handleTaskUpdate as EventListener);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('tasksUpdated', handleTaskUpdate as EventListener);
    };
  }, []);

  // Filter tasks when search query or filters change
  useEffect(() => {
    filterTasks();
  }, [tasks, searchQuery, selectedSubCategory, selectedPriority, selectedTaskType, selectedLocation]);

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
    try {
      console.log("=== STAFF PAGE: loadTasks called ===");
      // Initialize mock tasks if needed
      initializeMockTasks(staffData);

      // Debug: Log localStorage contents
      console.log("=== STAFF DEBUG INFO ===");
      console.log("localStorage keys:", Object.keys(localStorage));
      console.log("tasks_local:", localStorage.getItem('tasks_local'));
      console.log("backend_available:", localStorage.getItem('backend_available'));

      // Get all tasks
      console.log("Calling getAllTasks...");
      const allTasks = await getAllTasks();
      console.log("Staff side loaded tasks:", allTasks); // Debug log
      console.log("Total tasks found:", allTasks.length); // Debug log
      
      // Show ALL tasks to all staff members - filtering only happens at submission level
      console.log("Showing all tasks to staff member:", currentStaffMember.name);
      console.log("Setting tasks state with", allTasks.length, "tasks");
      setTasks(allTasks as any); // Show all tasks to everyone
    } catch (error) {
      console.error("Error loading tasks:", error);
      toast.error("Failed to load tasks");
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

    // Filter by subcategory
    if (selectedSubCategory !== "all") {
      filtered = filtered.filter(task => task.subCategory === selectedSubCategory);
    }

    // Filter by priority
    if (selectedPriority !== "all") {
      filtered = filtered.filter(task => task.priority === selectedPriority);
    }

    // Filter by task type (priority, FOH, BOH, or specific weekdays)
    if (selectedTaskType !== "all") {
      const weekdays = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
      
      // Priority Tasks: Only show tasks marked as priority (high priority)
      if (selectedTaskType === "priority") {
        filtered = filtered.filter(task => task.priority === "high");
      }
      
      // FOH Tasks: Only show FOH tasks
      if (selectedTaskType === "foh") {
        filtered = filtered.filter(task => task.category === "FOH");
      }
      
      // BOH Tasks: Only show BOH tasks
      if (selectedTaskType === "boh") {
        filtered = filtered.filter(task => task.category === "BOH");
      }
      
      // Weekday filter: Show tasks scheduled for specific weekday
      if (weekdays.includes(selectedTaskType)) {
        filtered = filtered.filter(task => {
          if (task.days && task.days.length > 0) {
            return task.days.includes(selectedTaskType as any);
          }
          return false;
        });
      }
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
        return <div className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full">Unknown</div>;
    }
  };

  // Get status badge variant
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "done":
        return <div className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">Completed</div>;
      case "submitted":
        return <div className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">Submitted</div>;
      case "unknown":
        return <div className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">Pending</div>;
      case "declined":
        return <div className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">Declined</div>;
      // Legacy status support for backward compatibility
      case "completed":
        return <div className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">Completed</div>;
      case "in-progress":
        return <div className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">In Progress</div>;
      case "pending":
        return <div className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">Pending</div>;
      default:
        return <div className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full">{status}</div>;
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

  // Handle editing task
  const handleEditTask = () => {
    // Validate required fields
    if (!currentTask || !currentTask.title || !currentTask.dueDate) {
      toast.error("Please fill in all required fields");
      return;
    }

    // Update the task
    updateTask(currentTask.id, currentTask);

    // Update local state
    setTasks(tasks.map(task => task.id === currentTask.id ? currentTask : task));

    // Close dialog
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

    // Close dialog
    setIsDeleteTaskDialogOpen(false);

    // Show success message
    toast.success("Task deleted successfully");
  };

  // Handle marking task as completed
  const handleMarkAsCompleted = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    // Auto-assign task to current staff member if unassigned
    const updatedTask = {
      ...task,
      status: "done" as const,
      completedAt: new Date().toISOString(),
      assignedTo: task.assignedTo && task.assignedTo.length > 0 
        ? task.assignedTo 
        : [currentStaffMember.id] // Assign to current staff if unassigned
    };

    // Update the task in service
    updateTask(taskId, updatedTask);

    // Update local state
    setTasks(tasks.map(t => 
      t.id === taskId ? updatedTask : t
    ));

    // Show success message
    toast.success(`Task completed and assigned to ${currentStaffMember.name}`);
  };

  // Handle marking task as in progress
  const handleMarkAsInProgress = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    // Auto-assign task to current staff member if unassigned and mark as in progress
    const updatedTask = {
      ...task,
      status: "submitted" as const,
      assignedTo: task.assignedTo && task.assignedTo.length > 0 
        ? task.assignedTo 
        : [currentStaffMember.id] // Assign to current staff if unassigned
    };

    // Update the task in service
    updateTask(taskId, updatedTask);

    // Update local state
    setTasks(tasks.map(t => 
      t.id === taskId ? updatedTask : t
    ));

    // Show success message
    toast.success(`Task in progress and assigned to ${currentStaffMember.name}`);
  };

  // Handle task click - open detail dialog
  const handleTaskClick = (task: Task) => {
    setCurrentTask(task);
    setIsTaskDetailDialogOpen(true);
  };

  // Handle task submission
  const handleSubmitTask = async (taskId: string, submission: TaskSubmission) => {
    try {
      // In a real app, you would upload files and get URLs
      const submissionImages: string[] = [];
      const submissionVideos: string[] = [];

      // Mock file upload - in reality you'd upload to cloud storage
      for (const imageFile of submission.images) {
        // Mock URL - replace with actual upload logic
        const imageUrl = URL.createObjectURL(imageFile);
        submissionImages.push(imageUrl);
      }

      for (const videoFile of submission.videos) {
        // Mock URL - replace with actual upload logic
        const videoUrl = URL.createObjectURL(videoFile);
        submissionVideos.push(videoUrl);
      }

      // Update task with submission data and auto-assign to current staff
      const updatedTask = { 
        ...tasks.find(t => t.id === taskId)!,
        status: "submitted" as const,
        submittedAt: new Date().toISOString(),
        submittedBy: currentStaffMember.id,
        submissionNotes: submission.notes,
        submissionImages,
        submissionVideos,
        // Auto-assign to current staff member if unassigned
        assignedTo: tasks.find(t => t.id === taskId)!.assignedTo && tasks.find(t => t.id === taskId)!.assignedTo!.length > 0
          ? tasks.find(t => t.id === taskId)!.assignedTo
          : [currentStaffMember.id]
      };

      // Update the task in service
      updateTask(taskId, updatedTask);

      // Update local state
      setTasks(tasks.map(t => 
        t.id === taskId ? updatedTask : t
      ));

      toast.success(`Task submitted for review and assigned to ${currentStaffMember.name}`);
    } catch (error) {
      console.error("Failed to submit task:", error);
      toast.error("Failed to submit task");
      throw error;
    }
  };

  return (
    <Layout title="Staff Tasks" requiredRoles={["staff", "waiter", "chef", "hostess", "bartender", "admin", "manager"]}>
      <div className="space-y-6">
        <div className="flex justify-between items-center gap-4">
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
              size="sm" 
              onClick={loadTasks}
              className="flex items-center gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Refresh
            </Button>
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

        {/* Task Types Filter - Quick access buttons (matching admin interface) */}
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

        <Tabs defaultValue={todayDay} className="space-y-4">
          <div className="space-y-2">
            {/* Day Filters */}
            <TabsList className="w-full justify-start">
              <TabsTrigger value="all">All Tasks</TabsTrigger>
              <TabsTrigger value="monday" className={todayDay === "monday" ? "text-blue-600" : ""}>
                Mon
              </TabsTrigger>
              <TabsTrigger value="tuesday" className={todayDay === "tuesday" ? "text-blue-600" : ""}>
                Tue
              </TabsTrigger>
              <TabsTrigger value="wednesday" className={todayDay === "wednesday" ? "text-blue-600" : ""}>
                Wed
              </TabsTrigger>
              <TabsTrigger value="thursday" className={todayDay === "thursday" ? "text-blue-600" : ""}>
                Thu
              </TabsTrigger>
              <TabsTrigger value="friday" className={todayDay === "friday" ? "text-blue-600" : ""}>
                Fri
              </TabsTrigger>
              <TabsTrigger value="saturday" className={todayDay === "saturday" ? "text-blue-600" : ""}>
                Sat
              </TabsTrigger>
              <TabsTrigger value="sunday" className={todayDay === "sunday" ? "text-blue-600" : ""}>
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
              hideAdminActions={true}
              onTaskClick={handleTaskClick}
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
              hideAdminActions={true}
              onTaskClick={handleTaskClick}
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
              hideAdminActions={true}
              onTaskClick={handleTaskClick}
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
              hideAdminActions={true}
              onTaskClick={handleTaskClick}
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
              hideAdminActions={true}
              onTaskClick={handleTaskClick}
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
              hideAdminActions={true}
              onTaskClick={handleTaskClick}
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
              hideAdminActions={true}
              onTaskClick={handleTaskClick}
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
              hideAdminActions={true}
              onTaskClick={handleTaskClick}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Task Detail Dialog for Staff */}
      <TaskDetailDialog
        task={currentTask}
        isOpen={isTaskDetailDialogOpen}
        onClose={() => setIsTaskDetailDialogOpen(false)}
        onSubmitTask={handleSubmitTask}
        onMarkInProgress={handleMarkAsInProgress}
        getStaffMember={getStaffMember}
        getStatusBadge={getStatusBadge}
        getCategoryIcon={getCategoryIcon}
        currentStaffMember={currentStaffMember}
      />
    </Layout>
  );
};

export default StaffTasksPage;
