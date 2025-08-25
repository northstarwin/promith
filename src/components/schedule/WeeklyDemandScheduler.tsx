import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/components/ui/sonner';
import { Search, Users, Clock, Plus, Edit2, Trash2 } from 'lucide-react';
import { StaffMember } from '@/api/forecastScheduleService';
import { ForecastData } from '@/components/dashboard/ForecastCard';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend } from 'recharts';

// ============================================================================
// INTERFACES
// ============================================================================

export interface Schedule {
  time: string;
  task: string;
  type?: 'leave';
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  avatar: string;
  schedule: {
    [key: string]: Schedule | null;
  };
}

export interface Forecast {
  day: string;
  sales: string;
  hours: string;
  transactions: number;
  peakTime: string;
  notes: string;
  actual: number[];
  forecast: number[];
}

export interface ShiftEditInfo {
  employeeName: string;
  day: string;
  shift: Schedule;
}

export interface ShiftAddInfo {
  employeeName: string;
  day: string;
}

// ============================================================================
// PROPS INTERFACE
// ============================================================================

interface WeeklyDemandSchedulerProps {
  staffData: StaffMember[];
  forecastData?: ForecastData[];
  onShiftUpdate?: (employeeId: string, day: string, shift: Schedule | null) => void;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const convertStaffToEmployees = (staffData: StaffMember[]): Employee[] => {
  return staffData.map(staff => ({
    id: staff.id,
    name: staff.name,
    role: staff.role,
    avatar: `https://placehold.co/40x40/E2E8F0/4A5568?text=${staff.name.split(' ').map(n => n[0]).join('')}`,
    schedule: {
      Mon: null,
      Tue: null,
      Wed: null,
      Thu: null,
      Fri: null,
      Sat: null,
      Sun: null
    }
  }));
};

const convertForecastToWeekly = (forecastData?: ForecastData[]): Forecast[] => {
  if (!forecastData) {
    return [
      { day: 'Mon', sales: '$12,567', hours: '46 hs', transactions: 482, peakTime: '1:00 PM', notes: 'High traffic expected due to local event.', actual: [2, 3, 5, 8, 10, 12, 10, 8, 6, 4, 3, 2], forecast: [3, 4, 6, 7, 9, 11, 11, 9, 7, 5, 4, 3] },
      { day: 'Tue', sales: '$8,525', hours: '41 hs', transactions: 310, peakTime: '12:00 PM', notes: 'Standard day. Focus on upselling.', actual: [1, 2, 4, 6, 8, 10, 9, 7, 5, 3, 2, 1], forecast: [2, 3, 5, 7, 9, 9, 8, 6, 4, 3, 2, 2] },
      { day: 'Wed', sales: '$9,567', hours: '38 hs', transactions: 350, peakTime: '2:00 PM', notes: 'Stock delivery scheduled for 10 AM.', actual: [2, 3, 4, 5, 7, 9, 8, 6, 5, 4, 3, 2], forecast: [3, 4, 5, 6, 8, 8, 7, 6, 5, 4, 3, 3] },
      { day: 'Thu', sales: '$9,082', hours: '34 hs', transactions: 335, peakTime: '1:30 PM', notes: 'Quieter day, good for training new staff.', actual: [3, 4, 6, 8, 9, 8, 7, 6, 5, 4, 3, 2], forecast: [4, 5, 7, 7, 8, 9, 8, 7, 6, 5, 4, 3] },
      { day: 'Fri', sales: '$10,263', hours: '52 hs', transactions: 415, peakTime: '5:00 PM', notes: 'Evening rush expected to be busy.', actual: [2, 4, 6, 9, 11, 13, 12, 10, 8, 6, 5, 4], forecast: [3, 5, 7, 8, 10, 12, 13, 11, 9, 7, 6, 5] }
    ];
  }

  const dayMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  return forecastData.map(forecast => ({
    day: forecast.day.slice(0, 3),
    sales: `$${forecast.projectedRevenue.toLocaleString()}`,
    hours: `${Math.floor(forecast.customers / 10)} hs`,
    transactions: forecast.customers,
    peakTime: '12:00 PM',
    notes: `Expected ${forecast.customers} customers with ${Math.floor(forecast.customers / 10)} staff hours needed.`,
    actual: Array.from({ length: 12 }, () => Math.floor(Math.random() * 15)),
    forecast: Array.from({ length: 12 }, () => Math.floor(Math.random() * 15))
  }));
};

// ============================================================================
// COMPONENTS
// ============================================================================

const GlobalStyles = () => (
  <style>{`
    .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
    
    .nav-link-active { color: #2563eb; border-bottom: 2px solid #2563eb; font-weight: 600; }
    .nav-link { border-bottom: 2px solid transparent; }
  `}</style>
);

const ForecastCard = ({ data, onClick }: { data: Forecast; onClick: () => void }) => {
  // Convert data to format suitable for Recharts
  const chartData = Array.from({ length: 12 }, (_, i) => ({
    hour: i + 8,
    actual: data.actual[i] || 0,
    forecast: data.forecast[i] || 0
  }));

  return (
    <Card className="cursor-pointer hover:shadow-lg hover:border-blue-300 transition-all duration-300" onClick={onClick}>
      <CardContent className="p-4">
        <div className="flex justify-between items-center mb-2">
          <div>
            <p className="text-xl font-bold text-gray-800">{data.sales}</p>
            <p className="text-sm text-gray-500 font-medium">{data.hours}</p>
          </div>
          <p className="font-semibold text-gray-700">{data.day}</p>
        </div>
        <div className="h-24">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <Line 
                type="monotone" 
                dataKey="actual" 
                stroke="#1e40af" 
                strokeWidth={2} 
                dot={false}
              />
              <Line 
                type="monotone" 
                dataKey="forecast" 
                stroke="#db2777" 
                strokeWidth={2} 
                strokeDasharray="5 5"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

const DetailModal = ({ data, onClose }: { data: Forecast | null; onClose: () => void }) => {
  if (!data) return null;

  // Convert data to format suitable for Recharts
  const chartData = [
    '8am', '9am', '10am', '11am', '12pm', '1pm', 
    '2pm', '3pm', '4pm', '5pm', '6pm', '7pm'
  ].map((time, index) => ({
    time,
    actual: data.actual[index] || 0,
    forecast: data.forecast[index] || 0
  }));

  return (
    <motion.div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }} 
      onClick={onClose}
    >
      <motion.div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col" 
        initial={{ scale: 0.9, opacity: 0 }} 
        animate={{ scale: 1, opacity: 1 }} 
        exit={{ scale: 0.9, opacity: 0 }} 
        transition={{ duration: 0.3 }} 
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 flex-shrink-0">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-2xl font-bold text-gray-800">Details for {data.day}</h3>
              <p className="text-gray-600">In-depth performance and forecast analysis</p>
            </div>
            <Button variant="ghost" onClick={onClose} className="text-gray-500 hover:text-gray-800">
              <Plus className="w-6 h-6 rotate-45" />
            </Button>
          </div>
        </div>
        <div className="p-6 pt-0 overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 text-center">
            <Card className="bg-blue-50">
              <CardContent className="p-4">
                <p className="text-sm text-blue-800 font-semibold">Total Sales</p>
                <p className="text-2xl font-bold text-blue-900">{data.sales}</p>
              </CardContent>
            </Card>
            <Card className="bg-green-50">
              <CardContent className="p-4">
                <p className="text-sm text-green-800 font-semibold">Transactions</p>
                <p className="text-2xl font-bold text-green-900">{data.transactions}</p>
              </CardContent>
            </Card>
            <Card className="bg-yellow-50">
              <CardContent className="p-4">
                <p className="text-sm text-yellow-800 font-semibold">Peak Time</p>
                <p className="text-2xl font-bold text-yellow-900">{data.peakTime}</p>
              </CardContent>
            </Card>
          </div>
          <div className="h-64 mb-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="time" 
                  tick={{ fontSize: 12, fill: '#4b5563' }}
                />
                <YAxis 
                  tick={{ fontSize: 12, fill: '#4b5563' }}
                />
                <Legend />
                <Bar 
                  dataKey="actual" 
                  fill="rgba(59, 130, 246, 0.6)" 
                  name="Actual"
                />
                <Bar 
                  dataKey="forecast" 
                  fill="rgba(219, 39, 119, 0.4)" 
                  name="Forecast"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <Card className="bg-gray-100">
            <CardContent className="p-4">
              <p className="font-semibold text-gray-800">Staffing Notes</p>
              <p className="text-gray-600">{data.notes}</p>
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </motion.div>
  );
};

const ShiftEditModal = ({ editInfo, onSave, onClose }: { 
  editInfo: ShiftEditInfo | null; 
  onSave: (employeeName: string, day: string, newShift: Schedule | null) => void; 
  onClose: () => void; 
}) => {
  const [task, setTask] = useState('');
  const [time, setTime] = useState('');

  useEffect(() => {
    if (editInfo) {
      setTask(editInfo.shift.task);
      setTime(editInfo.shift.time);
    }
  }, [editInfo]);

  const handleSave = () => {
    if (editInfo) {
      onSave(editInfo.employeeName, editInfo.day, { ...editInfo.shift, task, time });
      onClose();
    }
  };

  if (!editInfo) return null;

  return (
    <motion.div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }} 
      onClick={onClose}
    >
      <motion.div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md flex flex-col" 
        initial={{ scale: 0.9, opacity: 0 }} 
        animate={{ scale: 1, opacity: 1 }} 
        exit={{ scale: 0.9, opacity: 0 }} 
        transition={{ duration: 0.3 }} 
        onClick={(e) => e.stopPropagation()}
      >
        <DialogHeader className="p-6 pb-0">
          <DialogTitle>Edit Shift</DialogTitle>
          <p className="text-gray-600">for {editInfo.employeeName} on {editInfo.day}</p>
        </DialogHeader>
        <div className="p-6 pt-4 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="time">Time</Label>
            <Input 
              id="time"
              value={time} 
              onChange={(e) => setTime(e.target.value)}
              placeholder="e.g., 9:00 - 5:00"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="task">Task</Label>
            <Select value={task} onValueChange={setTask}>
              <SelectTrigger>
                <SelectValue placeholder="Select task" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Floor staff">Floor staff</SelectItem>
                <SelectItem value="Kitchen">Kitchen</SelectItem>
                <SelectItem value="Bar">Bar</SelectItem>
                <SelectItem value="Management">Management</SelectItem>
                <SelectItem value="Cleaning">Cleaning</SelectItem>
                <SelectItem value="Prep work">Prep work</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter className="p-6 pt-0 flex justify-between">
          <Button 
            variant="destructive" 
            onClick={() => { 
              onSave(editInfo.employeeName, editInfo.day, null); 
              onClose(); 
            }}
          >
            Delete Shift
          </Button>
          <div className="space-x-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSave}>Save Changes</Button>
          </div>
        </DialogFooter>
      </motion.div>
    </motion.div>
  );
};

