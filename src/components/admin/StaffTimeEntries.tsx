import logger from "@/components/utils/logger";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle, Edit, Coffee, Download, FileDown } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useStaffPIN } from "@/components/contexts/StaffPINContext";
import { getAllClockStatuses, updateClockStatus } from "@/api/clockStatusService";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/components/ui/sonner";

interface StaffMember {
  id: string | number;
  name: string;
  position: string;
  role: string;
  workStatus?: "clocked-in" | "clocked-out" | "on-break";
  clockInHistory?: {
    date: string;
    clockIn: string;
    clockOut?: string;
    breakStart?: string;
    breakEnd?: string;
  }[];
}

interface StaffTimeEntriesProps {
  staffData?: StaffMember[];
}

// Interface for time entry editor
interface TimeEntryEditorState {
  isOpen: boolean;
  staffId: string;
  staffName: string;
  date: string;
  clockIn: string | null;
  clockOut: string | null;
  breakStart: string | null;
  breakEnd: string | null;
}

const StaffTimeEntries = ({ staffData }: StaffTimeEntriesProps) => {
  // Initialize component logging
  logger.setComponent("StaffTimeEntries");
  logger.info("Component initialized", "StaffTimeEntries");
  const navigate = useNavigate();
  const { staffMembers } = useStaffPIN();
  const [activeTab, setActiveTab] = useState<"current" | "history" | "week" | "month">("current");
  const [clockedInStaff, setClockedInStaff] = useState<StaffMember[]>([]);
  const [recentTimeEntries, setRecentTimeEntries] = useState<{
    staffId: string | number;
    staffName: string;
    date: string;
    clockIn: string;
    clockOut?: string;
    breakStart?: string;
    breakEnd?: string;
    hoursWorked?: number;
  }[]>([]);

  // State for time entry editor
  const [editorState, setEditorState] = useState<TimeEntryEditorState>({
    isOpen: false,
    staffId: "",
    staffName: "",
    date: new Date().toISOString(),
    clockIn: null,
    clockOut: null,
    breakStart: null,
    breakEnd: null
  });

  // State for selected date range
  const [dateRange, setDateRange] = useState<{
    startDate: Date;
    endDate: Date;
  }>({
    startDate: (() => {
      // For week view: start of current week (Monday)
      const date = new Date();
      const day = date.getDay();
      const diff = date.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Sunday
      return new Date(date.setDate(diff));
    })(),
    endDate: (() => {
      // For week view: end of current week (Sunday)
      const date = new Date();
      const day = date.getDay();
      const diff = date.getDate() - day + (day === 0 ? 0 : 7); // Adjust for Sunday
      return new Date(date.setDate(diff));
    })()
  });

  // Use staffData from props or from context
  const actualStaffData = staffData || staffMembers;

  // Format ISO time to HH:MM
  const formatTime = (isoTime: string | null): string | null => {
    if (!isoTime) return null;

    const date = new Date(isoTime);
    return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  // Calculate hours worked between two times
  const calculateHoursWorked = (clockIn: string | null, clockOut: string | null, breakStart: string | null, breakEnd: string | null): number => {
    if (!clockIn || !clockOut) return 0;

    const startTime = new Date(clockIn).getTime();
    const endTime = new Date(clockOut).getTime();

    // Calculate total milliseconds worked
    let totalMs = endTime - startTime;

    // Subtract break time if applicable
    if (breakStart && breakEnd) {
      const breakStartTime = new Date(breakStart).getTime();
      const breakEndTime = new Date(breakEnd).getTime();

      if (breakEndTime > breakStartTime) {
        totalMs -= (breakEndTime - breakStartTime);
      }
    }

    // Convert to hours and round to 1 decimal place
    return parseFloat((totalMs / (1000 * 60 * 60)).toFixed(1));
  };

  // Format hours worked for display (show minutes if less than 1 hour)
  const formatHoursWorked = (hours: number | undefined): string => {
    if (hours === undefined) return "—";

    if (hours < 1) {
      // Convert to minutes
      const minutes = Math.round(hours * 60);
      return `${minutes}m`;
    } else {
      // Show hours with 1 decimal place
      return `${hours.toFixed(1)}h`;
    }
  };

  // Set date range for week view
  const setWeekRange = (date: Date = new Date()) => {
    const currentDate = new Date(date);
    const day = currentDate.getDay();
    const diff = currentDate.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Sunday

    const startDate = new Date(currentDate);
    startDate.setDate(diff);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);
    endDate.setHours(23, 59, 59, 999);

    setDateRange({ startDate, endDate });
    return { startDate, endDate };
  };

  // Set date range for month view
  const setMonthRange = (date: Date = new Date()) => {
    const currentDate = new Date(date);

    const startDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    endDate.setHours(23, 59, 59, 999);

    setDateRange({ startDate, endDate });
    return { startDate, endDate };
  };

  // Get entries for the selected date range
  const getEntriesForDateRange = (startDate: Date, endDate: Date) => {
    const allClockStatuses = getAllClockStatuses();
    const entries = [];

    // Get all staff IDs with clock data
    const staffIds = Object.keys(allClockStatuses);

    for (const staffId of staffIds) {
      const status = allClockStatuses[staffId];
      const staff = actualStaffData.find(s => s.id === staffId);

      if (staff && status.lastClockIn) {
        const clockInDate = new Date(status.lastClockIn);

        // Check if the entry is within the date range
        if (clockInDate >= startDate && clockInDate <= endDate) {
          const entryDate = clockInDate.toISOString().split('T')[0];

          const clockIn = formatTime(status.lastClockIn) || 'Unknown';
          const clockOut = formatTime(status.lastClockOut);
          const breakStart = formatTime(status.breakStart);
          const breakEnd = formatTime(status.breakEnd);

          // Calculate hours worked
          const hoursWorked = calculateHoursWorked(
            status.lastClockIn,
            status.lastClockOut,
            status.breakStart,
            status.breakEnd
          );

          entries.push({
            staffId: staff.id,
            staffName: staff.name,
            date: entryDate,
            clockIn,
            clockOut,
            breakStart,
            breakEnd,
            hoursWorked
          });
        }
      }
    }

    // Sort by date (newest first)
    entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return entries;
  };

  // Calculate summary of hours by staff member
  const calculateHoursSummary = (entries: any[]) => {
    const summary = {};

    entries.forEach(entry => {
      const staffId = entry.staffId.toString();

      if (!summary[staffId]) {
        summary[staffId] = {
          staffId,
          staffName: entry.staffName,
          totalHours: 0,
          entries: []
        };
      }

      summary[staffId].totalHours += entry.hoursWorked || 0;
      summary[staffId].entries.push(entry);
    });

    // Convert to array and sort by staff name
    return Object.values(summary).sort((a: any, b: any) =>
      a.staffName.localeCompare(b.staffName)
    );
  };

  // Handle tab change
  const handleTabChange = (value: "current" | "history" | "week" | "month") => {
    setActiveTab(value);

    if (value === "week") {
      const { startDate, endDate } = setWeekRange();
      const entries = getEntriesForDateRange(startDate, endDate);
      setRecentTimeEntries(entries);
    } else if (value === "month") {
      const { startDate, endDate } = setMonthRange();
      const entries = getEntriesForDateRange(startDate, endDate);
      setRecentTimeEntries(entries);
    }
  };

  // State for export dialog
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);
  const [exportPeriod, setExportPeriod] = useState<"week" | "month">("week");

  // Export time entries to CSV file
  const exportTimeEntries = () => {
    try {
      // Get staff summary data
      const staffSummary = calculateHoursSummary(recentTimeEntries);

      // Create CSV content
      let csvContent = "data:text/csv;charset=utf-8,";

      // Add staff summary header
      csvContent += "Staff Summary\r\n";
      csvContent += "Name,Role,Total Hours\r\n";

      // Add staff summary data
      staffSummary.forEach((staff: any) => {
        csvContent += `${staff.staffName},${staff.position || "Staff"},${formatHoursWorked(staff.totalHours).replace('h', '')}\r\n`;
      });

      // Add empty line
      csvContent += "\r\n";

      // Add time entries header
      csvContent += "Time Entries\r\n";
      csvContent += "Staff Name,Date,Clock In,Clock Out,Break Start,Break End,Hours Worked\r\n";

      // Create CSV rows
      recentTimeEntries.forEach(entry => {
        const date = new Date(entry.date).toLocaleDateString();
        const breakStart = entry.breakStart || '';
        const breakEnd = entry.breakEnd || '';
        const clockOut = entry.clockOut || '';
        const hoursWorked = entry.hoursWorked !== undefined ? entry.hoursWorked.toFixed(2) : '0';

        csvContent += `"${entry.staffName}","${date}","${entry.clockIn}","${clockOut}","${breakStart}","${breakEnd}","${hoursWorked}"\r\n`;
      });

      // Create download link
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `staff-time-entries-${exportPeriod === "week" ? "weekly" : "monthly"}-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);

      // Trigger download
      link.click();
      document.body.removeChild(link);

      setIsExportDialogOpen(false);
      toast.success("Time entries exported successfully");
    } catch (error) {
      logger.logError(error, "time entries export", "StaffTimeEntries");
      toast.error("Failed to export time entries");
    }
  };

  // Get currently clocked in staff and recent time entries
  useEffect(() => {
    if (actualStaffData && actualStaffData.length > 0) {
      // Get all clock statuses from our service
      const allClockStatuses = getAllClockStatuses();
      const today = new Date().toISOString().split('T')[0];

      // Filter staff who are clocked in
      const clockedIn = actualStaffData
        .filter(staff => {
          const status = allClockStatuses[staff.id as string];
          return status && (status.status === 'clocked_in' || status.status === 'on_break');
        })
        .map(staff => {
          const status = allClockStatuses[staff.id as string];
          const formattedClockIn = formatTime(status.lastClockIn);

          const workStatus: "clocked-in" | "clocked-out" | "on-break" =
            status.status === 'on_break' ? 'on-break' : 'clocked-in';

          // Create a new history entry
          const newHistoryEntry = {
            date: today,
            clockIn: formattedClockIn || 'Unknown',
            breakStart: formatTime(status.breakStart),
            breakEnd: formatTime(status.breakEnd)
          };

          // Create a new staff object with the updated properties
          const updatedStaff = {
            ...staff,
            workStatus,
            clockInHistory: staff.clockInHistory ?
              [...staff.clockInHistory, newHistoryEntry] :
              [newHistoryEntry]
          } as StaffMember;

          return updatedStaff;
        });

      setClockedInStaff(clockedIn);

      // Generate time entries from actual clock data
      const timeEntries = [];

      // Get all staff IDs with clock data
      const staffIds = Object.keys(allClockStatuses);

      for (const staffId of staffIds) {
        const status = allClockStatuses[staffId];
        const staff = actualStaffData.find(s => s.id === staffId);

        if (staff && status.lastClockIn) {
          const clockInDate = new Date(status.lastClockIn);
          const entryDate = clockInDate.toISOString().split('T')[0];

          const clockIn = formatTime(status.lastClockIn) || 'Unknown';
          const clockOut = formatTime(status.lastClockOut);
          const breakStart = formatTime(status.breakStart);
          const breakEnd = formatTime(status.breakEnd);

          // Calculate hours worked
          const hoursWorked = calculateHoursWorked(
            status.lastClockIn,
            status.lastClockOut,
            status.breakStart,
            status.breakEnd
          );

          timeEntries.push({
            staffId: staff.id,
            staffName: staff.name,
            date: entryDate,
            clockIn,
            clockOut,
            breakStart,
            breakEnd,
            hoursWorked
          });
        }
      }

      // If we don't have enough real entries, add some mock data
      if (timeEntries.length < 5) {
        const pastDays = 7;

        for (let i = 0; i < pastDays; i++) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const entryDate = date.toISOString().split('T')[0];

          // Add 1-2 entries per day
          const entriesPerDay = Math.floor(Math.random() * 2) + 1;

          for (let j = 0; j < entriesPerDay; j++) {
            const randomStaffIndex = Math.floor(Math.random() * actualStaffData.length);
            const staff = actualStaffData[randomStaffIndex];

            // Random clock in time (8am - 12pm)
            const clockInHour = Math.floor(Math.random() * 4) + 8;
            const clockInMinute = Math.floor(Math.random() * 60);
            const clockIn = `${clockInHour.toString().padStart(2, '0')}:${clockInMinute.toString().padStart(2, '0')}`;

            // Random shift length (4-8 hours)
            const shiftLength = Math.floor(Math.random() * 4) + 4;
            const clockOutHour = Math.min(clockInHour + shiftLength, 23);
            const clockOutMinute = Math.floor(Math.random() * 60);
            const clockOut = `${clockOutHour.toString().padStart(2, '0')}:${clockOutMinute.toString().padStart(2, '0')}`;

            // Random break time (30-60 minutes)
            const breakLength = Math.floor(Math.random() * 30) + 30;
            const breakStartHour = clockInHour + 2;
            const breakStartMinute = Math.floor(Math.random() * 60);
            const breakStart = `${breakStartHour.toString().padStart(2, '0')}:${breakStartMinute.toString().padStart(2, '0')}`;
            const breakEndHour = breakStartHour;
            const breakEndMinute = (breakStartMinute + breakLength) % 60;
            const breakEnd = `${breakEndHour.toString().padStart(2, '0')}:${breakEndMinute.toString().padStart(2, '0')}`;

            // Calculate hours worked
            const hoursWorked = shiftLength - (breakLength / 60);

            timeEntries.push({
              staffId: staff.id,
              staffName: staff.name,
              date: entryDate,
              clockIn,
              clockOut,
              breakStart,
              breakEnd,
              hoursWorked: parseFloat(hoursWorked.toFixed(1))
            });
          }
        }
      }

      // Sort by date (newest first)
      timeEntries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      setRecentTimeEntries(timeEntries);
    }
  }, [actualStaffData]);

  // Handle opening the time entry editor
  const handleEditTimeEntry = (entry: any) => {
    // Convert HH:MM format to ISO string for the editor
    const dateObj = new Date(entry.date);
    const toISOTime = (timeStr: string | undefined | null) => {
      if (!timeStr) return null;

      const [hours, minutes] = timeStr.split(':').map(Number);
      const date = new Date(dateObj);
      date.setHours(hours, minutes, 0, 0);

      return date.toISOString();
    };

    setEditorState({
      isOpen: true,
      staffId: entry.staffId.toString(),
      staffName: entry.staffName,
      date: entry.date,
      clockIn: toISOTime(entry.clockIn),
      clockOut: toISOTime(entry.clockOut),
      breakStart: toISOTime(entry.breakStart),
      breakEnd: toISOTime(entry.breakEnd)
    });
  };

  // Handle saving time entry changes
  const handleSaveTimeEntry = () => {
    try {
      // Determine the current status based on the times
      let status: 'clocked_in' | 'clocked_out' | 'on_break' = 'clocked_out';

      if (editorState.clockIn && !editorState.clockOut) {
        status = 'clocked_in';
      } else if (editorState.clockIn && editorState.breakStart && !editorState.breakEnd) {
        status = 'on_break';
      }

      // Update the clock status
      updateClockStatus(editorState.staffId, {
        status,
        lastClockIn: editorState.clockIn,
        lastClockOut: editorState.clockOut,
        breakStart: editorState.breakStart,
        breakEnd: editorState.breakEnd
      });

      toast.success("Time entry updated successfully");

      // Refresh the data
      const updatedTimeEntries = [...recentTimeEntries];

      // Find and update the entry in our local state
      const entryIndex = updatedTimeEntries.findIndex(
        entry => entry.staffId.toString() === editorState.staffId && entry.date === editorState.date
      );

      if (entryIndex >= 0) {
        updatedTimeEntries[entryIndex] = {
          ...updatedTimeEntries[entryIndex],
          clockIn: formatTime(editorState.clockIn) || 'Unknown',
          clockOut: formatTime(editorState.clockOut),
          breakStart: formatTime(editorState.breakStart),
          breakEnd: formatTime(editorState.breakEnd),
          hoursWorked: calculateHoursWorked(
            editorState.clockIn,
            editorState.clockOut,
            editorState.breakStart,
            editorState.breakEnd
          )
        };

        setRecentTimeEntries(updatedTimeEntries);
      }

      // Close the editor
      setEditorState(prev => ({ ...prev, isOpen: false }));
    } catch (error) {
      logger.logError(error, "time entry update", "StaffTimeEntries");
      toast.error("Failed to update time entry");
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-medium">Staff Time Entries</CardTitle>
        <Button variant="outline" size="sm" onClick={() => setIsExportDialogOpen(true)}>
          <Download className="h-4 w-4 mr-2" /> Export
        </Button>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(value: "current" | "history" | "week" | "month") => handleTabChange(value)}>
          <TabsList className="grid w-full grid-cols-4 mb-4">
            <TabsTrigger value="current">Currently Working</TabsTrigger>
            <TabsTrigger value="history">Recent History</TabsTrigger>
            <TabsTrigger value="week">This Week</TabsTrigger>
            <TabsTrigger value="month">This Month</TabsTrigger>
          </TabsList>

          <TabsContent value="current">
            {clockedInStaff.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                No staff members are currently clocked in
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Staff</TableHead>
                    <TableHead>Position</TableHead>
                    <TableHead>Clock In</TableHead>
                    <TableHead>Break</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {clockedInStaff.map((staff) => {
                    const latestEntry = staff.clockInHistory?.[staff.clockInHistory.length - 1];
                    return (
                      <TableRow key={staff.id}>
                        <TableCell className="font-medium">{staff.name}</TableCell>
                        <TableCell>{staff.position}</TableCell>
                        <TableCell>{latestEntry?.clockIn || "N/A"}</TableCell>
                        <TableCell>
                          {latestEntry?.breakStart && !latestEntry?.breakEnd ? (
                            <Badge variant="outline" className="bg-yellow-50 text-yellow-700 hover:bg-yellow-50">
                              <Coffee className="h-3 w-3 mr-1" /> On Break
                            </Badge>
                          ) : latestEntry?.breakStart && latestEntry?.breakEnd ? (
                            <span className="text-sm text-muted-foreground">
                              {latestEntry.breakStart} - {latestEntry.breakEnd}
                            </span>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {staff.workStatus === 'on-break' ? (
                            <Badge variant="outline" className="bg-yellow-50 text-yellow-700 hover:bg-yellow-50">
                              <Coffee className="h-3 w-3 mr-1" /> On Break
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-accent/20 text-accent hover:bg-accent/20">
                              <CheckCircle className="h-3 w-3 mr-1" /> Working
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </TabsContent>

          <TabsContent value="history">
            <div className="flex justify-end mb-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsExportDialogOpen(true)}
                className="flex items-center gap-1"
              >
                <FileDown className="h-4 w-4" />
                Export to CSV
              </Button>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Staff</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Clock In</TableHead>
                  <TableHead>Clock Out</TableHead>
                  <TableHead>Break</TableHead>
                  <TableHead>Hours</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentTimeEntries.slice(0, 5).map((entry, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{entry.staffName}</TableCell>
                    <TableCell>{new Date(entry.date).toLocaleDateString()}</TableCell>
                    <TableCell>{entry.clockIn}</TableCell>
                    <TableCell>
                      {entry.clockOut || (
                        <Badge variant="outline" className="bg-primary/20 text-primary hover:bg-primary/20">
                          Active
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {entry.breakStart && entry.breakEnd ? (
                        <span className="text-sm">
                          {entry.breakStart} - {entry.breakEnd}
                        </span>
                      ) : entry.breakStart ? (
                        <Badge variant="outline" className="bg-yellow-50 text-yellow-700 hover:bg-yellow-50">
                          <Coffee className="h-3 w-3 mr-1" /> On Break
                        </Badge>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell>
                      {formatHoursWorked(entry.hoursWorked)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditTimeEntry(entry)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabsContent>

          <TabsContent value="week">
            <div className="flex justify-between items-center mb-4">
              <div className="text-sm text-muted-foreground">
                {dateRange.startDate.toLocaleDateString()} - {dateRange.endDate.toLocaleDateString()}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const entries = getEntriesForDateRange(dateRange.startDate, dateRange.endDate);
                  setRecentTimeEntries(entries);
                  setExportPeriod("week");
                  setIsExportDialogOpen(true);
                }}
                className="flex items-center gap-1"
              >
                <FileDown className="h-4 w-4" />
                Export to CSV
              </Button>
            </div>

            {/* Weekly Summary */}
            <Card className="mb-4">
              <CardHeader className="py-2">
                <CardTitle className="text-sm font-medium">Weekly Hours Summary</CardTitle>
              </CardHeader>
              <CardContent className="py-2">
                <div className="space-y-2">
                  {calculateHoursSummary(recentTimeEntries).map((staffSummary: any) => (
                    <div key={staffSummary.staffId} className="flex justify-between items-center">
                      <div className="font-medium">{staffSummary.staffName}</div>
                      <div className="font-medium">{formatHoursWorked(staffSummary.totalHours)}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Weekly Time Entries */}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Staff</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Clock In</TableHead>
                  <TableHead>Clock Out</TableHead>
                  <TableHead>Break</TableHead>
                  <TableHead>Hours</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentTimeEntries.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">
                      No time entries found for this week
                    </TableCell>
                  </TableRow>
                ) : (
                  recentTimeEntries.map((entry, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{entry.staffName}</TableCell>
                      <TableCell>{new Date(entry.date).toLocaleDateString()}</TableCell>
                      <TableCell>{entry.clockIn}</TableCell>
                      <TableCell>
                        {entry.clockOut || (
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 hover:bg-blue-50">
                            Active
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {entry.breakStart && entry.breakEnd ? (
                          <span className="text-sm">
                            {entry.breakStart} - {entry.breakEnd}
                          </span>
                        ) : entry.breakStart ? (
                          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 hover:bg-yellow-50">
                            <Coffee className="h-3 w-3 mr-1" /> On Break
                          </Badge>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                      <TableCell>
                        {formatHoursWorked(entry.hoursWorked)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditTimeEntry(entry)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TabsContent>

          <TabsContent value="month">
            <div className="flex justify-between items-center mb-4">
              <div className="text-sm text-muted-foreground">
                {dateRange.startDate.toLocaleDateString()} - {dateRange.endDate.toLocaleDateString()}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const entries = getEntriesForDateRange(dateRange.startDate, dateRange.endDate);
                  setRecentTimeEntries(entries);
                  setExportPeriod("month");
                  setIsExportDialogOpen(true);
                }}
                className="flex items-center gap-1"
              >
                <FileDown className="h-4 w-4" />
                Export to CSV
              </Button>
            </div>

            {/* Monthly Summary */}
            <Card className="mb-4">
              <CardHeader className="py-2">
                <CardTitle className="text-sm font-medium">Monthly Hours Summary</CardTitle>
              </CardHeader>
              <CardContent className="py-2">
                <div className="space-y-2">
                  {calculateHoursSummary(recentTimeEntries).map((staffSummary: any) => (
                    <div key={staffSummary.staffId} className="flex justify-between items-center">
                      <div className="font-medium">{staffSummary.staffName}</div>
                      <div className="font-medium">{formatHoursWorked(staffSummary.totalHours)}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Monthly Time Entries */}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Staff</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Clock In</TableHead>
                  <TableHead>Clock Out</TableHead>
                  <TableHead>Break</TableHead>
                  <TableHead>Hours</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentTimeEntries.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">
                      No time entries found for this month
                    </TableCell>
                  </TableRow>
                ) : (
                  recentTimeEntries.map((entry, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{entry.staffName}</TableCell>
                      <TableCell>{new Date(entry.date).toLocaleDateString()}</TableCell>
                      <TableCell>{entry.clockIn}</TableCell>
                      <TableCell>
                        {entry.clockOut || (
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 hover:bg-blue-50">
                            Active
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {entry.breakStart && entry.breakEnd ? (
                          <span className="text-sm">
                            {entry.breakStart} - {entry.breakEnd}
                          </span>
                        ) : entry.breakStart ? (
                          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 hover:bg-yellow-50">
                            <Coffee className="h-3 w-3 mr-1" /> On Break
                          </Badge>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                      <TableCell>
                        {formatHoursWorked(entry.hoursWorked)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditTimeEntry(entry)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TabsContent>
        </Tabs>

        <Button
          variant="outline"
          className="w-full mt-4"
          onClick={() => navigate('/admin/staff')}
        >
          Manage Staff Time <ArrowRight className="ml-2 h-4 w-4" />
        </Button>

        {/* Time Entry Editor Dialog */}
        <Dialog open={editorState.isOpen} onOpenChange={(open) => setEditorState(prev => ({ ...prev, isOpen: open }))}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Edit Time Entry for {editorState.staffName}</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="date" className="text-right">
                  Date
                </Label>
                <Input
                  id="date"
                  value={editorState.date ? new Date(editorState.date).toLocaleDateString() : ''}
                  className="col-span-3"
                  disabled
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="clockIn" className="text-right">
                  Clock In
                </Label>
                <Input
                  id="clockIn"
                  type="time"
                  value={editorState.clockIn ? formatTime(editorState.clockIn) || '' : ''}
                  onChange={(e) => {
                    const timeStr = e.target.value;
                    if (timeStr) {
                      const [hours, minutes] = timeStr.split(':').map(Number);
                      const date = new Date(editorState.date);
                      date.setHours(hours, minutes, 0, 0);
                      setEditorState(prev => ({ ...prev, clockIn: date.toISOString() }));
                    } else {
                      setEditorState(prev => ({ ...prev, clockIn: null }));
                    }
                  }}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="clockOut" className="text-right">
                  Clock Out
                </Label>
                <Input
                  id="clockOut"
                  type="time"
                  value={editorState.clockOut ? formatTime(editorState.clockOut) || '' : ''}
                  onChange={(e) => {
                    const timeStr = e.target.value;
                    if (timeStr) {
                      const [hours, minutes] = timeStr.split(':').map(Number);
                      const date = new Date(editorState.date);
                      date.setHours(hours, minutes, 0, 0);
                      setEditorState(prev => ({ ...prev, clockOut: date.toISOString() }));
                    } else {
                      setEditorState(prev => ({ ...prev, clockOut: null }));
                    }
                  }}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="breakStart" className="text-right">
                  Break Start
                </Label>
                <Input
                  id="breakStart"
                  type="time"
                  value={editorState.breakStart ? formatTime(editorState.breakStart) || '' : ''}
                  onChange={(e) => {
                    const timeStr = e.target.value;
                    if (timeStr) {
                      const [hours, minutes] = timeStr.split(':').map(Number);
                      const date = new Date(editorState.date);
                      date.setHours(hours, minutes, 0, 0);
                      setEditorState(prev => ({ ...prev, breakStart: date.toISOString() }));
                    } else {
                      setEditorState(prev => ({ ...prev, breakStart: null }));
                    }
                  }}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="breakEnd" className="text-right">
                  Break End
                </Label>
                <Input
                  id="breakEnd"
                  type="time"
                  value={editorState.breakEnd ? formatTime(editorState.breakEnd) || '' : ''}
                  onChange={(e) => {
                    const timeStr = e.target.value;
                    if (timeStr) {
                      const [hours, minutes] = timeStr.split(':').map(Number);
                      const date = new Date(editorState.date);
                      date.setHours(hours, minutes, 0, 0);
                      setEditorState(prev => ({ ...prev, breakEnd: date.toISOString() }));
                    } else {
                      setEditorState(prev => ({ ...prev, breakEnd: null }));
                    }
                  }}
                  className="col-span-3"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditorState(prev => ({ ...prev, isOpen: false }))}>
                Cancel
              </Button>
              <Button onClick={handleSaveTimeEntry}>Save changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Export Dialog */}
        <Dialog open={isExportDialogOpen} onOpenChange={setIsExportDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Export Time Entries</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="export-period" className="text-right col-span-1">
                  Period
                </Label>
                <Select
                  value={exportPeriod}
                  onValueChange={(value: "week" | "month") => setExportPeriod(value)}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select period" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="week">Weekly Report</SelectItem>
                    <SelectItem value="month">Monthly Report</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsExportDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={exportTimeEntries}>
                <Download className="h-4 w-4 mr-2" /> Export
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default StaffTimeEntries;
