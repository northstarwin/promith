import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  User, 
  MapPin, 
  Calendar,
  Image as ImageIcon
} from 'lucide-react';
import { Task, Station, User as UserType } from '@/data/types';
import { format } from 'date-fns';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: Task;
  stations: Station[];
  users: UserType[];
  onReview: (taskId: string, approved: boolean, reason?: string) => void;
}

const ReviewModal: React.FC<ReviewModalProps> = ({
  isOpen,
  onClose,
  task,
  stations,
  users,
  onReview
}) => {
  const [reviewNotes, setReviewNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const station = stations.find(s => s.id === task.stationId);
  const assignedUser = users.find(u => task.assignedTo && task.assignedTo.includes(u.id));
  const createdByUser = users.find(u => u.id === task.assignedBy);

  const handleApprove = async () => {
    setIsSubmitting(true);
    try {
      await onReview(task.id, true, reviewNotes || undefined);
      handleClose();
    } catch (error) {
      console.error('Failed to approve task:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!reviewNotes.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }
    
    setIsSubmitting(true);
    try {
      await onReview(task.id, false, reviewNotes);
      handleClose();
    } catch (error) {
      console.error('Failed to reject task:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setReviewNotes('');
    setIsSubmitting(false);
    onClose();
  };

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

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Review Task</span>
            <Badge className={`text-xs ${getStatusColor(task.status)}`}>
              {task.status.replace('_', ' ').toUpperCase()}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Task Information */}
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {task.title}
              </h3>
              <p className="text-gray-600 text-sm">
                {task.description}
              </p>
            </div>

            {task.instructions && (
              <div>
                <Label className="text-sm font-medium text-gray-700">
                  Instructions
                </Label>
                <p className="text-sm text-gray-600 mt-1 p-3 bg-gray-50 rounded-lg">
                  {task.instructions}
                </p>
              </div>
            )}

            {/* Task Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center text-sm text-gray-600">
                  <MapPin className="h-4 w-4 mr-2" />
                  <div 
                    className="w-3 h-3 rounded-full mr-2"
                    style={{ backgroundColor: station?.color || '#6B7280' }}
                  />
                  <span>{station?.name || 'Unknown Station'}</span>
                </div>
                
                <div className="flex items-center text-sm text-gray-600">
                  <User className="h-4 w-4 mr-2" />
                  <Avatar className="h-5 w-5 mr-2">
                    <AvatarFallback className="text-xs">
                      {assignedUser?.name.split(' ').map(n => n[0]).join('') || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <span>{assignedUser?.name || 'Unassigned'}</span>
                </div>

                <div className="flex items-center text-sm text-gray-600">
                  <Calendar className="h-4 w-4 mr-2" />
                  <span>Created: {format(new Date(task.createdAt), 'MMM d, yyyy')}</span>
                </div>

                {task.completedAt && (
                  <div className="flex items-center text-sm text-gray-600">
                    <Clock className="h-4 w-4 mr-2" />
                    <span>Completed: {format(new Date(task.completedAt), 'MMM d, yyyy HH:mm')}</span>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex items-center text-sm text-gray-600">
                  <Badge 
                    variant="secondary" 
                    className="text-xs bg-gray-100 text-gray-700"
                  >
                    {task.type === 'daily' ? 'Daily Task' : 'Priority Task'}
                  </Badge>
                </div>

                {task.days && task.days.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">Scheduled Days:</p>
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
                  </div>
                )}

                {task.estimatedMinutes && (
                  <div className="flex items-center text-sm text-gray-600">
                    <Clock className="h-4 w-4 mr-2" />
                    <span>Estimated: {task.estimatedMinutes} minutes</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Completion Proof */}
          {task.imageProof && (
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-2 block">
                Completion Proof
              </Label>
              <div className="border rounded-lg p-4 bg-gray-50">
                <div className="flex items-center justify-center">
                  <img 
                    src={task.imageProof} 
                    alt="Task completion proof" 
                    className="max-w-full max-h-64 object-contain rounded-lg"
                  />
                </div>
              </div>
            </div>
          )}

          {!task.imageProof && (
            <div className="border rounded-lg p-4 bg-gray-50 text-center">
              <ImageIcon className="h-8 w-8 mx-auto text-gray-400 mb-2" />
              <p className="text-sm text-gray-500">No completion proof provided</p>
            </div>
          )}

          {/* Review Notes */}
          <div>
            <Label htmlFor="reviewNotes" className="text-sm font-medium text-gray-700">
              Review Notes
              <span className="text-red-500 ml-1">* (Required for rejection)</span>
            </Label>
            <Textarea
              id="reviewNotes"
              value={reviewNotes}
              onChange={(e) => setReviewNotes(e.target.value)}
              placeholder="Add your review comments, feedback, or reason for rejection..."
              rows={4}
              className="mt-1"
            />
            <p className="text-xs text-gray-500 mt-1">
              These notes will be visible to the task assignee
            </p>
          </div>

          {/* Previous Review (if any) */}
          {task.rejectionReason && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <Label className="text-sm font-medium text-red-800 mb-2 block">
                Previous Rejection Reason:
              </Label>
              <p className="text-sm text-red-700">{task.rejectionReason}</p>
              {task.reviewedAt && task.reviewedBy && (
                <p className="text-xs text-red-600 mt-2">
                  Reviewed by {users.find(u => u.id === task.reviewedBy)?.name || 'Unknown'} 
                  on {format(new Date(task.reviewedAt), 'MMM d, yyyy HH:mm')}
                </p>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleReject}
            disabled={isSubmitting}
            className="flex items-center"
          >
            <XCircle className="h-4 w-4 mr-2" />
            {isSubmitting ? 'Rejecting...' : 'Reject'}
          </Button>
          <Button
            onClick={handleApprove}
            disabled={isSubmitting}
            className="flex items-center bg-green-600 hover:bg-green-700"
          >
            <CheckCircle2 className="h-4 w-4 mr-2" />
            {isSubmitting ? 'Approving...' : 'Approve'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ReviewModal;
