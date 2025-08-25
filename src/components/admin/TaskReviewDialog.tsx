import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  CheckCircle,
  XCircle,
  Clock,
  User,
  Calendar,
  FileText,
  Camera,
  Video,
  Star,
  MapPin,
  X,
  MessageSquare,
} from "lucide-react";
import { Task, StaffMember } from "@/data/types";

interface TaskReviewDialogProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onApproveTask: (taskId: string, reviewNotes?: string) => void;
  onRejectTask: (taskId: string, rejectionReason: string) => void;
  getStaffMember: (staffId: string) => StaffMember | undefined;
  getStatusBadge: (status: string) => React.ReactNode;
  getCategoryIcon: (category: string) => React.ReactNode;
}

const TaskReviewDialog: React.FC<TaskReviewDialogProps> = ({
  task,
  isOpen,
  onClose,
  onApproveTask,
  onRejectTask,
  getStaffMember,
  getStatusBadge,
  getCategoryIcon,
}) => {
  const [reviewNotes, setReviewNotes] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectionField, setShowRejectionField] = useState(false);

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (isOpen) {
      setReviewNotes("");
      setRejectionReason("");
      setShowRejectionField(false);
    }
  }, [isOpen]);

  if (!task) return null;

  const submittedBy = task.submittedBy ? getStaffMember(task.submittedBy) : null;
  const assignedMembers = task.assignedTo?.map(id => getStaffMember(id)).filter(Boolean) || [];

  const handleApprove = () => {
    onApproveTask(task.id, reviewNotes.trim() || undefined);
    onClose();
  };

  const handleReject = () => {
    if (!rejectionReason.trim()) {
      return; // Don't proceed if rejection reason is empty
    }
    onRejectTask(task.id, rejectionReason.trim());
    onClose();
  };

  const handleRejectClick = () => {
    setShowRejectionField(true);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center gap-2 text-xl">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FileText className="h-5 w-5 text-blue-600" />
            </div>
            Review Task Submission
          </DialogTitle>
        </DialogHeader>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto py-4 space-y-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          
          {/* Task Information */}
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  {getCategoryIcon(task.category || "FOH")}
                  <h3 className="text-lg font-semibold">{task.title}</h3>
                  {task.priority === 'high' && (
                    <Badge variant="destructive" className="flex items-center gap-1">
                      <Star className="h-3 w-3" />
                      Priority
                    </Badge>
                  )}
                </div>
                {task.description && (
                  <p className="text-sm text-muted-foreground">{task.description}</p>
                )}
              </div>
              {getStatusBadge(task.status)}
            </div>

            {/* Task Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-gray-500" />
                  <span className="font-medium">Category:</span>
                  <Badge variant="outline">
                    {task.category} {task.subCategory && `• ${task.subCategory}`}
                  </Badge>
                </div>
                
                {task.assignedTo && task.assignedTo.length > 0 && (
                  <div className="flex items-center gap-2 text-sm">
                    <User className="h-4 w-4 text-gray-500" />
                    <span className="font-medium">Assigned to:</span>
                    <div className="flex gap-1">
                      {assignedMembers.map((member) => (
                        <Badge key={member?.id} variant="secondary" className="text-xs">
                          {member?.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {task.estimatedDuration && (
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-gray-500" />
                    <span className="font-medium">Duration:</span>
                    <span>{task.estimatedDuration} minutes</span>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <span className="font-medium">Created:</span>
                  <span>{new Date(task.createdAt).toLocaleDateString()}</span>
                </div>

                {task.submittedAt && (
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span className="font-medium">Submitted:</span>
                    <span>{new Date(task.submittedAt).toLocaleString()}</span>
                  </div>
                )}

                {task.stationId && (
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-gray-500" />
                    <span className="font-medium">Station:</span>
                    <span>{task.stationId}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Submitted By */}
          {submittedBy && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Submitted By</Label>
              <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-blue-200 text-blue-700">
                    {submittedBy.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-sm">{submittedBy.name}</p>
                  <p className="text-xs text-muted-foreground">{submittedBy.role}</p>
                </div>
              </div>
            </div>
          )}

          {/* Submission Notes */}
          {task.submissionNotes && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Submission Notes</Label>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm">{task.submissionNotes}</p>
              </div>
            </div>
          )}

          {/* Media Attachments */}
          {((task.submissionImages && task.submissionImages.length > 0) || 
            (task.submissionVideos && task.submissionVideos.length > 0)) && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Attachments</Label>
              <div className="grid grid-cols-2 gap-4">
                {task.submissionImages?.map((image, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Camera className="h-4 w-4" />
                      Image {index + 1}
                    </div>
                    <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center">
                      <img 
                        src={image} 
                        alt={`Submission ${index + 1}`}
                        className="max-w-full max-h-full object-contain rounded-lg"
                      />
                    </div>
                  </div>
                ))}
                
                {task.submissionVideos?.map((video, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Video className="h-4 w-4" />
                      Video {index + 1}
                    </div>
                    <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center">
                      <video 
                        src={video}
                        controls
                        className="max-w-full max-h-full rounded-lg"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Admin Review Notes */}
          <div className="space-y-2">
            <Label htmlFor="reviewNotes" className="text-sm font-medium">
              Admin Review Notes (Optional)
            </Label>
            <Textarea
              id="reviewNotes"
              placeholder="Add any notes about the task review..."
              value={reviewNotes}
              onChange={(e) => setReviewNotes(e.target.value)}
              className="min-h-[80px] resize-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Rejection Reason Field - Only shown when reject is clicked */}
          {showRejectionField && (
            <div className="space-y-2 p-4 bg-red-50 border border-red-200 rounded-lg">
              <Label htmlFor="rejectionReason" className="text-sm font-medium text-red-700 flex items-center gap-1">
                <MessageSquare className="h-4 w-4" />
                Rejection Reason
                <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="rejectionReason"
                placeholder="Please explain why this task is being rejected..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="min-h-[80px] resize-none focus:ring-2 focus:ring-red-500 border-red-300"
                required
              />
              <p className="text-xs text-red-600">
                This reason will be shown to the staff member who submitted the task.
              </p>
            </div>
          )}
        </div>

        {/* Fixed Footer */}
        <DialogFooter className="flex-shrink-0 pt-6 border-t bg-gray-50 -mx-6 -mb-6 px-6 pb-6 rounded-b-lg">
          <div className="flex gap-3 w-full">
            <Button 
              variant="outline" 
              onClick={onClose}
              className="flex-1 sm:flex-none"
            >
              <X className="h-4 w-4 mr-2" />
              Close
            </Button>
            
            {!showRejectionField ? (
              <Button 
                variant="destructive"
                onClick={handleRejectClick}
                className="flex-1 sm:flex-none"
              >
                <XCircle className="h-4 w-4 mr-2" />
                Reject Task
              </Button>
            ) : (
              <Button 
                variant="destructive"
                onClick={handleReject}
                disabled={!rejectionReason.trim()}
                className="flex-1 sm:flex-none"
              >
                <XCircle className="h-4 w-4 mr-2" />
                Confirm Rejection
              </Button>
            )}
            
            <Button 
              onClick={handleApprove}
              className="flex-1 sm:flex-none bg-green-600 hover:bg-green-700"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Approve & Complete
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default TaskReviewDialog;
