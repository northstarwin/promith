import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowLeft, Calendar, Clock, Send, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import logger from "@/components/utils/logger";
import { useErrorHandler } from "@/components/hooks/useErrorHandler";

interface LeaveRequest {
  id: number;
  staff_id: number;
  start_date: string;
  end_date: string;
  unavailability_type: string;
  reason: string;
  is_approved: boolean | null;
  approved_by: number | null;
  staff_name: string;
  approver_name: string | null;
  created_at: string;
  updated_at: string;
}

interface LeaveRequestForm {
  start_date: string;
  end_date: string;
  unavailability_type: string;
  reason: string;
}

const StaffLeaveRequest = () => {
  const navigate = useNavigate();
  const { handleError, handleSuccess } = useErrorHandler();
  
  // Mock user data for direct access mode
  const user = {
    id: '1',
    name: 'Staff User',
    role: 'staff'
  };
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [formData, setFormData] = useState<LeaveRequestForm>({
    start_date: "",
    end_date: "",
    unavailability_type: "",
    reason: ""
  });

  const leaveTypes = [
    { value: "holiday", label: "Holiday" },
    { value: "sick", label: "Sick Leave" },
    { value: "personal", label: "Personal Leave" },
    { value: "vacation", label: "Vacation" },
    { value: "other", label: "Other" }
  ];

  // Fetch existing leave requests
  useEffect(() => {
    fetchLeaveRequests();
  }, []);

  const fetchLeaveRequests = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('access_token');
      const response = await fetch(`http://localhost:8003/unavailabilities?staff_id=${user?.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setLeaveRequests(data);
        logger.info('Leave requests fetched successfully', 'StaffLeaveRequest', {
          count: data.length
        });
      } else {
        handleError(
          new Error('Failed to fetch leave requests'),
          { component: 'StaffLeaveRequest', operation: 'fetchLeaveRequests' },
          { customMessage: 'Unable to load your leave requests. Please try again.' }
        );
      }
    } catch (error) {
      handleError(
        error,
        { component: 'StaffLeaveRequest', operation: 'fetchLeaveRequests' },
        { customMessage: 'Network error while loading leave requests.' }
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: keyof LeaveRequestForm, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.start_date || !formData.end_date || !formData.unavailability_type) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (new Date(formData.start_date) > new Date(formData.end_date)) {
      toast.error("Start date cannot be after end date");
      return;
    }

    try {
      setIsSubmitting(true);
      const token = localStorage.getItem('access_token');
      
      const requestData = {
        staff_id: user?.id,
        ...formData
      };

      const response = await fetch('http://localhost:8003/unavailabilities', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(requestData)
      });

      if (response.ok) {
        handleSuccess(
          "Leave request submitted successfully!",
          { component: 'StaffLeaveRequest', operation: 'submitLeaveRequest' }
        );
        setFormData({
          start_date: "",
          end_date: "",
          unavailability_type: "",
          reason: ""
        });
        fetchLeaveRequests(); // Refresh the list
      } else {
        const errorData = await response.json();
        handleError(
          new Error(errorData.detail || "Failed to submit leave request"),
          { component: 'StaffLeaveRequest', operation: 'submitLeaveRequest' }
        );
      }
    } catch (error) {
      handleError(
        error,
        { component: 'StaffLeaveRequest', operation: 'submitLeaveRequest' },
        { customMessage: "An error occurred while submitting your request" }
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (isApproved: boolean | null) => {
    if (isApproved === null) {
      return <Badge variant="secondary" className="gap-1"><AlertCircle className="h-3 w-3" />Pending</Badge>;
    }
    if (isApproved) {
      return <Badge variant="default" className="bg-green-500 gap-1"><CheckCircle className="h-3 w-3" />Approved</Badge>;
    }
    return <Badge variant="destructive" className="gap-1"><XCircle className="h-3 w-3" />Rejected</Badge>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatLeaveType = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' ');
  };

  return (
    <Layout title="Leave Request" requiredRoles={["staff", "admin"]}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/staff')}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Leave Request</h1>
            <p className="text-muted-foreground">Submit and track your time-off requests</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Leave Request Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Send className="h-5 w-5" />
                Submit New Request
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="start_date">Start Date *</Label>
                    <Input
                      id="start_date"
                      type="date"
                      value={formData.start_date}
                      onChange={(e) => handleInputChange('start_date', e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end_date">End Date *</Label>
                    <Input
                      id="end_date"
                      type="date"
                      value={formData.end_date}
                      onChange={(e) => handleInputChange('end_date', e.target.value)}
                      min={formData.start_date || new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="leave_type">Leave Type *</Label>
                  <Select value={formData.unavailability_type} onValueChange={(value) => handleInputChange('unavailability_type', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select leave type" />
                    </SelectTrigger>
                    <SelectContent>
                      {leaveTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reason">Reason (Optional)</Label>
                  <Textarea
                    id="reason"
                    placeholder="Provide additional details about your leave request..."
                    value={formData.reason}
                    onChange={(e) => handleInputChange('reason', e.target.value)}
                    rows={3}
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Clock className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Submit Request
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Leave Request History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Request History
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-4">
                  <Clock className="h-8 w-8 animate-spin mx-auto mb-2 text-muted-foreground" />
                  <p className="text-muted-foreground">Loading requests...</p>
                </div>
              ) : leaveRequests.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No leave requests found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {leaveRequests.slice(0, 5).map((request) => (
                    <div key={request.id} className="border rounded-lg p-4 space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium">{formatLeaveType(request.unavailability_type)}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatDate(request.start_date)} - {formatDate(request.end_date)}
                          </p>
                        </div>
                        {getStatusBadge(request.is_approved)}
                      </div>
                      {request.reason && (
                        <p className="text-sm text-muted-foreground">{request.reason}</p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        Submitted: {formatDate(request.created_at)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* All Requests Table */}
        {leaveRequests.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>All Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>End Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Reason</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leaveRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">
                        {formatLeaveType(request.unavailability_type)}
                      </TableCell>
                      <TableCell>{formatDate(request.start_date)}</TableCell>
                      <TableCell>{formatDate(request.end_date)}</TableCell>
                      <TableCell>{getStatusBadge(request.is_approved)}</TableCell>
                      <TableCell>{formatDate(request.created_at)}</TableCell>
                      <TableCell>
                        <div className="max-w-xs truncate" title={request.reason}>
                          {request.reason || "-"}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default StaffLeaveRequest;
