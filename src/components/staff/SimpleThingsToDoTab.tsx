import logger from "@/components/utils/logger";
import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ClipboardList, Brush, Scissors, RefreshCw, CheckCircle, RefreshCcw, Camera } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Task, getAllTasks, markTaskAsCompleted } from "@/api/taskService";
import BackendStatusIndicator from "@/components/ui/BackendStatusIndicator";

interface SimpleThingsToDoTabProps {
  staffData: any[];
}

const SimpleThingsToDoTab: React.FC<SimpleThingsToDoTabProps> = ({ staffData }) => {
  const [recentTasks, setRecentTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [isPhotoDialogOpen, setIsPhotoDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    logger.info("Component mounted", "SimpleThingsToDoTab");
    toast.success("Simple Things to Do tab loaded successfully");
    loadRecentTasks();
  }, []);

  // Load recent tasks from API
  const loadRecentTasks = async () => {
    try {
      const allTasks = await getAllTasks();
      // Get 3 random unknown tasks (equivalent to pending in the old system)
      const pendingTasks = allTasks.filter(task => task.status === "unknown");
      const randomTasks = pendingTasks.sort(() => 0.5 - Math.random()).slice(0, 3);
      setRecentTasks(randomTasks);

      // Initialize filtered tasks with all tasks
      setFilteredTasks(allTasks);
    } catch (error) {
      console.error('Error loading tasks:', error);
      toast.error('Failed to load tasks');
    }
  };

  const handleFilterTasks = async (filter: string) => {
    try {
      const allTasks = await getAllTasks();
      setActiveFilter(filter);

      if (filter === "all") {
        setFilteredTasks(allTasks);
      } else if (filter === "cleaning") {
        setFilteredTasks(allTasks.filter(task => task.category === "cleaning"));
      } else if (filter === "cutting") {
        setFilteredTasks(allTasks.filter(task => task.category === "cutting"));
      } else if (filter === "refilling") {
        setFilteredTasks(allTasks.filter(task => task.category === "refilling"));
      }
    } catch (error) {
      console.error('Error filtering tasks:', error);
      toast.error('Failed to filter tasks');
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
      setSelectedTask(task);
      setIsPhotoDialogOpen(true);
      return;
    }
    
    // If no photo required or photo already captured, complete directly
    handleCompleteTask(task.id);
  };

  // Handle completing task with photo
  const handleCompleteTaskWithPhoto = async () => {
    if (!selectedTask) return;
    
    if (selectedTask.imageRequired && !capturedPhoto) {
      toast.error("Please capture a photo to complete this task");
      return;
    }

    setIsUploading(true);
    
    try {
      // Complete the task
      await handleCompleteTask(selectedTask.id);
      
      setIsUploading(false);
      setIsPhotoDialogOpen(false);
      setCapturedPhoto(null);
      setSelectedTask(null);
      
      toast.success("Task completed with photo!");
    } catch (error) {
      setIsUploading(false);
      console.error('Error completing task with photo:', error);
      toast.error("Failed to complete task with photo");
    }
  };

  const handleCompleteTask = async (taskId: string) => {
    // Get the current user ID (assuming the first staff member for demo purposes)
    const currentUserId = staffData[0]?.id || "1";
    const staffName = staffData[0]?.name || "Unknown staff";

    logger.userAction(`task completion: ${taskId}`, "SimpleThingsToDoTab", { userId: currentUserId, staffName });

    try {
      // Find the task before update
      const taskBeforeUpdate = recentTasks.find(task => task.id === taskId);
      logger.debug('Task before update', 'SimpleThingsToDoTab', { task: taskBeforeUpdate });

      // Mark the task as completed with the current user ID
      const updatedTask = await markTaskAsCompleted(taskId, currentUserId);

      if (updatedTask) {
        logger.dataOperation('update', 'task', 'SimpleThingsToDoTab', { taskId: updatedTask.id });

        // Update local state with the task returned from the service
        setRecentTasks(recentTasks.map(task => {
          if (task.id === taskId) {
            return updatedTask;
          }
          return task;
        }));

        // Show success message with staff name
        toast.success(`Task marked as completed by ${staffName}`);
      } else {
        logger.error('Failed to update task', 'SimpleThingsToDoTab');
        toast.error('Failed to mark task as completed');
      }

      // Refresh the tasks
      await loadRecentTasks();
    } catch (error) {
      console.error('Error completing task:', error);
      toast.error('Failed to mark task as completed');
    }
  };

  return (
    <div className="space-y-4">
      {/* Backend Status Indicator */}
      <BackendStatusIndicator showDetails={false} />
      
      <Card>
        <CardHeader>
          <CardTitle>Things to Do</CardTitle>
          <CardDescription>
            Manage tasks for staff members
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className={activeFilter === "all" ? "border-primary" : ""}>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <div className={`${activeFilter === "all" ? "bg-primary/20" : "bg-blue-100"} p-2 rounded-full`}>
                    <ClipboardList className={`h-5 w-5 ${activeFilter === "all" ? "text-primary" : "text-blue-600"}`} />
                  </div>
                  <CardTitle className="text-lg">All Tasks</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">View and manage all staff tasks</p>
                <Button
                  className="mt-4 w-full"
                  variant={activeFilter === "all" ? "default" : "outline"}
                  onClick={() => handleFilterTasks("all")}
                >
                  View Tasks
                </Button>
              </CardContent>
            </Card>

            <Card className={activeFilter === "cleaning" ? "border-primary" : ""}>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <div className={`${activeFilter === "cleaning" ? "bg-primary/20" : "bg-green-100"} p-2 rounded-full`}>
                    <Brush className={`h-5 w-5 ${activeFilter === "cleaning" ? "text-primary" : "text-green-600"}`} />
                  </div>
                  <CardTitle className="text-lg">Cleaning Tasks</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Manage cleaning and maintenance tasks</p>
                <Button
                  className="mt-4 w-full"
                  variant={activeFilter === "cleaning" ? "default" : "outline"}
                  onClick={() => handleFilterTasks("cleaning")}
                >
                  View Tasks
                </Button>
              </CardContent>
            </Card>

            <Card className={activeFilter === "cutting" ? "border-primary" : ""}>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <div className={`${activeFilter === "cutting" ? "bg-primary/20" : "bg-purple-100"} p-2 rounded-full`}>
                    <Scissors className={`h-5 w-5 ${activeFilter === "cutting" ? "text-primary" : "text-purple-600"}`} />
                  </div>
                  <CardTitle className="text-lg">Cutting Tasks</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Manage food preparation tasks</p>
                <Button
                  className="mt-4 w-full"
                  variant={activeFilter === "cutting" ? "default" : "outline"}
                  onClick={() => handleFilterTasks("cutting")}
                >
                  View Tasks
                </Button>
              </CardContent>
            </Card>

            <Card className={activeFilter === "refilling" ? "border-primary" : ""}>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <div className={`${activeFilter === "refilling" ? "bg-primary/20" : "bg-amber-100"} p-2 rounded-full`}>
                    <RefreshCw className={`h-5 w-5 ${activeFilter === "refilling" ? "text-primary" : "text-amber-600"}`} />
                  </div>
                  <CardTitle className="text-lg">Refilling Tasks</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Manage inventory refilling tasks</p>
                <Button
                  className="mt-4 w-full"
                  variant={activeFilter === "refilling" ? "default" : "outline"}
                  onClick={() => handleFilterTasks("refilling")}
                >
                  View Tasks
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="mt-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">
                {activeFilter === "all" ? "All Tasks" :
                 activeFilter === "cleaning" ? "Cleaning Tasks" :
                 activeFilter === "cutting" ? "Cutting Tasks" :
                 activeFilter === "refilling" ? "Refilling Tasks" : "Tasks"}
              </h3>
              <Button
                variant="outline"
                size="sm"
                onClick={loadRecentTasks}
                className="flex items-center gap-1"
              >
                <RefreshCcw className="h-3.5 w-3.5" /> Refresh
              </Button>
            </div>

            <div className="space-y-4">
              {activeFilter === "all" && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium mb-2">Recent Tasks</h4>
                  <div className="space-y-3">
                    {recentTasks.length === 0 ? (
                      <div className="text-center py-4 text-muted-foreground text-sm">
                        No unknown tasks found
                      </div>
                    ) : (
                      recentTasks.map((task) => {
                        const assignedStaff = task.assignedTo ? staffData.find(staff => staff.id === task.assignedTo[0]) : null;
                        const completedByStaff = task.completedBy ? staffData.find(staff => staff.id === task.completedBy) : null;    

                        return (
                          <div key={task.id} className="border rounded-md p-3">
                            <div className="flex justify-between items-start">
                              <div>
                                <div className="flex items-center gap-2">
                                  <h4 className="font-medium">{task.title}</h4>
                                  {task.imageRequired && (
                                    <div className="flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                                      <Camera className="h-3 w-3" />
                                      Photo Required
                                    </div>
                                  )}
                                  {task.status === "done" && (
                                    <Badge variant="default" className="bg-green-500">Completed</Badge>
                                  )}
                                </div>
                                <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
                                {assignedStaff && (
                                  <p className="text-xs text-muted-foreground mt-2">Assigned to: {assignedStaff.name}</p>
                                )}
                                {task.status === "done" && completedByStaff && (
                                  <p className="text-xs text-green-600 mt-1">Completed by: {completedByStaff.name}</p>
                                )}
                              </div>
                              {task.status !== "done" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleCompleteTaskClick(task)}
                                  className="flex items-center gap-2"
                                >
                                  <CheckCircle className="h-4 w-4" />
                                  Complete
                                  {task.imageRequired && <Camera className="h-3 w-3" />}
                                </Button>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              <div>
                <h4 className="text-sm font-medium mb-2">
                  {activeFilter === "all" ? "All Tasks" :
                   activeFilter === "cleaning" ? "Cleaning Tasks" :
                   activeFilter === "cutting" ? "Cutting Tasks" :
                   activeFilter === "refilling" ? "Refilling Tasks" : "Tasks"}
                </h4>
                <div className="space-y-3">
                  {filteredTasks.length === 0 ? (
                    <div className="text-center py-4 text-muted-foreground text-sm">
                      No tasks found
                    </div>
                  ) : (
                    filteredTasks.map((task) => {
                      const assignedStaff = task.assignedTo ? staffData.find(staff => staff.id === task.assignedTo[0]) : null;
                      const completedByStaff = task.completedBy ? staffData.find(staff => staff.id === task.completedBy) : null;      

                      return (
                        <div key={task.id} className="border rounded-md p-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="font-medium">{task.title}</h4>
                                {task.imageRequired && (
                                  <div className="flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">  
                                    <Camera className="h-3 w-3" />
                                    Photo Required
                                  </div>
                                )}
                                {task.status === "done" ? (
                                  <Badge variant="default" className="bg-green-500">Completed</Badge>
                                ) : task.status === "unknown" ? (
                                  <Badge variant="outline" className="border-amber-500 text-amber-500">Pending</Badge>
                                ) : task.status === "submitted" ? (
                                  <Badge variant="outline" className="border-blue-500 text-blue-500">Submitted</Badge>
                                ) : (
                                  <Badge variant="outline" className="border-gray-500 text-gray-500">{task.status}</Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
                              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
                                <p className="text-xs text-muted-foreground">Category: {task.category || "General"}</p>
                                <p className="text-xs text-muted-foreground">Priority: {task.priority || "Medium"}</p>
                                {task.dueDate && (
                                  <p className="text-xs text-muted-foreground">Due: {new Date(task.dueDate).toLocaleDateString()}</p> 
                                )}
                              </div>
                              {assignedStaff && (
                                <p className="text-xs text-muted-foreground mt-1">Assigned to: {assignedStaff.name}</p>
                              )}
                              {task.status === "done" && completedByStaff && (
                                <p className="text-xs text-green-600 mt-1">Completed by: {completedByStaff.name}</p>
                              )}
                            </div>
                            {task.status !== "done" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleCompleteTaskClick(task)}
                                className="flex items-center gap-2"
                              >
                                <CheckCircle className="h-4 w-4" />
                                Complete
                                {task.imageRequired && <Camera className="h-3 w-3" />}
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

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

            {selectedTask && (
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-medium">{selectedTask.title}</h4>
                <p className="text-sm text-muted-foreground mt-1">{selectedTask.description}</p>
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
                setSelectedTask(null);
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

export default SimpleThingsToDoTab;
