import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Filter, Search, CheckCircle, Clock, AlertCircle, Users } from 'lucide-react';
import { Task, User, Station } from '@/data/types';
import TaskCard from './TaskCard';
import TaskForm from './TaskForm';
import TaskFilters from './TaskFilters';
import ReviewModal from './ReviewModal';
import { useTasks } from '@/components/hooks/useTasks';
import { useTaskFilters } from '@/components/hooks/useTaskFilters';

interface TaskModuleMainProps {
  user: User;
}

const TaskModuleMain: React.FC<TaskModuleMainProps> = ({ user }) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [activeTab, setActiveTab] = useState('overview');

  const {
    tasks,
    stations,
    users,
    createTask,
    updateTask,
    deleteTask,
    completeTask,
    reviewTask,
    loading
  } = useTasks();

  const {
    filteredTasks,
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    stationFilter,
    setStationFilter,
    assigneeFilter,
    setAssigneeFilter,
    dateRange,
    setDateRange,
    resetFilters
  } = useTaskFilters(tasks);

  // Calculate task statistics
  const taskStats = useMemo(() => {
    const total = tasks.length;
    const pending = tasks.filter(task => task.status === 'pending').length;
    const inProgress = tasks.filter(task => task.status === 'in_progress').length;
    const completed = tasks.filter(task => task.status === 'completed').length;
    const needsReview = tasks.filter(task => task.status === 'completed' && !task.reviewedAt).length;
    
    return { total, pending, inProgress, completed, needsReview };
  }, [tasks]);

  const handleCreateTask = async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      console.log('Creating task:', taskData); // Debug log
      await createTask(taskData);
      setIsCreateModalOpen(false);
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const handleCompleteTask = async (taskId: string, imageProof?: string) => {
    try {
      await completeTask(taskId, imageProof);
    } catch (error) {
      console.error('Failed to complete task:', error);
    }
  };

  const handleReviewTask = async (taskId: string, approved: boolean, reason?: string) => {
    try {
      await reviewTask(taskId, approved, reason);
      setIsReviewModalOpen(false);
      setSelectedTask(null);
    } catch (error) {
      console.error('Failed to review task:', error);
    }
  };

  const openReviewModal = (task: Task) => {
    setSelectedTask(task);
    setIsReviewModalOpen(true);
  };

  // Determine which tabs to show based on user role
  const canViewAll = user.permissions.includes('task:view_all');
  const canReview = user.permissions.includes('task:review');
  const canCreate = user.permissions.includes('task:create');

  // Role based visibility: BOH visible only to kitchen staff (chef/kitchen), FOH visible only to non-kitchen staff
  const isKitchenRole = ['chef', 'kitchen'].includes(user.role);

  const canUserSeeTask = (task: Task) => {
    if (canViewAll) return true; // admins/managers can see everything
    if (!task.category) return true;
    if (task.category === 'BOH') {
      return isKitchenRole;
    }
    if (task.category === 'FOH') {
      return !isKitchenRole;
    }
    return true;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Task Management</h1>
          <p className="text-gray-600 mt-1">Manage daily operations and priority tasks</p>
        </div>
        {canCreate && (
          <Button onClick={() => {
            console.log('Create Task button clicked'); // Debug log
            setIsCreateModalOpen(true);
          }} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            Create Task
          </Button>
        )}
      </div>

      {/* Task Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">Total Tasks</p>
                <p className="text-2xl font-bold text-gray-900">{taskStats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{taskStats.pending}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">In Progress</p>
                <p className="text-2xl font-bold text-orange-600">{taskStats.inProgress}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-green-600">{taskStats.completed}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {canReview && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-5 w-5 text-purple-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Needs Review</p>
                  <p className="text-2xl font-bold text-purple-600">{taskStats.needsReview}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          {canViewAll && <TabsTrigger value="all-tasks">All Tasks</TabsTrigger>}
          <TabsTrigger value="my-tasks">My Tasks</TabsTrigger>
          {canReview && <TabsTrigger value="review">Review</TabsTrigger>}
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Tasks */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Tasks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {tasks.slice(0, 5).filter(canUserSeeTask).map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      stations={stations}
                      users={users}
                      currentUser={user}
                      onComplete={handleCompleteTask}
                      onReview={openReviewModal}
                      onEdit={(task) => {/* Handle edit */}}
                      onDelete={deleteTask}
                      compact
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {canCreate && (
                  <Button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="w-full justify-start"
                    variant="outline"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create New Task
                  </Button>
                )}
                <Button 
                  onClick={() => setActiveTab('my-tasks')}
                  className="w-full justify-start"
                  variant="outline"
                >
                  <Users className="h-4 w-4 mr-2" />
                  View My Tasks
                </Button>
                {canReview && (
                  <Button 
                    onClick={() => setActiveTab('review')}
                    className="w-full justify-start"
                    variant="outline"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Review Completed Tasks
                    {taskStats.needsReview > 0 && (
                      <Badge className="ml-2" variant="destructive">
                        {taskStats.needsReview}
                      </Badge>
                    )}
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {canViewAll && (
          <TabsContent value="all-tasks" className="space-y-6">
            <TaskFilters
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              stationFilter={stationFilter}
              onStationFilterChange={setStationFilter}
              assigneeFilter={assigneeFilter}
              onAssigneeFilterChange={setAssigneeFilter}
              dateRange={dateRange}
              onDateRangeChange={setDateRange}
              stations={stations}
              users={users}
              onReset={resetFilters}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTasks.filter(canUserSeeTask).map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  stations={stations}
                  users={users}
                  currentUser={user}
                  onComplete={handleCompleteTask}
                  onReview={openReviewModal}
                  onEdit={(task) => {/* Handle edit */}}
                  onDelete={deleteTask}
                />
              ))}
            </div>
          </TabsContent>
        )}

        <TabsContent value="my-tasks" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tasks
              .filter(task => task.assignedTo && task.assignedTo.includes(user.id))
              .filter(canUserSeeTask)
              .map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  stations={stations}
                  users={users}
                  currentUser={user}
                  onComplete={handleCompleteTask}
                  onReview={openReviewModal}
                  onEdit={(task) => {/* Handle edit */}}
                  onDelete={deleteTask}
                />
              ))}
          </div>
        </TabsContent>

        {canReview && (
          <TabsContent value="review" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tasks
                .filter(task => task.status === 'completed' && !task.reviewedAt)
                .filter(canUserSeeTask)
                .map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    stations={stations}
                    users={users}
                    currentUser={user}
                    onComplete={handleCompleteTask}
                    onReview={openReviewModal}
                    onEdit={(task) => {/* Handle edit */}}
                    onDelete={deleteTask}
                    showReviewButton
                  />
                ))}
            </div>
          </TabsContent>
        )}
      </Tabs>

      {/* Modals */}
      {isCreateModalOpen && (
        <TaskForm
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={handleCreateTask}
          stations={stations}
          users={users}
          currentUser={user}
        />
      )}

      {isReviewModalOpen && selectedTask && (
        <ReviewModal
          isOpen={isReviewModalOpen}
          onClose={() => {
            setIsReviewModalOpen(false);
            setSelectedTask(null);
          }}
          task={selectedTask}
          stations={stations}
          users={users}
          onReview={handleReviewTask}
        />
      )}
    </div>
  );
};

export default TaskModuleMain;