const ShiftAddForm = ({ addInfo, onSave, onClose }: { 
  addInfo: ShiftAddInfo | null; 
  onSave: (employeeName: string, day: string, newShift: Schedule) => void; 
  onClose: () => void; 
}) => {
  const [task, setTask] = useState('');
  const [time, setTime] = useState('');

  useEffect(() => {
    if (addInfo) {
      setTask('');
      setTime('');
    }
  }, [addInfo]);
  
  const handleSave = () => {
    if (time && task && addInfo) {
      onSave(addInfo.employeeName, addInfo.day, { time, task });
      onClose();
    }
  };

  if (!addInfo) return null;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="time">Time</Label>
        <Input 
          id="time"
          value={time} 
          onChange={(e) => setTime(e.target.value)}
          placeholder="e.g., 9:00 - 5:00"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="task">Task</Label>
        <Select value={task} onValueChange={setTask}>
          <SelectTrigger>
            <SelectValue placeholder="Select task" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Floor staff">Floor staff</SelectItem>
            <SelectItem value="Kitchen">Kitchen</SelectItem>
            <SelectItem value="Bar">Bar</SelectItem>
            <SelectItem value="Management">Management</SelectItem>
            <SelectItem value="Cleaning">Cleaning</SelectItem>
            <SelectItem value="Prep work">Prep work</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={handleSave}>Add Shift</Button>
      </DialogFooter>
    </div>
  );
};

