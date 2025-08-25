import React, { useState, useRef, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Camera,
  Video,
  CheckCircle,
  Clock,
  AlertCircle,
  FileImage,
  FileVideo,
  X,
  User,
  Calendar,
  Timer,
  Info,
  CameraIcon,
  VideoIcon,
  Download,
  Eye,
} from "lucide-react";
import { Task } from "@/data/types";

interface TaskDetailDialogProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmitTask: (taskId: string, submission: TaskSubmission) => void;
  onMarkInProgress: (taskId: string) => void;
  getStaffMember: (id: string) => any;
  getStatusBadge: (status: string) => JSX.Element;
  getCategoryIcon: (category: string) => JSX.Element;
  currentStaffMember: { id: string; name: string; role: string; position: string };
}

export interface TaskSubmission {
  notes?: string;
  images: File[];
  videos: File[];
}

const TaskDetailDialog: React.FC<TaskDetailDialogProps> = ({
  task,
  isOpen,
  onClose,
  onSubmitTask,
  onMarkInProgress,
  getStaffMember,
  getStatusBadge,
  getCategoryIcon,
  currentStaffMember,
}) => {
  // Early return before any hooks to avoid hook count issues
  if (!task) return null;

  console.log("=== TASK DETAIL DIALOG PROPS ===");
  console.log("Received currentStaffMember:", currentStaffMember);
  console.log("currentStaffMember.id:", currentStaffMember?.id);
  console.log("currentStaffMember.name:", currentStaffMember?.name);
  console.log("====================================");

  const [submissionNotes, setSubmissionNotes] = useState("");
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [selectedVideos, setSelectedVideos] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isCameraLoading, setIsCameraLoading] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [captureMode, setCaptureMode] = useState<'photo' | 'video'>('photo');
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [previewModal, setPreviewModal] = useState<{
    isOpen: boolean;
    type: 'image' | 'video' | null;
    file: File | null;
  }>({
    isOpen: false,
    type: null,
    file: null,
  });
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Task status computations - moved here to be available for useEffect
  const isTaskCompleted = task.status === "done" || task.status === "completed";
  const isTaskSubmitted = task.status === "submitted";
  const isTaskDeclined = task.status === "declined";

  // UseEffect to handle stream assignment
  useEffect(() => {
    if (cameraStream && videoRef.current && isCameraOpen) {
      console.log('UseEffect: Assigning stream to video');
      const video = videoRef.current;
      
      // Immediate assignment without complex async handling
      video.srcObject = cameraStream;
      
      // Simple event handler for when video starts playing
      const handleCanPlay = () => {
        console.log('Video can play - turning off loading');
        setIsCameraLoading(false);
        video.removeEventListener('canplay', handleCanPlay);
      };
      
      video.addEventListener('canplay', handleCanPlay);
      
      // Start playing
      video.play().catch(error => {
        console.error('Error playing video:', error);
        setIsCameraLoading(false);
      });
      
      // Quick fallback timeout
      const timeout = setTimeout(() => {
        setIsCameraLoading(false);
      }, 1000); // Reduced from 3000ms to 1000ms
      
      return () => {
        video.removeEventListener('canplay', handleCanPlay);
        clearTimeout(timeout);
      };
    }
  }, [cameraStream, isCameraOpen]);

  // Clear previous evidence when task is declined to force fresh resubmission
  useEffect(() => {
    if (isTaskDeclined) {
      setSelectedImages([]);
      setSelectedVideos([]);
      setSubmissionNotes("");
    }
  }, [task.id, isTaskDeclined]);

  // Debug function to check camera status (for development only)
  const debugCamera = () => {
    console.log('=== Camera Debug Info ===');
    console.log('isCameraOpen:', isCameraOpen);
    console.log('isCameraLoading:', isCameraLoading);
    console.log('cameraStream:', cameraStream);
    console.log('videoRef.current:', videoRef.current);
    
    if (videoRef.current) {
      console.log('Video srcObject:', videoRef.current.srcObject);
      console.log('Video readyState:', videoRef.current.readyState);
      console.log('Video videoWidth:', videoRef.current.videoWidth);
      console.log('Video videoHeight:', videoRef.current.videoHeight);
      console.log('Video paused:', videoRef.current.paused);
      console.log('Video muted:', videoRef.current.muted);
    }
    
    if (cameraStream) {
      console.log('Stream active:', cameraStream.active);
      console.log('Video tracks:', cameraStream.getVideoTracks());
      cameraStream.getVideoTracks().forEach((track, index) => {
        console.log(`Track ${index}:`, track.label, track.readyState, track.enabled);
      });
    }
    console.log('=== End Debug Info ===');
  };

  // Camera functionality
  const startCamera = async (mode: 'photo' | 'video') => {
    setIsCameraLoading(true);
    setIsCameraOpen(true); // Open dialog immediately
    setCaptureMode(mode);
    
    // Simplified constraints for faster startup
    const constraints = [
      // Basic constraints first for speed
      {
        video: { 
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        }, 
        audio: mode === 'video'
      },
      // Even simpler fallback
      {
        video: true,
        audio: mode === 'video'
      }
    ];
    
    for (let i = 0; i < constraints.length; i++) {
      try {
        console.log(`Trying camera constraints ${i + 1}:`, constraints[i]);
        
        const stream = await navigator.mediaDevices.getUserMedia(constraints[i]);
        
        console.log('Camera stream obtained:', stream);
        
        // Set the stream immediately
        setCameraStream(stream);
        setIsCameraLoading(false); // Turn off loading immediately
        
        return; // Success, exit the loop
        
      } catch (error) {
        console.error(`Camera attempt ${i + 1} failed:`, error);
        
        if (i === constraints.length - 1) {
          // Last attempt failed
          setIsCameraLoading(false);
          setIsCameraOpen(false);
          
          // More specific error messages
          if (error.name === 'NotAllowedError') {
            alert('Camera access denied. Please allow camera permissions and try again.');
          } else if (error.name === 'NotFoundError') {
            alert('No camera found. Please check your camera connection.');
          } else if (error.name === 'NotReadableError') {
            alert('Camera is being used by another application. Please close other apps and try again.');
          } else {
            alert('Unable to access camera. Please check permissions and ensure you are using HTTPS.');
          }
        }
        // Continue to next constraint if not the last attempt
      }
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsCameraOpen(false);
    setIsCameraLoading(false);
    setIsRecording(false);
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }
  };

  const capturePhoto = () => {
    console.log('Capture photo clicked');
    
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      
      console.log('Video ready state:', video.readyState);
      console.log('Video dimensions:', video.videoWidth, 'x', video.videoHeight);
      
      // Give video a moment to stabilize if needed
      const tryCapture = () => {
        // Use fallback dimensions if video dimensions aren't available yet
        const width = video.videoWidth || 640;
        const height = video.videoHeight || 480;
        
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        if (ctx) {
          try {
            ctx.drawImage(video, 0, 0, width, height);
            console.log('Image drawn to canvas');
            
            canvas.toBlob((blob) => {
              if (blob) {
                const file = new File([blob], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' });
                console.log('Photo captured successfully:', file.name, 'Size:', file.size);
                setSelectedImages([file]); // Replace with single image
                stopCamera();
              } else {
                console.log('Failed to create blob');
                alert('Failed to capture photo. Please try again.');
              }
            }, 'image/jpeg', 0.8);
          } catch (error) {
            console.error('Error drawing to canvas:', error);
            alert('Failed to capture photo. Please try again.');
          }
        }
      };
      
      // Try immediate capture, with fallback after short delay
      if (video.readyState >= 2) { // HAVE_CURRENT_DATA or better
        tryCapture();
      } else {
        setTimeout(tryCapture, 200);
      }
      
    } else {
      console.log('Video ref or canvas ref not available');
      alert('Camera is not available. Please try reopening the camera.');
    }
  };

  const startRecording = () => {
    if (cameraStream) {
      const recorder = new MediaRecorder(cameraStream);
      const chunks: Blob[] = [];
      
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };
      
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const file = new File([blob], `video-${Date.now()}.webm`, { type: 'video/webm' });
        setSelectedVideos([file]); // Replace with single video
      };
      
      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      setIsRecording(false);
      stopCamera();
    }
  };

  const handleClose = () => {
    setSubmissionNotes("");
    setSelectedImages([]);
    setSelectedVideos([]);
    setIsSubmitting(false);
    stopCamera();
    onClose();
  };

  const handleStartTask = () => {
    onMarkInProgress(task.id);
  };

  const openPreviewModal = (type: 'image' | 'video', file: File) => {
    setPreviewModal({
      isOpen: true,
      type,
      file,
    });
  };

  const closePreviewModal = () => {
    setPreviewModal({
      isOpen: false,
      type: null,
      file: null,
    });
  };

  const handleSubmitTask = async () => {
    setIsSubmitting(true);
    
    const submission: TaskSubmission = {
      notes: submissionNotes,
      images: selectedImages,
      videos: selectedVideos,
    };

    try {
      await onSubmitTask(task.id, submission);
      handleClose();
    } catch (error) {
      console.error("Failed to submit task:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const canSubmit = () => {
    if (task.imageRequired && selectedImages.length === 0) return false;
    if (task.videoRequired && selectedVideos.length === 0) return false;
    return true;
  };

  // Check if task is assigned to current staff member or unassigned
  const isTaskUnassigned = !task.assignedTo || task.assignedTo.length === 0;
  const isAssignedToCurrentStaff = task.assignedTo && task.assignedTo.length > 0 && task.assignedTo.includes(currentStaffMember.id);
  
  // For submission: only allow if unassigned OR assigned to current staff
  const canWorkOnTask = isTaskUnassigned || isAssignedToCurrentStaff;
  
  // For editing/submitting: must be able to work on task AND task must be in correct status
  const canEdit = (task.status === "unknown" || task.status === "declined") && !isTaskCompleted && canWorkOnTask;
  
  // Debug logging
  console.log("=== Task Assignment Debug ===");
  console.log("Task ID:", task.id);
  console.log("Task title:", task.title);
  console.log("Task assigned to:", task.assignedTo);
  console.log("Task assigned to type:", typeof task.assignedTo);
  console.log("Task assigned to array:", Array.isArray(task.assignedTo));
  console.log("Current staff member:", currentStaffMember);
  console.log("Current staff member ID:", currentStaffMember.id);
  console.log("Current staff member ID type:", typeof currentStaffMember.id);
  console.log("Is task unassigned:", isTaskUnassigned);
  console.log("Is assigned to current staff:", isAssignedToCurrentStaff);
  
  // Additional debug - check each assigned ID
  if (task.assignedTo && Array.isArray(task.assignedTo)) {
    task.assignedTo.forEach((assignedId, index) => {
      console.log(`Assigned ID ${index}:`, assignedId, `(type: ${typeof assignedId})`);
      console.log(`Match with current staff (${currentStaffMember.id}):`, assignedId === currentStaffMember.id);
    });
  }
  
  console.log("Can work on task:", canWorkOnTask);
  console.log("Can edit:", canEdit);
  console.log("Task status:", task.status);
  console.log("Is task completed:", isTaskCompleted);
  console.log("==========================");
  const assignedStaff = task.assignedTo?.map(id => getStaffMember(id)).filter(Boolean) || [];

  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle className="flex items-center gap-3 text-xl">
              <div className="bg-primary/10 p-3 rounded-full">
                {getCategoryIcon(task.category)}
              </div>
              <div className="flex-1">
                <div className="font-bold text-lg">{task.title}</div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Info className="h-4 w-4" />
                {task.category?.charAt(0).toUpperCase() + task.category?.slice(1)} Task
                <span>•</span>
                {getStatusBadge(task.status)}
                {isTaskCompleted && (
                  <span className="text-green-600 font-medium">• View Only</span>
                )}
                {isTaskDeclined && (
                  <span className="text-red-600 font-medium">• Needs Resubmission</span>
                )}
                {!isTaskCompleted && !isTaskDeclined && !canWorkOnTask && (
                  <span className="text-orange-600 font-medium">• Assigned to Others</span>
                )}
              </div>
            </div>
          </DialogTitle>
          <DialogDescription>
            View task details and submit completion when finished.
          </DialogDescription>
        </DialogHeader>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto pr-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <div className="space-y-6 py-4">
            {/* Completion Notice for Completed Tasks */}
            {isTaskCompleted && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                <div className="flex items-center gap-2 text-green-800">
                  <CheckCircle className="h-4 w-4" />
                  <span className="text-sm font-medium">Task Completed</span>
                </div>
                <p className="text-xs text-green-700 mt-1">
                  This task has been completed successfully. You can view the details but cannot make any changes.
                </p>
              </div>
            )}

            {/* Declined Task Notice */}
            {isTaskDeclined && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <div className="flex items-center gap-2 text-red-800">
                  <X className="h-4 w-4" />
                  <span className="text-sm font-medium">Task Declined</span>
                </div>
                <p className="text-xs text-red-700 mt-1">
                  This task was declined by the admin. Please review the feedback and resubmit with new evidence.
                </p>
                {task.rejectionReason && (
                  <div className="mt-2 p-2 bg-red-100 border border-red-200 rounded text-xs">
                    <strong>Reason:</strong> {task.rejectionReason}
                  </div>
                )}
              </div>
            )}

            {/* Assignment Restriction Notice */}
            {!isTaskCompleted && !canWorkOnTask && (
              <div className="p-3 bg-orange-50 border border-orange-200 rounded-md">
                <div className="flex items-center gap-2 text-orange-800">
                  <User className="h-4 w-4" />
                  <span className="text-sm font-medium">Task Assigned to Someone Else</span>
                </div>
                <div className="text-xs text-orange-700 mt-1">
                  <p>This task is assigned to: <span className="font-medium">{assignedStaff.map(staff => staff.name).join(", ")}</span></p>
                  <p>You can view the details but only the assigned staff member can work on this task.</p>
                </div>
              </div>
            )}
            
            {/* Task Information Card */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Info className="h-4 w-4" />
                  Task Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Description</Label>
                  <p className="text-sm mt-1 p-3 bg-muted/30 rounded-lg">
                    {task.description || "No description provided"}
                  </p>
                </div>

                {task.instructions && (
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Instructions</Label>
                    <p className="text-sm mt-1 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      {task.instructions}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                      <User className="h-3 w-3" />
                      Assigned To
                    </Label>
                    <div className="flex gap-1 mt-1 flex-wrap">
                      {assignedStaff.map(staff => (
                        <Badge key={staff.id} variant="outline" className="text-xs">
                          {staff.name}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {task.estimatedTime && (
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                        <Timer className="h-3 w-3" />
                        Estimated Time
                      </Label>
                      <p className="text-sm mt-1 font-medium">
                        {task.estimatedTime}
                      </p>
                    </div>
                  )}

                  {(task.type === "prep" || task.taskType === "prep") && (
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Task Type</Label>
                      <div className="mt-1">
                        <Badge variant="secondary" className="text-xs">👨‍🍳 Prep Task</Badge>
                      </div>
                    </div>
                  )}
                </div>

                {task.estimatedDuration && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                        <Timer className="h-3 w-3" />
                        Estimated Duration
                      </Label>
                      <p className="text-sm mt-1 font-medium">
                        {task.estimatedDuration} minutes
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Evidence Preview Card */}
            {(selectedImages.length > 0 || selectedVideos.length > 0) && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Eye className="h-4 w-4" />
                    Evidence Preview
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Evidence Preview - Single Row Layout */}
                  {(selectedImages.length > 0 || selectedVideos.length > 0) && (
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground mb-3 block">
                        Evidence Preview
                      </Label>
                      <div className="flex gap-4 items-start">
                        {/* Image Preview */}
                        {selectedImages.length > 0 && (
                          <div className="flex-1">
                            <div 
                              className="w-32 h-24 bg-muted rounded-lg overflow-hidden border-2 border-border mx-auto cursor-pointer hover:border-primary transition-colors"
                              onClick={() => openPreviewModal('image', selectedImages[0])}
                            >
                              <img
                                src={URL.createObjectURL(selectedImages[0])}
                                alt="Captured photo"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="mt-1 text-center">
                              <div className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
                                Photo • {(selectedImages[0].size / 1024 / 1024).toFixed(1)} MB
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Video Preview */}
                        {selectedVideos.length > 0 && (
                          <div className="flex-1">
                            <div 
                              className="w-32 h-24 bg-muted rounded-lg overflow-hidden border-2 border-border mx-auto cursor-pointer hover:border-primary transition-colors relative"
                              onClick={() => openPreviewModal('video', selectedVideos[0])}
                            >
                              <video
                                src={URL.createObjectURL(selectedVideos[0])}
                                className="w-full h-full object-cover"
                                preload="metadata"
                              />
                              <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20">
                                <VideoIcon className="h-6 w-6 text-white" />
                              </div>
                            </div>
                            <div className="mt-1 text-center">
                              <div className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
                                Video • {(selectedVideos[0].size / 1024 / 1024).toFixed(1)} MB
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Task Actions Card */}
            {canEdit && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <CheckCircle className="h-4 w-4" />
                    {isTaskDeclined ? "Resubmit Task" : "Complete Task"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-6">
                    {/* Notes Section */}
                    <div>
                      <Label className="text-sm font-medium">Add Notes (Optional)</Label>
                      <Textarea
                        value={submissionNotes}
                        onChange={(e) => setSubmissionNotes(e.target.value)}
                        placeholder={isTaskDeclined ? "Add notes about the resubmission..." : "Add any notes about the task completion..."}
                        className="mt-2"
                        rows={3}
                      />
                    </div>

                    {/* Evidence Capture Section */}
                    {(task.imageRequired || task.videoRequired) && (
                      <div className="space-y-4">
                        <Label className="text-base font-medium">
                          {isTaskDeclined ? "Capture New Evidence" : "Capture Evidence"}
                        </Label>
                        {/* Capture Controls */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {task.imageRequired && (
                            <div className="space-y-3">
                              <Label className="text-sm font-medium flex items-center gap-2">
                                <Camera className="h-4 w-4" />
                                Photos {task.imageRequired && <span className="text-red-500">*</span>}
                              </Label>
                              
                              <Button
                                onClick={() => startCamera('photo')}
                                variant="outline"
                                className="w-full"
                                disabled={isCameraLoading}
                              >
                                <CameraIcon className="h-4 w-4 mr-2" />
                                {isCameraLoading ? "Opening..." : "Take Photo"}
                              </Button>
                            </div>
                          )}

                          {task.videoRequired && (
                            <div className="space-y-3">
                              <Label className="text-sm font-medium flex items-center gap-2">
                                <Video className="h-4 w-4" />
                                Videos {task.videoRequired && <span className="text-red-500">*</span>}
                              </Label>
                              
                              <Button
                                onClick={() => startCamera('video')}
                                variant="outline"
                                className="w-full"
                                disabled={isCameraLoading}
                              >
                                <VideoIcon className="h-4 w-4 mr-2" />
                                {isCameraLoading ? "Opening..." : "Record Video"}
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Task Status Information */}
            {isTaskSubmitted && (
              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 text-blue-800">
                    <Clock className="h-5 w-5" />
                    <div>
                      <div className="font-semibold">Task Submitted for Review</div>
                      <p className="text-sm text-blue-700">
                        Your task has been submitted and is waiting for admin review.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {isTaskCompleted && (
              <Card className="border-green-200 bg-green-50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 text-green-800">
                    <CheckCircle className="h-5 w-5" />
                    <div>
                      <div className="font-semibold">Task Completed</div>
                      <p className="text-sm text-green-700">
                        This task has been marked as done by the admin.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {isTaskDeclined && (
              <Card className="border-red-200 bg-red-50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 text-red-800">
                    <X className="h-5 w-5" />
                    <div>
                      <div className="font-semibold">Task Declined</div>
                      <p className="text-sm text-red-700">
                        This task was declined by the admin. Please review the feedback and resubmit with new evidence.
                      </p>
                      {task.rejectionReason && (
                        <div className="mt-2 p-2 bg-red-100 rounded text-sm">
                          <strong>Reason:</strong> {task.rejectionReason}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <DialogFooter className="flex-shrink-0 flex-col sm:flex-row gap-2 pt-4 border-t">
          <div className="flex-1 text-sm text-muted-foreground">
            {canEdit && (task.imageRequired || task.videoRequired) && (
              <div className="flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                <span>
                  Evidence required for completion
                </span>
              </div>
            )}
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleClose}>
              Close
            </Button>
            {canEdit && (
              <Button 
                onClick={handleSubmitTask}
                disabled={!canSubmit() || isSubmitting}
                size="lg"
                className="min-w-[120px]"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    {isTaskDeclined ? "Resubmit Task" : "Submit Task"}
                  </>
                )}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* Camera Overlay Dialog */}
    <Dialog open={isCameraOpen} onOpenChange={(open) => !open && stopCamera()}>
      <DialogContent className="max-w-2xl w-[600px] h-[500px] p-0 gap-0">
        <DialogHeader className="px-4 py-3 border-b bg-white">
          <DialogTitle className="flex items-center gap-2 text-lg">
            {captureMode === 'photo' ? (
              <>
                <Camera className="h-5 w-5" />
                Take Photo
              </>
            ) : (
              <>
                <Video className="h-5 w-5" />
                Record Video
              </>
            )}
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 bg-black relative overflow-hidden">
          <video
            ref={videoRef}
            autoPlay
            muted={true}
            playsInline
            controls={false}
            className="w-full h-full object-cover"
            style={{ transform: 'scaleX(-1)' }}
            onLoadedData={() => {
              console.log('Video data loaded - should be visible now');
              setIsCameraLoading(false);
            }}
            onPlaying={() => {
              console.log('Video is now playing');
              setIsCameraLoading(false);
            }}
          />
          <canvas ref={canvasRef} className="hidden" />
          
          {/* Loading overlay */}
          {isCameraLoading && (
            <div className="absolute inset-0 bg-black bg-opacity-80 flex items-center justify-center">
              <div className="text-white text-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mx-auto mb-2"></div>
                <p className="text-sm">Connecting...</p>
              </div>
            </div>
          )}
        </div>
        
        <div className="px-4 py-3 bg-white border-t flex justify-center gap-3">
          {captureMode === 'photo' && (
            <Button 
              onClick={capturePhoto} 
              size="default"
              disabled={isCameraLoading}
            >
              <Camera className="h-4 w-4 mr-2" />
              {isCameraLoading ? "Loading..." : "Capture Photo"}
            </Button>
          )}
          
          {captureMode === 'video' && (
            <>
              {!isRecording ? (
                <Button 
                  onClick={startRecording} 
                  size="default"
                  disabled={isCameraLoading}
                >
                  <Video className="h-4 w-4 mr-2" />
                  {isCameraLoading ? "Loading..." : "Start Recording"}
                </Button>
              ) : (
                <Button onClick={stopRecording} variant="destructive" size="default">
                  <div className="w-4 h-4 bg-white rounded-sm mr-2" />
                  Stop Recording
                </Button>
              )}
            </>
          )}
          
          <Button onClick={stopCamera} variant="outline" size="default">
            <X className="h-4 w-4 mr-2" />
            Close Camera
          </Button>
        </div>
      </DialogContent>
    </Dialog>

    {/* Preview Modal */}
    <Dialog open={previewModal.isOpen} onOpenChange={closePreviewModal}>
      <DialogContent className="p-0 border-0 bg-transparent shadow-none max-w-none w-auto h-auto">
        <div className="bg-white rounded-lg shadow-xl max-w-[90vw] max-h-[90vh] flex flex-col">
          <DialogHeader className="p-4 pb-2 flex-shrink-0 border-b">
            <DialogTitle className="flex items-center gap-2">
              {previewModal.type === 'image' ? (
                <FileImage className="h-5 w-5" />
              ) : (
                <FileVideo className="h-5 w-5" />
              )}
              {previewModal.type === 'image' ? 'Photo Preview' : 'Video Preview'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 flex items-center justify-center p-4 min-h-0">
            {previewModal.file && (
              <>
                {previewModal.type === 'image' ? (
                  <img
                    src={URL.createObjectURL(previewModal.file)}
                    alt="Full size preview"
                    className="max-w-full max-h-[75vh] object-contain rounded-lg"
                  />
                ) : (
                  <video
                    src={URL.createObjectURL(previewModal.file)}
                    className="max-w-full max-h-[75vh] object-contain rounded-lg"
                    controls
                    autoPlay={false}
                  />
                )}
              </>
            )}
          </div>
          
          {previewModal.file && (
            <div className="p-4 text-center flex-shrink-0 border-t bg-gray-50 rounded-b-lg">
              <div className="bg-white text-gray-700 text-sm px-3 py-2 rounded-lg inline-block shadow-sm">
                {previewModal.file.name} • {(previewModal.file.size / 1024 / 1024).toFixed(2)} MB
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
};

export default TaskDetailDialog;
