import React, { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { 
  Clock, 
  User, 
  MapPin, 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  Camera,
  AlertCircle,
  Play,
  Pause
} from 'lucide-react';
import { Task, Station, User as UserType } from '@/data/types';
import { format } from 'date-fns';

interface TaskCardProps {
  task: Task;
  stations: Station[];
  users: UserType[];
  currentUser: UserType;
  onComplete: (taskId: string, imageProof?: string) => void;
  onReview: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  compact?: boolean;
  showReviewButton?: boolean;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  stations,
  users,
  currentUser,
  onComplete,
  onReview,
  onEdit,
  onDelete,
  compact = false,
  showReviewButton = false
}) => {
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
  const [isCompleteDialogOpen, setIsCompleteDialogOpen] = useState(false);
  const [completionNotes, setCompletionNotes] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);

  const station = stations.find(s => s.id === task.stationId);
  const assignedUser = users.find(u => task.assignedTo && task.assignedTo.includes(u.id));
  const createdByUser = users.find(u => u.id === task.assignedBy);

  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'approved': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'pending': return <Clock className="h-3 w-3" />;
      case 'in_progress': return <Play className="h-3 w-3" />;
      case 'completed': return <CheckCircle2 className="h-3 w-3" />;
      case 'approved': return <CheckCircle2 className="h-3 w-3" />;
      case 'rejected': return <XCircle className="h-3 w-3" />;
      default: return <AlertCircle className="h-3 w-3" />;
    }
  };

  const handleStartTask = () => {
    // Logic to start task (update status to in_progress)
  };

  const handleCompleteTask = () => {
    setIsCompleteDialogOpen(true);
  };

  const handleConfirmComplete = () => {
    const imageUrl = selectedImage ? URL.createObjectURL(selectedImage) : undefined;
    onComplete(task.id, imageUrl);
    setIsCompleteDialogOpen(false);
    setSelectedImage(null);
    setCompletionNotes('');
  };

  const canComplete = task.assignedTo && task.assignedTo.includes(currentUser.id) && task.status === 'in_progress';
  const canStart = task.assignedTo && task.assignedTo.includes(currentUser.id) && task.status === 'pending';
  const canReview = currentUser.permissions.includes('task:review') && task.status === 'completed';

  if (compact) {
    return (
      <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
        <div className="flex items-center space-x-3">
          <div 
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: station?.color || '#gray' }}
          />
          <div>
            <p className="font-medium text-sm">{task.title}</p>
            <p className="text-xs text-gray-500">{station?.name}</p>
          </div>
        </div>
        <Badge className={`text-xs ${getStatusColor(task.status)}`}>
          {getStatusIcon(task.status)}
          <span className="ml-1 capitalize">{task.status.replace('_', ' ')}</span>
        </Badge>
      </div>
    );
  }

  return (
    <>
      <Card className="h-full hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-2">
              <div 
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: station?.color || '#6B7280' }}
              />
              <Badge 
                variant="secondary" 
                className="text-xs bg-gray-100 text-gray-700"
              >
                {task.type === 'daily' ? 'Daily Task' : 'Priority Task'}
              </Badge>
            </div>
            <Badge className={`text-xs ${getStatusColor(task.status)}`}>
              {getStatusIcon(task.status)}
              <span className="ml-1 capitalize">{task.status.replace('_', ' ')}</span>
            </Badge>
          </div>
          <h3 className="font-semibold text-lg text-gray-900 leading-tight">
            {task.title}
          </h3>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-gray-600 text-sm line-clamp-2">
            {task.description}
          </p>

          <div className="space-y-2">
            <div className="flex items-center text-sm text-gray-500">
              <MapPin className="h-4 w-4 mr-2" />
              <span>{station?.name || 'Unknown Station'}</span>
            </div>
            
            <div className="flex items-center text-sm text-gray-500">
              <User className="h-4 w-4 mr-2" />
              <Avatar className="h-5 w-5 mr-2">
                <AvatarFallback className="text-xs">
                  {assignedUser?.name.split(' ').map(n => n[0]).join('') || 'U'}
                </AvatarFallback>
              </Avatar>
              <span>{assignedUser?.name || 'Unassigned'}</span>
            </div>

            <div className="flex items-center text-sm text-gray-500">
              <Calendar className="h-4 w-4 mr-2" />
              <span>{format(new Date(task.createdAt), 'MMM d, yyyy')}</span>
              {task.estimatedMinutes && (
                <>
                  <Clock className="h-4 w-4 ml-4 mr-1" />
                  <span>{task.estimatedMinutes} min</span>
                </>
              )}
            </div>
          </div>

          {task.days && task.days.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {task.days.map(day => (
                <Badge 
                  key={day} 
                  variant="outline" 
                  className="text-xs capitalize"
                >
                  {day.slice(0, 3)}
                </Badge>
              ))}
            </div>
          )}

          {task.imageProof && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700">Completion Proof:</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsImageDialogOpen(true)}
                className="w-full"
              >
                <Eye className="h-4 w-4 mr-2" />
                View Image
              </Button>
            </div>
          )}

          {task.rejectionReason && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm font-medium text-red-800 mb-1">Rejection Reason:</p>
              <p className="text-sm text-red-700">{task.rejectionReason}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            {canStart && (
              <Button 
                onClick={handleStartTask}
                className="flex-1"
                size="sm"
              >
                <Play className="h-4 w-4 mr-2" />
                Start
              </Button>
            )}
            
            {canComplete && (
              <Button 
                onClick={handleCompleteTask}
                className="flex-1"
                size="sm"
              >
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Complete
              </Button>
            )}

            {(canReview || showReviewButton) && task.status === 'completed' && (
              <Button 
                onClick={() => onReview(task)}
                className="flex-1"
                size="sm"
                variant="outline"
              >
                <Eye className="h-4 w-4 mr-2" />
                Review
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Image Preview Dialog */}
      {isImageDialogOpen && task.imageProof && (
        <Dialog open={isImageDialogOpen} onOpenChange={setIsImageDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Task Completion Proof</DialogTitle>
            </DialogHeader>
            <div className="flex justify-center">
              <img 
                src={task.imageProof} 
                alt="Task completion proof" 
                className="max-w-full max-h-96 object-contain rounded-lg"
              />
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Complete Task Dialog */}
      {isCompleteDialogOpen && (
        <Dialog open={isCompleteDialogOpen} onOpenChange={setIsCompleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Complete Task</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Capture Proof Image (Optional)
                </label>
                <Button
                  variant="outline"
                  onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*';
                    input.setAttribute('capture', 'environment');
                    if (navigator.userAgent.match(/iPhone|iPad|iPod|Android/)) {
                      input.setAttribute('capture', 'camera');
                    }
                    input.onchange = (e) => {
                      const file = (e.target as HTMLInputElement).files?.[0];
                      if (file) {
                        setSelectedImage(file);
                      }
                    };
                    input.click();
                  }}
                  className="w-full"
                >
                  <Camera className="h-4 w-4 mr-2" />
                  Take Photo with Camera
                </Button>
                {selectedImage && (
                  <p className="text-sm text-green-600 mt-2">
                    Photo captured: {selectedImage.name}
                  </p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">
                  Completion Notes (Optional)
                </label>
                <Textarea
                  placeholder="Add any notes about the task completion..."
                  value={completionNotes}
                  onChange={(e) => setCompletionNotes(e.target.value)}
                />
              </div>
              
              <div className="flex gap-2">
                <Button 
                  onClick={() => setIsCompleteDialogOpen(false)}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleConfirmComplete}
                  className="flex-1"
                >
                  Complete Task
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};

export default TaskCard;
