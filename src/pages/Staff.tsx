import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Plus,
  Eye,
  Pencil,
  Trash2,
  Users,
  Calendar
} from "lucide-react";
import StaffAvailabilityCalendar from "@/components/analytics/scheduling/availability/StaffAvailabilityCalendar";
import LeaveApprovalComponent from "@/components/staff/LeaveApprovalComponent";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/components/ui/sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import Layout from "@/layout/Layout";

// Staff member interface
interface StaffMember {
  id: string;
  name: string;
  role: string;
  position: string;
  email: string;
  phone: string;
  pin?: string;
  status: "active" | "inactive" | "on-leave";
  hireDate: string;
  performance: number;
  metrics?: {
    sales: number;
    tablesTurned: number;
    customerRating: number;
  };
  avatar?: string;
  workStatus?: "clocked-in" | "clocked-out" | "on-break";
  assignedHours?: number;
  availableDays?: string[];
  weeklySchedule?: {
    [key: string]: {
      morning: boolean;
      evening: boolean;
    };
  };
}

const Staff = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [staffData, setStaffData] = useState<StaffMember[]>([
    {
      id: "1",
      name: "Michael Rodriguez",
      role: "waiter",
      position: "Head Waiter",
      email: "michael.r@restaurant.com",
      phone: "(555) 123-4567",
      status: "active",
      hireDate: "2022-03-15",
      performance: 92,
      metrics: {
        sales: 1250,
        tablesTurned: 48,
        customerRating: 4.8
      },
      assignedHours: 35,
      availableDays: ["mon", "tue", "wed", "thu", "fri"],
      weeklySchedule: {
        monday: { morning: true, evening: false },
        tuesday: { morning: true, evening: true },
        wednesday: { morning: false, evening: true },
        thursday: { morning: true, evening: true },
        friday: { morning: true, evening: false }
      }
    },
    {
      id: "2",
      name: "Jennifer Smith",
      role: "waiter",
      position: "Waiter",
      email: "jennifer.s@restaurant.com",
      phone: "(555) 234-5678",
      status: "active",
      hireDate: "2022-05-20",
      performance: 78,
      metrics: {
        sales: 980,
        tablesTurned: 38,
        customerRating: 4.5
      },
      assignedHours: 25,
      availableDays: ["mon", "wed", "fri", "sat"]
    },
    {
      id: "3",
      name: "David Chen",
      role: "waiter",
      position: "Waiter",
      email: "david.c@restaurant.com",
      phone: "(555) 345-6789",
      status: "on-leave",
      hireDate: "2022-08-10",
      performance: 65,
      metrics: {
        sales: 750,
        tablesTurned: 30,
        customerRating: 3.9
      },
      assignedHours: 30,
      availableDays: ["thu", "fri", "sat", "sun"]
    },
    {
      id: "4",
      name: "Maria Lopez",
      role: "chef",
      position: "Head Chef",
      email: "maria.l@restaurant.com",
      phone: "(555) 456-7890",
      status: "active",
      hireDate: "2021-11-05",
      performance: 88,
      assignedHours: 40,
      availableDays: ["wed", "thu", "fri", "sat", "sun"]
    },
    {
      id: "5",
      name: "Robert Johnson",
      role: "manager",
      position: "Floor Manager",
      email: "robert.j@restaurant.com",
      phone: "(555) 567-8901",
      status: "active",
      hireDate: "2021-06-15",
      performance: 95,
      assignedHours: 40,
      availableDays: ["mon", "tue", "wed", "thu", "fri"]
    }
  ]);

  // Filter staff based on search query
  const filteredStaff = staffData.filter(staff =>
    staff.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    staff.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
    staff.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Dialog states
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [currentStaff, setCurrentStaff] = useState<StaffMember | null>(null);
  const [activeStaffSection, setActiveStaffSection] = useState<string | null>(null);
  const [newStaff, setNewStaff] = useState<Partial<StaffMember>>({
    name: "",
    role: "waiter",
    position: "",
    email: "",
    phone: "",
    pin: "",
    status: "active",
    hireDate: new Date().toISOString().split('T')[0],
    performance: 75,
    workStatus: "clocked-out",
    assignedHours: 35,
    availableDays: ["mon", "tue", "wed", "thu", "fri"],
    weeklySchedule: {
      monday: { morning: false, evening: false },
      tuesday: { morning: false, evening: false },
      wednesday: { morning: false, evening: false },
      thursday: { morning: false, evening: false },
      friday: { morning: false, evening: false },
      saturday: { morning: false, evening: false },
      sunday: { morning: false, evening: false }
    }
  });

  // Handle adding new staff
  const handleAddStaff = () => {
    const id = (staffData.length + 1).toString();
    const staffToAdd = {
      ...newStaff,
      id
    } as StaffMember;

    setStaffData([...staffData, staffToAdd]);
    setIsAddDialogOpen(false);
    setNewStaff({
      name: "",
      role: "waiter",
      position: "",
      email: "",
      phone: "",
      pin: "",
      status: "active",
      hireDate: new Date().toISOString().split('T')[0],
      performance: 75,
      workStatus: "clocked-out",
      assignedHours: 35,
      availableDays: ["mon", "tue", "wed", "thu", "fri"],
      weeklySchedule: {
        monday: { morning: false, evening: false },
        tuesday: { morning: false, evening: false },
        wednesday: { morning: false, evening: false },
        thursday: { morning: false, evening: false },
        friday: { morning: false, evening: false },
        saturday: { morning: false, evening: false },
        sunday: { morning: false, evening: false }
      }
    });
    toast.success("Staff member added successfully");
  };

  // Handle editing staff
  const handleEditStaff = () => {
    if (!currentStaff) return;

    const updatedStaffData = staffData.map(staff =>
      staff.id === currentStaff.id ? currentStaff : staff
    );

    setStaffData(updatedStaffData);
    setIsEditDialogOpen(false);
    setCurrentStaff(null);
    toast.success("Staff member updated successfully");
  };

  // Handle deleting staff
  const handleDeleteStaff = () => {
    if (!currentStaff) return;

    const updatedStaffData = staffData.filter(staff => staff.id !== currentStaff.id);
    setStaffData(updatedStaffData);
    setIsDeleteDialogOpen(false);
    setCurrentStaff(null);
    toast.success("Staff member deleted successfully");
  };

  // Get initials for avatar
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "inactive":
        return "bg-gray-100 text-gray-800";
      case "on-leave":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Layout title="Staff Management" requiredRoles={["admin"]}>
      <Tabs defaultValue="staff-list" className="space-y-4">
        <TabsList>
          <TabsTrigger value="staff-list">
            <Users className="h-4 w-4 mr-2" />
            Staff List
          </TabsTrigger>
          <TabsTrigger value="leave-approval">
            <Calendar className="h-4 w-4 mr-2" />
            Leave Approval
          </TabsTrigger>
        </TabsList>

        <TabsContent value="staff-list" className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search staff..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> Add Staff
            </Button>
          </div>

          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[200px] sm:w-[250px]">Name</TableHead>
                      <TableHead className="hidden md:table-cell">Position</TableHead>
                      <TableHead className="hidden lg:table-cell">Email</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead className="hidden sm:table-cell">Hire Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStaff.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center py-8 text-muted-foreground sm:hidden">
                          No staff members found
                        </TableCell>
                        <TableCell colSpan={4} className="text-center py-8 text-muted-foreground hidden sm:table-cell md:hidden">
                          No staff members found
                        </TableCell>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground hidden md:table-cell lg:hidden">
                          No staff members found
                        </TableCell>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground hidden lg:table-cell">
                          No staff members found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredStaff.map((staff) => (
                        <TableRow key={staff.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                {staff.avatar && <img src={staff.avatar} alt={staff.name} />}
                                <AvatarFallback>{getInitials(staff.name)}</AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="font-medium">{staff.name}</div>
                                <div className="text-xs text-muted-foreground capitalize">{staff.role}</div>
                                <div className="text-xs text-muted-foreground md:hidden">
                                  {staff.position}
                                </div>
                                <div className="text-xs text-muted-foreground lg:hidden">
                                  {staff.email}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">{staff.position}</TableCell>
                          <TableCell className="hidden lg:table-cell">{staff.email}</TableCell>
                          <TableCell className="text-center">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(staff.status)}`}>
                              {staff.status.replace('-', ' ')}
                            </span>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">{new Date(staff.hireDate).toLocaleDateString()}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1 sm:gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 sm:h-10 sm:w-10"
                                onClick={() => navigate(`/admin/staff/${staff.id}`)}
                              >
                                <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 sm:h-10 sm:w-10"
                                onClick={() => {
                                  setCurrentStaff(staff);
                                  setIsEditDialogOpen(true);
                                }}
                              >
                                <Pencil className="h-3 w-3 sm:h-4 sm:w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 sm:h-10 sm:w-10"
                                onClick={() => {
                                  setCurrentStaff(staff);
                                  setIsDeleteDialogOpen(true);
                                }}
                              >
                                <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leave-approval" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Leave Request Approval</CardTitle>
              <CardDescription>
                Review and manage staff leave requests
              </CardDescription>
            </CardHeader>
            <CardContent>
              <LeaveApprovalComponent />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Staff Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Add New Staff Member</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4 overflow-y-auto flex-1 pr-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={newStaff.name}
                  onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="role">Role</Label>
                <Select
                  value={newStaff.role}
                  onValueChange={(value) => setNewStaff({ ...newStaff, role: value })}
                >
                  <SelectTrigger id="role">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="waiter">Waiter</SelectItem>
                    <SelectItem value="chef">Chef</SelectItem>
                    <SelectItem value="hostess">Hostess</SelectItem>
                    <SelectItem value="bartender">Bartender</SelectItem>
                    <SelectItem value="cleaner">Cleaner</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="position">Position</Label>
              <Input
                id="position"
                value={newStaff.position}
                onChange={(e) => setNewStaff({ ...newStaff, position: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={newStaff.email}
                  onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={newStaff.phone}
                  onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={newStaff.status}
                  onValueChange={(value: "active" | "inactive" | "on-leave") => setNewStaff({ ...newStaff, status: value })}
                >
                  <SelectTrigger id="status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="on-leave">On Leave</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="hireDate">Hire Date</Label>
                <Input
                  id="hireDate"
                  type="date"
                  value={newStaff.hireDate}
                  onChange={(e) => setNewStaff({ ...newStaff, hireDate: e.target.value })}
                />
              </div>
            </div>
            
            {/* Schedule Section */}
            <div className="space-y-4">
              <div className="px-1 space-y-4">
                {/* Section button */}
                <div className="w-full">
                  <Button
                    type="button"
                    variant={activeStaffSection === 'schedule' ? "default" : "outline"}
                    size="sm"
                    onClick={() => setActiveStaffSection(activeStaffSection === 'schedule' ? null : 'schedule')}
                    className={`w-full transition-all ${
                      activeStaffSection === 'schedule'
                        ? 'bg-purple-600 hover:bg-purple-700 text-white'
                        : 'hover:bg-purple-50 hover:border-purple-300'
                    }`}
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Select Schedule
                  </Button>
                </div>

                {/* Schedule Selection Content */}
                {activeStaffSection === 'schedule' && (
                  <div className="space-y-3 animate-in slide-in-from-top-2 duration-200">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const allDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
                        const currentSchedule = newStaff.weeklySchedule || {};
                        const allSelected = allDays.every(day => 
                          currentSchedule[day]?.morning || currentSchedule[day]?.evening
                        );
                        
                        if (allSelected) {
                          setNewStaff({ ...newStaff, weeklySchedule: {} });
                        } else {
                          const newSchedule: any = {};
                          allDays.forEach(day => {
                            newSchedule[day] = { morning: true, evening: true };
                          });
                          setNewStaff({ ...newStaff, weeklySchedule: newSchedule });
                        }
                      }}
                      className="w-full mb-2 transition-all hover:bg-purple-50 hover:border-purple-300"
                    >
                      {(() => {
                        const allDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
                        const currentSchedule = newStaff.weeklySchedule || {};
                        const allSelected = allDays.every(day => 
                          currentSchedule[day]?.morning || currentSchedule[day]?.evening
                        );
                        return allSelected ? 'Clear All Days' : 'Select All Days';
                      })()}
                    </Button>
                    <div className="grid grid-cols-4 md:grid-cols-7 gap-2">
                      {[
                        { value: 'monday', label: 'Mon' },
                        { value: 'tuesday', label: 'Tue' },
                        { value: 'wednesday', label: 'Wed' },
                        { value: 'thursday', label: 'Thu' },
                        { value: 'friday', label: 'Fri' },
                        { value: 'saturday', label: 'Sat' },
                        { value: 'sunday', label: 'Sun' }
                      ].map((day) => {
                        const hasShifts = newStaff.weeklySchedule?.[day.value]?.morning || newStaff.weeklySchedule?.[day.value]?.evening;
                        return (
                          <Button
                            key={day.value}
                            type="button"
                            variant={hasShifts ? "default" : "outline"}
                            size="sm"
                            onClick={() => {
                              const currentSchedule = newStaff.weeklySchedule || {};
                              const daySchedule = currentSchedule[day.value] || { morning: false, evening: false };
                              const hasAnyShift = daySchedule.morning || daySchedule.evening;
                              
                              if (hasAnyShift) {
                                // Clear all shifts for this day
                                setNewStaff({
                                  ...newStaff,
                                  weeklySchedule: {
                                    ...currentSchedule,
                                    [day.value]: { morning: false, evening: false }
                                  }
                                });
                              } else {
                                // Set both shifts for this day
                                setNewStaff({
                                  ...newStaff,
                                  weeklySchedule: {
                                    ...currentSchedule,
                                    [day.value]: { morning: true, evening: true }
                                  }
                                });
                              }
                            }}
                            className={`transition-all ${
                              hasShifts
                                ? 'bg-purple-600 hover:bg-purple-700' 
                                : 'hover:bg-purple-50 hover:border-purple-300'
                            }`}
                          >
                            {day.label}
                          </Button>
                        );
                      })}
                    </div>
                    
                    {/* Show shift options for selected days */}
                    {(() => {
                      const selectedDays = [
                        { value: 'monday', label: 'Monday' },
                        { value: 'tuesday', label: 'Tuesday' },
                        { value: 'wednesday', label: 'Wednesday' },
                        { value: 'thursday', label: 'Thursday' },
                        { value: 'friday', label: 'Friday' },
                        { value: 'saturday', label: 'Saturday' },
                        { value: 'sunday', label: 'Sunday' }
                      ].filter(day => 
                        newStaff.weeklySchedule?.[day.value]?.morning || newStaff.weeklySchedule?.[day.value]?.evening
                      );

                      if (selectedDays.length === 0) return null;

                      return (
                        <div className="space-y-2 mt-4 pt-4 border-t">
                          <Label className="text-sm font-medium text-purple-700">Shift Details:</Label>
                          {selectedDays.map((day) => (
                            <div key={day.value} className="flex items-center justify-between p-3 bg-purple-50 rounded-lg border border-purple-200">
                              <span className="font-medium text-sm text-purple-800">{day.label}</span>
                              <div className="flex gap-2">
                                <Button
                                  type="button"
                                  variant={newStaff.weeklySchedule?.[day.value]?.morning ? "default" : "outline"}
                                  size="sm"
                                  onClick={() => {
                                    const currentSchedule = newStaff.weeklySchedule || {};
                                    const daySchedule = currentSchedule[day.value] || { morning: false, evening: false };
                                    setNewStaff({
                                      ...newStaff,
                                      weeklySchedule: {
                                        ...currentSchedule,
                                        [day.value]: { ...daySchedule, morning: !daySchedule.morning }
                                      }
                                    });
                                  }}
                                  className={`transition-all text-xs ${
                                    newStaff.weeklySchedule?.[day.value]?.morning
                                      ? 'bg-purple-600 hover:bg-purple-700' 
                                      : 'hover:bg-purple-100 hover:border-purple-400 text-purple-700'
                                  }`}
                                >
                                  Morning
                                </Button>
                                <Button
                                  type="button"
                                  variant={newStaff.weeklySchedule?.[day.value]?.evening ? "default" : "outline"}
                                  size="sm"
                                  onClick={() => {
                                    const currentSchedule = newStaff.weeklySchedule || {};
                                    const daySchedule = currentSchedule[day.value] || { morning: false, evening: false };
                                    setNewStaff({
                                      ...newStaff,
                                      weeklySchedule: {
                                        ...currentSchedule,
                                        [day.value]: { ...daySchedule, evening: !daySchedule.evening }
                                      }
                                    });
                                  }}
                                  className={`transition-all text-xs ${
                                    newStaff.weeklySchedule?.[day.value]?.evening
                                      ? 'bg-purple-600 hover:bg-purple-700' 
                                      : 'hover:bg-purple-100 hover:border-purple-400 text-purple-700'
                                  }`}
                                >
                                  Evening
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                    
                    <div className="bg-purple-50 rounded-lg p-3">
                      <p className="text-xs text-purple-700">
                        💡 Select days for recurring shifts. Leave empty for one-time tasks.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAddStaff}>Add Staff</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Staff Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Edit Staff Member</DialogTitle>
          </DialogHeader>
          {currentStaff && (
            <div className="grid gap-4 py-4 overflow-y-auto flex-1 pr-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-name">Full Name</Label>
                  <Input
                    id="edit-name"
                    value={currentStaff.name}
                    onChange={(e) => setCurrentStaff({ ...currentStaff, name: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-role">Role</Label>
                  <Select
                    value={currentStaff.role}
                    onValueChange={(value) => setCurrentStaff({ ...currentStaff, role: value })}
                  >
                    <SelectTrigger id="edit-role">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="waiter">Waiter</SelectItem>
                      <SelectItem value="chef">Chef</SelectItem>
                      <SelectItem value="hostess">Hostess</SelectItem>
                      <SelectItem value="bartender">Bartender</SelectItem>
                      <SelectItem value="cleaner">Cleaner</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-position">Position</Label>
                <Input
                  id="edit-position"
                  value={currentStaff.position}
                  onChange={(e) => setCurrentStaff({ ...currentStaff, position: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-email">Email</Label>
                  <Input
                    id="edit-email"
                    type="email"
                    value={currentStaff.email}
                    onChange={(e) => setCurrentStaff({ ...currentStaff, email: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-phone">Phone</Label>
                  <Input
                    id="edit-phone"
                    value={currentStaff.phone}
                    onChange={(e) => setCurrentStaff({ ...currentStaff, phone: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-status">Status</Label>
                  <Select
                    value={currentStaff.status}
                    onValueChange={(value: "active" | "inactive" | "on-leave") => setCurrentStaff({ ...currentStaff, status: value })}
                  >
                    <SelectTrigger id="edit-status">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="on-leave">On Leave</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-hireDate">Hire Date</Label>
                  <Input
                    id="edit-hireDate"
                    type="date"
                    value={currentStaff.hireDate}
                    onChange={(e) => setCurrentStaff({ ...currentStaff, hireDate: e.target.value })}
                  />
                </div>
              </div>
              
              {/* Weekly Schedule Section */}
              <div className="space-y-3 border-t pt-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-purple-600" />
                  <Label className="text-sm font-medium">Weekly Schedule</Label>
                </div>
                <div className="space-y-3">
                  {[
                    { value: 'monday', label: 'Monday' },
                    { value: 'tuesday', label: 'Tuesday' },
                    { value: 'wednesday', label: 'Wednesday' },
                    { value: 'thursday', label: 'Thursday' },
                    { value: 'friday', label: 'Friday' },
                    { value: 'saturday', label: 'Saturday' },
                    { value: 'sunday', label: 'Sunday' }
                  ].map((day) => (
                    <div key={day.value} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium text-sm">{day.label}</span>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant={currentStaff.weeklySchedule?.[day.value]?.morning ? "default" : "outline"}
                          size="sm"
                          onClick={() => {
                            const currentSchedule = currentStaff.weeklySchedule || {};
                            const daySchedule = currentSchedule[day.value] || { morning: false, evening: false };
                            setCurrentStaff({
                              ...currentStaff,
                              weeklySchedule: {
                                ...currentSchedule,
                                [day.value]: { ...daySchedule, morning: !daySchedule.morning }
                              }
                            });
                          }}
                          className={`transition-all ${
                            currentStaff.weeklySchedule?.[day.value]?.morning
                              ? 'bg-purple-600 hover:bg-purple-700' 
                              : 'hover:bg-purple-50 hover:border-purple-300'
                          }`}
                        >
                          Morning
                        </Button>
                        <Button
                          type="button"
                          variant={currentStaff.weeklySchedule?.[day.value]?.evening ? "default" : "outline"}
                          size="sm"
                          onClick={() => {
                            const currentSchedule = currentStaff.weeklySchedule || {};
                            const daySchedule = currentSchedule[day.value] || { morning: false, evening: false };
                            setCurrentStaff({
                              ...currentStaff,
                              weeklySchedule: {
                                ...currentSchedule,
                                [day.value]: { ...daySchedule, evening: !daySchedule.evening }
                              }
                            });
                          }}
                          className={`transition-all ${
                            currentStaff.weeklySchedule?.[day.value]?.evening
                              ? 'bg-purple-600 hover:bg-purple-700' 
                              : 'hover:bg-purple-50 hover:border-purple-300'
                          }`}
                        >
                          Evening
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="bg-purple-50 rounded-lg p-3">
                  <p className="text-xs text-purple-700">
                    💡 Select shifts for each day. Staff will be available during selected shifts.
                  </p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleEditStaff}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p>Are you sure you want to delete {currentStaff?.name}? This action cannot be undone.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteStaff}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default Staff;