const ShiftAddModal = ({ addInfo, onSave, onClose }: { 
  addInfo: ShiftAddInfo | null; 
  onSave: (employeeName: string, day: string, newShift: Schedule) => void; 
  onClose: () => void; 
}) => {
  const [task, setTask] = useState('');
  const [time, setTime] = useState('');

  useEffect(() => {
    if (addInfo) {
      setTask('');
      setTime('');
    }
  }, [addInfo]);
  
  const handleSave = () => {
    if (time && task && addInfo) {
      onSave(addInfo.employeeName, addInfo.day, { time, task });
      onClose();
    }
  };

  if (!addInfo) return null;

  return (
    <motion.div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }} 
      onClick={onClose}
    >
      <motion.div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md flex flex-col" 
        initial={{ scale: 0.9, opacity: 0 }} 
        animate={{ scale: 1, opacity: 1 }} 
        exit={{ scale: 0.9, opacity: 0 }} 
        transition={{ duration: 0.3 }} 
        onClick={(e) => e.stopPropagation()}
      >
        <DialogHeader className="p-6 pb-0">
          <DialogTitle>Add Shift</DialogTitle>
          <p className="text-gray-600">for {addInfo.employeeName} on {addInfo.day}</p>
        </DialogHeader>
        <div className="p-6 pt-4 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="time">Time</Label>
            <Input 
              id="time"
              value={time} 
              onChange={(e) => setTime(e.target.value)}
              placeholder="e.g., 9:00 - 5:00"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="task">Task</Label>
            <Select value={task} onValueChange={setTask}>
              <SelectTrigger>
                <SelectValue placeholder="Select task" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Floor staff">Floor staff</SelectItem>
                <SelectItem value="Kitchen">Kitchen</SelectItem>
                <SelectItem value="Bar">Bar</SelectItem>
                <SelectItem value="Management">Management</SelectItem>
                <SelectItem value="Cleaning">Cleaning</SelectItem>
                <SelectItem value="Prep work">Prep work</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter className="p-6 pt-0">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>Add Shift</Button>
        </DialogFooter>
      </motion.div>
    </motion.div>
  );
};

