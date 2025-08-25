import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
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
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  User,
  Filter
} from "lucide-react";
import { toast } from "@/components/ui/sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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

const LeaveApprovalComponent = () => {
  const user = { id: 'manager1', role: 'manager', email: 'manager@demo.com' };
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    fetchLeaveRequests();
  }, []);

  useEffect(() => {
    filterRequests();
  }, [leaveRequests, searchQuery, statusFilter]);

  const fetchLeaveRequests = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('access_token');
      const response = await fetch('http://localhost:8003/unavailabilities', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setLeaveRequests(data);
      } else {
        console.error('Failed to fetch leave requests');
        toast.error("Failed to fetch leave requests");
      }
    } catch (error) {
      console.error('Error fetching leave requests:', error);
      toast.error("An error occurred while fetching leave requests");
    } finally {
      setIsLoading(false);
    }
  };

  const filterRequests = () => {
    let filtered = [...leaveRequests];

    // Filter by search query (staff name or leave type)
    if (searchQuery) {
      filtered = filtered.filter(request =>
        request.staff_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        request.unavailability_type.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by status
    if (statusFilter !== "all") {
      if (statusFilter === "pending") {
        filtered = filtered.filter(request => request.is_approved === null);
      } else if (statusFilter === "approved") {
        filtered = filtered.filter(request => request.is_approved === true);
      } else if (statusFilter === "rejected") {
        filtered = filtered.filter(request => request.is_approved === false);
      }
    }

    // Sort by creation date (newest first)
    filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    setFilteredRequests(filtered);
  };

  const handleApproval = async (requestId: number, isApproved: boolean) => {
    try {
      setIsProcessing(true);
      const token = localStorage.getItem('access_token');
      
      const response = await fetch(`http://localhost:8003/unavailabilities/${requestId}/approve?approved_by=${user?.id}&is_approved=${isApproved}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const action = isApproved ? "approved" : "rejected";
        toast.success(`Leave request ${action} successfully`);
        fetchLeaveRequests(); // Refresh the list
        setIsDetailDialogOpen(false);
      } else {
        const errorData = await response.json();
        toast.error(errorData.detail || "Failed to process leave request");
      }
    } catch (error) {
      console.error('Error processing leave request:', error);
      toast.error("An error occurred while processing the request");
    } finally {
      setIsProcessing(false);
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

  const getDaysCount = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  const getPendingCount = () => {
    return leaveRequests.filter(request => request.is_approved === null).length;
  };

  const getTotalRequestsThisMonth = () => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    return leaveRequests.filter(request => {
      const requestDate = new Date(request.created_at);
      return requestDate.getMonth() === currentMonth && requestDate.getFullYear() === currentYear;
    }).length;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Clock className="h-8 w-8 animate-spin mr-2" />
        <span>Loading leave requests...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-8 w-8 text-orange-500" />
              <div>
                <p className="text-2xl font-bold">{getPendingCount()}</p>
                <p className="text-sm text-muted-foreground">Pending Requests</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Calendar className="h-8 w-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{getTotalRequestsThisMonth()}</p>
                <p className="text-sm text-muted-foreground">This Month</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <User className="h-8 w-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{leaveRequests.length}</p>
                <p className="text-sm text-muted-foreground">Total Requests</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search by staff name or leave type..."
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Requests</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Requests Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Staff Member</TableHead>
                <TableHead>Leave Type</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Days</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRequests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    {leaveRequests.length === 0 ? "No leave requests found" : "No requests match your filters"}
                  </TableCell>
                </TableRow>
              ) : (
                filteredRequests.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell>
                      <div className="font-medium">{request.staff_name}</div>
                    </TableCell>
                    <TableCell>{formatLeaveType(request.unavailability_type)}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{formatDate(request.start_date)}</div>
                        <div className="text-muted-foreground">to {formatDate(request.end_date)}</div>
                      </div>
                    </TableCell>
                    <TableCell>{getDaysCount(request.start_date, request.end_date)} days</TableCell>
                    <TableCell>{getStatusBadge(request.is_approved)}</TableCell>
                    <TableCell>{formatDate(request.created_at)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelectedRequest(request);
                            setIsDetailDialogOpen(true);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {request.is_approved === null && (
                          <>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-green-600 hover:text-green-700"
                              onClick={() => handleApproval(request.id, true)}
                              disabled={isProcessing}
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => handleApproval(request.id, false)}
                              disabled={isProcessing}
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Request Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Leave Request Details</DialogTitle>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Staff Member</Label>
                  <p className="font-medium">{selectedRequest.staff_name}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Leave Type</Label>
                  <p className="font-medium">{formatLeaveType(selectedRequest.unavailability_type)}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Start Date</Label>
                  <p className="font-medium">{formatDate(selectedRequest.start_date)}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">End Date</Label>
                  <p className="font-medium">{formatDate(selectedRequest.end_date)}</p>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium text-muted-foreground">Duration</Label>
                <p className="font-medium">{getDaysCount(selectedRequest.start_date, selectedRequest.end_date)} days</p>
              </div>

              <div>
                <Label className="text-sm font-medium text-muted-foreground">Status</Label>
                <div className="mt-1">{getStatusBadge(selectedRequest.is_approved)}</div>
              </div>

              {selectedRequest.reason && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Reason</Label>
                  <p className="mt-1 text-sm">{selectedRequest.reason}</p>
                </div>
              )}

              <div>
                <Label className="text-sm font-medium text-muted-foreground">Submitted</Label>
                <p className="text-sm">{formatDate(selectedRequest.created_at)}</p>
              </div>

              {selectedRequest.approver_name && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Approved By</Label>
                  <p className="text-sm">{selectedRequest.approver_name}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            {selectedRequest?.is_approved === null ? (
              <div className="flex gap-2 w-full">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => handleApproval(selectedRequest.id, false)}
                  disabled={isProcessing}
                >
                  <XCircle className="mr-2 h-4 w-4" />
                  Reject
                </Button>
                <Button
                  className="flex-1"
                  onClick={() => handleApproval(selectedRequest.id, true)}
                  disabled={isProcessing}
                >
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Approve
                </Button>
              </div>
            ) : (
              <Button variant="outline" onClick={() => setIsDetailDialogOpen(false)}>
                Close
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LeaveApprovalComponent;
