import React, { useState, useEffect } from 'react';
import Layout from '@/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import SmartSchedulingEngine from '@/components/scheduling/SmartSchedulingEngine';
import { useStaff, useStaffStatus, useStaffOperations } from '@/components/hooks/useStaff';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Calendar,
  Clock,
  Users,
  Plus,
  Search,
  MoreVertical,
  CheckCircle,
  AlertCircle,
  UserCheck,
  UserX,
  MapPin,
  Phone,
  Mail,
  Settings,
  TrendingUp,
  BarChart3,
  CalendarDays,
  Brain,
  Loader2
} from 'lucide-react';

// Enhanced Staff Management Dashboard
const StaffManagementDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Use real API hooks
  const { staff, loading: staffLoading, error: staffError, refetch } = useStaff();
  const { currentlyWorking, scheduledToday, upcomingShifts, pendingRequests } = useStaffStatus();
  const { updateStaff, deleteStaff, loading: operationLoading } = useStaffOperations();

  // Calculate dashboard statistics from real data
  const dashboardStats = {
    totalStaff: staff.length,
    activeStaff: staff.filter(s => s.status === 'active').length,
    avgRating: staff.length > 0 
      ? (staff.reduce((sum, s) => sum + (s.performance?.overall_rating || 0), 0) / staff.length).toFixed(1)
      : '0.0',
    totalHours: staff.reduce((sum, s) => sum + (s.weekly_hours || 0), 0),
    currentlyWorking,
    scheduledToday,
    upcomingShifts,
    pendingRequests
  };

  // Filter staff based on search
  const filteredStaff = staff.filter(staffMember =>
    staffMember.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    staffMember.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    staffMember.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { variant: 'default', color: 'bg-green-100 text-green-800', label: 'Active' },
      inactive: { variant: 'secondary', color: 'bg-gray-100 text-gray-800', label: 'Inactive' },
      on_leave: { variant: 'outline', color: 'bg-orange-100 text-orange-800', label: 'On Leave' }
    };

    const config = statusConfig[status] || statusConfig.active;
    return (
      <Badge className={config.color}>
        {config.label}
      </Badge>
    );
  };

  const getDepartmentColor = (department) => {
    const colors = {
      'Front of House': 'bg-blue-100 text-blue-800',
      'Kitchen': 'bg-orange-100 text-orange-800',
      'Bar': 'bg-purple-100 text-purple-800',
      'Management': 'bg-green-100 text-green-800'
    };
    return colors[department] || 'bg-gray-100 text-gray-800';
  };

  return (
    <Layout title="Staff Management" requiredRoles={['admin', 'manager']}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Staff Management</h1>
            <p className="text-muted-foreground">
              Manage your team with intelligent scheduling and performance tracking
            </p>
          </div>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Add Staff Member
          </Button>
        </div>

        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Staff</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardStats.totalStaff}</div>
              <p className="text-xs text-muted-foreground">
                {dashboardStats.activeStaff} currently active
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Currently Working</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardStats.currentlyWorking}</div>
              <p className="text-xs text-muted-foreground">
                {dashboardStats.scheduledToday} scheduled today
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardStats.avgRating}</div>
              <p className="text-xs text-muted-foreground">
                Based on performance metrics
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Weekly Hours</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardStats.totalHours}</div>
              <p className="text-xs text-muted-foreground">
                {dashboardStats.upcomingShifts} upcoming shifts
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="scheduling">Smart Scheduling</TabsTrigger>
            <TabsTrigger value="availability">Availability</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Search and Filters */}
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search staff by name, role, or department..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
              <Button variant="outline" className="gap-2">
                <Settings className="h-4 w-4" />
                Filters
              </Button>
            </div>

            {/* Staff List */}
            <Card>
              <CardHeader>
                <CardTitle>Staff Members</CardTitle>
                <CardDescription>
                  Manage your team members and their details
                </CardDescription>
              </CardHeader>
              <CardContent>
                {staffLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin" />
                    <span className="ml-2">Loading staff members...</span>
                  </div>
                ) : staffError ? (
                  <div className="flex items-center justify-center py-8 text-red-500">
                    <AlertCircle className="h-8 w-8 mr-2" />
                    <span>Error loading staff: {staffError}</span>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Staff Member</TableHead>
                        <TableHead>Role & Department</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Performance</TableHead>
                        <TableHead>Weekly Hours</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                    {filteredStaff.map((staff) => (
                      <TableRow key={staff.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={staff.avatar_url} />
                              <AvatarFallback>
                                {staff.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium">{staff.name}</div>
                              <div className="text-sm text-muted-foreground">
                                Started {new Date(staff.start_date).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{staff.role}</div>
                            <Badge className={getDepartmentColor(staff.department)}>
                              {staff.department}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center gap-1 text-sm">
                              <Mail className="h-3 w-3" />
                              {staff.email}
                            </div>
                            <div className="flex items-center gap-1 text-sm">
                              <Phone className="h-3 w-3" />
                              {staff.phone}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(staff.status)}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center gap-1">
                              <div className="text-sm font-medium">
                                {staff.performance?.overall_rating || 0}/5.0
                              </div>
                              <div className="w-12 bg-gray-200 rounded-full h-1.5">
                                <div 
                                  className="bg-green-600 h-1.5 rounded-full" 
                                  style={{width: `${((staff.performance?.overall_rating || 0) / 5) * 100}%`}}
                                ></div>
                              </div>
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {staff.performance?.punctuality_rate || 0}% punctuality
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div className="font-medium">{staff.weekly_hours}h/week</div>
                            <div className="text-muted-foreground">
                              £{staff.hourly_rate}/hour
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => {
                                setSelectedStaff(staff);
                                setIsDialogOpen(true);
                              }}>
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem>Edit Profile</DropdownMenuItem>
                              <DropdownMenuItem>View Schedule</DropdownMenuItem>
                              <DropdownMenuItem>Performance Review</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Scheduling Tab */}
          <TabsContent value="scheduling" className="space-y-6">
            <SmartSchedulingEngine />
          </TabsContent>

          {/* Other tabs content will be added in subsequent components */}
          <TabsContent value="availability">
            <Card>
              <CardHeader>
                <CardTitle>Staff Availability Management</CardTitle>
                <CardDescription>
                  Manage staff availability, restrictions, and preferences
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Availability management interface coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance">
            <Card>
              <CardHeader>
                <CardTitle>Performance Analytics</CardTitle>
                <CardDescription>
                  Track staff performance, ratings, and productivity metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Performance analytics dashboard coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Staff Management Settings</CardTitle>
                <CardDescription>
                  Configure scheduling rules, constraints, and system preferences
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Settings configuration coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Staff Details Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Staff Member Details</DialogTitle>
              <DialogDescription>
                View detailed information about {selectedStaff?.name}
              </DialogDescription>
            </DialogHeader>
            
            {selectedStaff && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Basic Info */}
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={selectedStaff.avatar} />
                      <AvatarFallback className="text-lg">
                        {selectedStaff.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="text-xl font-semibold">{selectedStaff.name}</h3>
                      <p className="text-muted-foreground">{selectedStaff.role}</p>
                      <Badge className={getDepartmentColor(selectedStaff.department)}>
                        {selectedStaff.department}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedStaff.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedStaff.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>Started {new Date(selectedStaff.startDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                {/* Performance & Constraints */}
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Performance Metrics</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-muted rounded-lg">
                        <div className="text-2xl font-bold">{selectedStaff.performance.rating}</div>
                        <div className="text-sm text-muted-foreground">Overall Rating</div>
                      </div>
                      <div className="text-center p-3 bg-muted rounded-lg">
                        <div className="text-2xl font-bold">{selectedStaff.performance.punctuality}%</div>
                        <div className="text-sm text-muted-foreground">Punctuality</div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Skills & Constraints</h4>
                    <div className="space-y-2">
                      <div>
                        <span className="text-sm font-medium">Skills:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {selectedStaff.skills.map((skill) => (
                            <Badge key={skill} variant="outline" className="text-xs">
                              {skill.replace('_', ' ')}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="text-sm font-medium">Max Weekly Hours:</span>
                        <span className="ml-2">{selectedStaff.constraints.maxWeeklyHours}h</span>
                      </div>
                      <div>
                        <span className="text-sm font-medium">Min Rest Between Shifts:</span>
                        <span className="ml-2">{selectedStaff.constraints.minHoursBetweenShifts}h</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Close
              </Button>
              <Button>Edit Profile</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default StaffManagementDashboard;
