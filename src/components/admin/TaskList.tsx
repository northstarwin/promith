import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Pencil,
  Trash2,
  CheckCircle,
  Clock,
  MoreHorizontal
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Task } from "@/data/types";

interface TaskListProps {
  tasks: Task[];
  getStaffMember: (id: string) => any;
  getCategoryIcon: (category: string) => JSX.Element;
  getPriorityBadge: (priority: string) => JSX.Element;
  getStatusBadge: (status: string) => JSX.Element;
  setCurrentTask: (task: Task) => void;
  setIsEditTaskDialogOpen: (open: boolean) => void;
  setIsDeleteTaskDialogOpen: (open: boolean) => void;
  handleMarkAsCompleted: (taskId: string) => void;
  handleMarkAsInProgress: (taskId: string) => void;
  hideAdminActions?: boolean;
  onTaskClick?: (task: Task) => void;
  showSubmissionDetails?: boolean;
}

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  getStaffMember,
  getCategoryIcon,
  getPriorityBadge,
  getStatusBadge,
  setCurrentTask,
  setIsEditTaskDialogOpen,
  setIsDeleteTaskDialogOpen,
  handleMarkAsCompleted,
  handleMarkAsInProgress,
  hideAdminActions = false,
  onTaskClick,
  showSubmissionDetails = false
}) => {
  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Task</TableHead>
              <TableHead>Assigned To</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tasks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  No tasks found
                </TableCell>
              </TableRow>
            ) : (
              tasks.map((task) => {
                const staffMember = task.assignedTo && task.assignedTo.length > 0 ? getStaffMember(task.assignedTo[0]) : null;
                const isCompleted = task.status === "completed" || task.status === "done";
                return (
                  <TableRow
                    key={task.id}
                    className={`cursor-pointer hover:bg-muted/50 ${
                      isCompleted 
                        ? "opacity-60 bg-gray-50/50 hover:bg-gray-100/50" 
                        : ""
                    }`}
                    onClick={() => {
                      if (onTaskClick) {
                        onTaskClick(task);
                      } else {
                        setCurrentTask(task);
                        setIsEditTaskDialogOpen(true);
                      }
                    }}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className={`p-1.5 rounded-full ${
                          isCompleted 
                            ? "bg-gray-200/50" 
                            : "bg-primary/10"
                        }`}>
                          {getCategoryIcon(task.category)}
                        </div>
                        <div>
                          <div className={`font-medium ${
                            isCompleted 
                              ? "line-through text-gray-500" 
                              : ""
                          }`}>{task.title}</div>
                          <div className={`text-xs truncate max-w-[200px] ${
                            isCompleted 
                              ? "text-gray-400 line-through" 
                              : "text-muted-foreground"
                          }`}>
                            {task.description}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {task.status === "completed" && task.completedBy ? (
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback>
                              {getStaffMember(task.completedBy)?.name.split(" ").map(n => n[0]).join("") || "?"}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <span>{getStaffMember(task.completedBy)?.name || "Unknown"}</span>
                            <div className="text-xs text-muted-foreground">Completed by</div>
                          </div>
                        </div>
                      ) : task.status === "in-progress" && task.assignedTo && task.assignedTo.length > 0 ? (
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback>
                              {getStaffMember(task.assignedTo[0])?.name.split(" ").map(n => n[0]).join("") || "?"}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <span>{getStaffMember(task.assignedTo[0])?.name || "Unknown"}</span>
                            <div className="text-xs text-muted-foreground">In progress</div>
                          </div>
                        </div>
                      ) : staffMember ? (
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback>
                              {staffMember.name.split(" ").map(n => n[0]).join("")}
                            </AvatarFallback>
                          </Avatar>
                          <span>{staffMember.name}</span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">Unassigned</span>
                      )}
                    </TableCell>
                    <TableCell>{getPriorityBadge(task.priority)}</TableCell>
                    <TableCell>{getStatusBadge(task.status)}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              setCurrentTask(task);
                              setIsEditTaskDialogOpen(true);
                            }}
                          >
                            <Pencil className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          {task.status !== "completed" && (
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMarkAsCompleted(task.id);
                              }}
                            >
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Mark as Completed
                            </DropdownMenuItem>
                          )}
                          {task.status !== "in-progress" && task.status !== "completed" && (
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMarkAsInProgress(task.id);
                              }}
                            >
                              <Clock className="mr-2 h-4 w-4" />
                              Mark as In Progress
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCurrentTask(task);
                              setIsDeleteTaskDialogOpen(true);
                            }}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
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

export default TaskList;