const ScheduleGrid = ({ employees, onShiftClick, onAddShiftClick }: { 
  employees: Employee[]; 
  onShiftClick: (employeeName: string, day: string, shift: Schedule) => void; 
  onAddShiftClick: (employeeName: string, day: string) => void; 
}) => (
  <section className="w-full min-w-0">
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
      <div className="relative w-full md:w-64">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
        <Input type="text" placeholder="Search..." className="pl-10" />
      </div>
      <div className="flex items-center gap-4">
        <Button variant="outline" className="flex items-center gap-2">
          <span>Metrics</span>
          <Clock className="w-4 h-4" />
        </Button>
        <Button className="bg-blue-100 text-blue-800 hover:bg-blue-200">
          View business insights
        </Button>
      </div>
    </div>
    
    <div className="overflow-x-auto custom-scrollbar w-full min-w-0">
      <div className="w-full">
  <div className="w-full grid grid-cols-[250px_repeat(7,minmax(0,1fr))] gap-2 pb-2 border-b-2 border-gray-200">
          <div className="font-semibold text-gray-700">Employee</div>
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => 
            <div key={day} className="font-semibold text-gray-700 text-center">{day}</div>
          )}
        </div>
        <div className="mt-2 w-full">
          {employees.map(employee => (
            <div key={employee.name} className="w-full grid grid-cols-[250px_repeat(7,minmax(0,1fr))] gap-2 mb-2 items-center">
              <div className="flex items-center gap-3 p-2">
                <img src={employee.avatar} alt={employee.name} className="w-10 h-10 rounded-full" />
                <div>
                  <p className="font-semibold text-gray-800">{employee.name}</p>
                  <p className="text-sm text-gray-600">{employee.role}</p>
                </div>
              </div>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => {
                const shift = employee.schedule[day];
                return (
                  <div key={day} className="h-full flex items-center justify-center">
                    {shift ? (
                      shift.type === 'leave' ? (
                        <div className="bg-red-100 text-red-800 border border-red-200 rounded-lg p-2 text-center h-full w-full flex items-center justify-center">
                          <p className="font-medium">{shift.task}</p>
                        </div>
                      ) : (
                        <Button
                          variant="ghost"
                          onClick={() => onShiftClick(employee.name, day, shift)}
                          className="bg-green-100 text-green-800 border border-green-200 rounded-lg p-2 text-center h-full w-full flex flex-col items-center justify-center hover:bg-green-200 hover:border-green-300"
                        >
                          <p className="font-semibold">{shift.time}</p>
                          <p className="text-sm">{shift.task}</p>
                        </Button>
                      )
                    ) : (
                      <Button
                        variant="ghost"
                        onClick={() => onAddShiftClick(employee.name, day)}
                        className="text-gray-400 hover:text-blue-600 hover:bg-gray-100 w-8 h-8 rounded-full flex items-center justify-center"
                      >
                        <Plus className="h-5 w-5" />
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const WeeklyDemandScheduler: React.FC<WeeklyDemandSchedulerProps> = ({ 
  staffData, 
  forecastData, 
  onShiftUpdate 
}) => {
  const [selectedForecast, setSelectedForecast] = useState<Forecast | null>(null);
  const [employeeSchedules, setEmployeeSchedules] = useState<Employee[]>([]);
  const [editingShift, setEditingShift] = useState<ShiftEditInfo | null>(null);
  const [addingShift, setAddingShift] = useState<ShiftAddInfo | null>(null);
  const [isScheduleVisible, setIsScheduleVisible] = useState(true);

  // Convert staff data to employee format
  useEffect(() => {
    const employees = convertStaffToEmployees(staffData);
    setEmployeeSchedules(employees);
  }, [staffData]);

  // Convert forecast data
  const weeklyForecastData = convertForecastToWeekly(forecastData);

  const handleShiftClick = (employeeName: string, day: string, shift: Schedule) => {
    setEditingShift({ employeeName, day, shift });
  };

  const handleAddShiftClick = (employeeName: string, day: string) => {
    setAddingShift({ employeeName, day });
  };

  const handleSaveShift = (employeeName: string, day: string, newShift: Schedule | null) => {
    setEmployeeSchedules(prevSchedules =>
      prevSchedules.map(emp => {
        if (emp.name === employeeName) {
          const newSchedule = { ...emp.schedule, [day]: newShift };
          
          // Call the callback if provided
          if (onShiftUpdate) {
            onShiftUpdate(emp.id, day, newShift);
          }
          
          return { ...emp, schedule: newSchedule };
        }
        return emp;
      })
    );

    // Show toast notification
    if (newShift) {
      toast.success(`Shift ${editingShift ? 'updated' : 'added'} for ${employeeName} on ${day}`);
    } else {
      toast.success(`Shift deleted for ${employeeName} on ${day}`);
    }
  };

  return (
    <>
      <GlobalStyles />
      <div className="space-y-6">
        {/* Weekly Demand Cards Container */}
        <Card className="shadow-lg border border-gray-200">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="text-2xl font-bold text-gray-800">Weekly Demand</CardTitle>
            {/* header actions removed */}
          </CardHeader>
          <CardContent className="p-4 md:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
              {weeklyForecastData.map((data, index) => (
                <ForecastCard 
                  key={index} 
                  data={data} 
                  onClick={() => setSelectedForecast(data)} 
                />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <AnimatePresence>
        {selectedForecast && (
          <DetailModal 
            data={selectedForecast} 
            onClose={() => setSelectedForecast(null)} 
          />
        )}
        {editingShift && (
          <ShiftEditModal 
            editInfo={editingShift} 
            onSave={handleSaveShift} 
            onClose={() => setEditingShift(null)} 
          />
        )}
        {addingShift && (
          <Dialog open={!!addingShift} onOpenChange={() => setAddingShift(null)}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add Shift</DialogTitle>
                <p className="text-gray-600">for {addingShift.employeeName} on {addingShift.day}</p>
              </DialogHeader>
              <ShiftAddForm 
                addInfo={addingShift} 
                onSave={handleSaveShift} 
                onClose={() => setAddingShift(null)} 
              />
            </DialogContent>
          </Dialog>
        )}

        {/* Inline Schedule Panel - visible by default and can be hidden */}
        {isScheduleVisible && (
          <Card className="mt-6 shadow-lg border border-gray-200">
            <CardHeader className="flex items-center justify-between">
              <CardTitle className="text-2xl font-bold text-gray-800">Staff Schedule</CardTitle>
            </CardHeader>
            <CardContent className="p-4 md:p-6">
              <div className="p-4">
                <div className="overflow-x-auto">
                  <ScheduleGrid 
                    employees={employeeSchedules} 
                    onShiftClick={(name, day, shift) => { setEditingShift({ employeeName: name, day, shift }); }} 
                    onAddShiftClick={(name, day) => { setAddingShift({ employeeName: name, day }); }} 
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </AnimatePresence>
    </>
  );
};

export default WeeklyDemandScheduler;
