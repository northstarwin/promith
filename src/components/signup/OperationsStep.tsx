import React, { useState, useEffect } from 'react';
import { Trash, Plus } from 'lucide-react';

// Helper Data & Initial State
const lunchTillOptions = ['<300', '300-600', '600-1000', '1000+'];
const dinnerTillOptions = ['<500', '500-1000', '1000-1500', '1500-2000', '2000+'];

interface StaffMember {
  id: number;
  name: string;
  count: number;
  category: 'Kitchen' | 'Front of House';
  isCustom: boolean;
}

interface Service {
  name: string;
  isActive: boolean;
  startTime: string;
  endTime: string;
  averageTill: string;
  staff: StaffMember[];
}

interface DaySchedule {
  dayName: string;
  openingTime: string;
  closingTime: string;
  services: Service[];
}

interface WeeklyHour {
  day: string;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

interface OperationsStepProps {
  weeklyHours: WeeklyHour[];
  schedule: DaySchedule[];
  isSubmitting: boolean;
  onWeeklyHoursChange: (index: number, field: keyof WeeklyHour, value: string | boolean) => void;
  onScheduleChange: (schedule: DaySchedule[]) => void;
  onNext: () => void;
  onPrev: () => void;
}

// Component for a single staff input field
const StaffInput: React.FC<{
  staffMember: StaffMember;
  onCountChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onNameChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onDelete: () => void;
  isCustom: boolean;
}> = ({ staffMember, onCountChange, onNameChange, onDelete, isCustom }) => (
  <div className="flex items-center justify-between mt-2 space-x-2">
    <input
      type="text"
      value={staffMember.name}
      onChange={onNameChange}
      readOnly={!isCustom}
      className={`flex-grow p-1 rounded-md text-sm ${
        isCustom ? 'bg-slate-100 border border-slate-300' : 'bg-transparent border-transparent text-slate-600'
      }`}
      placeholder="Role Name"
    />
    <input
      type="number"
      min="0"
      value={staffMember.count}
      onChange={onCountChange}
      className="w-16 p-1 text-center bg-slate-100 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-400"
    />
    {isCustom && (
      <button 
        onClick={onDelete} 
        className="p-1 text-slate-400 hover:text-red-500 transition-colors" 
        title="Delete Role"
      >
        <Trash className="h-4 w-4" />
      </button>
    )}
  </div>
);

// Component to edit a single service (Lunch or Dinner)
const ServiceEditor: React.FC<{
  service: Service;
  dayIndex: number;
  serviceIndex: number;
  schedule: DaySchedule[];
  setSchedule: React.Dispatch<React.SetStateAction<DaySchedule[]>>;
}> = ({ service, dayIndex, serviceIndex, schedule, setSchedule }) => {
  if (!service) return null;

  const handleServiceChange = (field: keyof Service, value: string | boolean) => {
    const newSchedule = [...schedule];
    (newSchedule[dayIndex].services[serviceIndex] as any)[field] = value;
    setSchedule(newSchedule);
  };
  
  const handleStaffCountChange = (staffId: number, newCount: number) => {
    const newSchedule = [...schedule];
    const staffList = newSchedule[dayIndex].services[serviceIndex].staff;
    const staffIndex = staffList.findIndex(s => s.id === staffId);
    if (staffIndex > -1) {
      staffList[staffIndex].count = newCount;
    }
    setSchedule(newSchedule);
  };
  
  const handleStaffNameChange = (staffId: number, newName: string) => {
    const newSchedule = [...schedule];
    const staffList = newSchedule[dayIndex].services[serviceIndex].staff;
    const staffIndex = staffList.findIndex(s => s.id === staffId);
    if (staffIndex > -1) {
      staffList[staffIndex].name = newName;
    }
    setSchedule(newSchedule);
  };

  const addStaffRole = (category: 'Kitchen' | 'Front of House') => {
    const newSchedule = [...schedule];
    const newRole: StaffMember = {
        id: Date.now(),
        name: '',
        count: 1,
        category: category,
        isCustom: true
    };
    newSchedule[dayIndex].services[serviceIndex].staff.push(newRole);
    setSchedule(newSchedule);
  };
  
  const deleteStaffRole = (staffIdToDelete: number) => {
    const newSchedule = [...schedule];
    const currentStaffList = newSchedule[dayIndex].services[serviceIndex].staff;
    newSchedule[dayIndex].services[serviceIndex].staff = currentStaffList.filter(
        staff => staff.id !== staffIdToDelete
    );
    setSchedule(newSchedule);
  };

  const tillOptions = service.name === 'Lunch' ? lunchTillOptions : dinnerTillOptions;
  const kitchenStaff = service.staff.filter(s => s.category === 'Kitchen');
  const fohStaff = service.staff.filter(s => s.category === 'Front of House');

  return (
    <div className={`p-4 rounded-lg mt-4 ${service.isActive ? 'bg-white' : 'bg-slate-100 opacity-60'}`}>
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <h4 className="font-semibold text-lg text-slate-800">{service.name} Service</h4>
        <label className="flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={service.isActive}
            onChange={(e) => handleServiceChange('isActive', e.target.checked)}
            className="sr-only peer"
          />
          <div className="relative w-11 h-6 bg-slate-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-600"></div>
        </label>
      </div>

      <div className={`transition-all duration-300 ease-in-out grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 ${!service.isActive ? 'max-h-0 overflow-hidden opacity-0' : 'max-h-full opacity-100'}`}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Service Hours</label>
            <div className="flex items-center space-x-2">
              <input 
                type="time" 
                value={service.startTime} 
                onChange={(e) => handleServiceChange('startTime', e.target.value)} 
                className="form-input w-full" 
              />
              <input 
                type="time" 
                value={service.endTime} 
                onChange={(e) => handleServiceChange('endTime', e.target.value)} 
                className="form-input w-full" 
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Average Till (£)</label>
            <select 
              value={service.averageTill} 
              onChange={(e) => handleServiceChange('averageTill', e.target.value)} 
              className="form-input w-full"
            >
              {tillOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-2">Staffing Levels</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
            <div>
              <h6 className="font-medium text-slate-700 mb-2">Kitchen Staff</h6>
              {kitchenStaff.map(staff => (
                <StaffInput 
                  key={staff.id} 
                  staffMember={staff} 
                  isCustom={staff.isCustom} 
                  onCountChange={e => handleStaffCountChange(staff.id, parseInt(e.target.value) || 0)}
                  onNameChange={e => handleStaffNameChange(staff.id, e.target.value)}
                  onDelete={() => deleteStaffRole(staff.id)}
                />
              ))}
              <button 
                onClick={() => addStaffRole('Kitchen')} 
                className="mt-2 flex items-center text-sm text-slate-600 hover:text-slate-800"
              >
                <Plus className="h-4 w-4 mr-1" /> Add Kitchen Role
              </button>
            </div>
            <div>
              <h6 className="font-medium text-slate-700 mb-2">Front of House</h6>
              {fohStaff.map(staff => (
                <StaffInput 
                  key={staff.id} 
                  staffMember={staff} 
                  isCustom={staff.isCustom} 
                  onCountChange={e => handleStaffCountChange(staff.id, parseInt(e.target.value) || 0)}
                  onNameChange={e => handleStaffNameChange(staff.id, e.target.value)}
                  onDelete={() => deleteStaffRole(staff.id)}
                />
              ))}
              <button 
                onClick={() => addStaffRole('Front of House')} 
                className="mt-2 flex items-center text-sm text-slate-600 hover:text-slate-800"
              >
                <Plus className="h-4 w-4 mr-1" /> Add Front of House Role
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Component for a single day's card
const DayCard: React.FC<{
  day: DaySchedule;
  dayIndex: number;
  schedule: DaySchedule[];
  setSchedule: React.Dispatch<React.SetStateAction<DaySchedule[]>>;
}> = ({ day, dayIndex, schedule, setSchedule }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  
  const handleDayChange = (field: keyof DaySchedule, value: string) => {
    const newSchedule = [...schedule];
    (newSchedule[dayIndex] as any)[field] = value;
    setSchedule(newSchedule);
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="card overflow-hidden transition-all duration-300 ease-in-out">
      <div className="p-6 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 pb-4 border-b border-slate-200">
          <div className="mb-2 sm:mb-0">
            <button
              type="button"
              onClick={toggleExpanded}
              className="text-2xl font-bold text-slate-800 hover:text-slate-600 transition-colors duration-200 flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md px-2 py-1"
            >
              {day.dayName}
              <svg
                className={`w-5 h-5 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
          <div className={`flex items-center space-x-2 transition-all duration-300 ${isExpanded ? 'opacity-100' : 'opacity-60'}`}>
            <label className="text-sm font-medium text-slate-700 whitespace-nowrap">Restaurant Hours:</label>
            <input 
              type="time" 
              value={day.openingTime} 
              onChange={(e) => handleDayChange('openingTime', e.target.value)} 
              className="form-input w-full" 
            />
            <span className="text-slate-500">-</span>
            <input 
              type="time" 
              value={day.closingTime} 
              onChange={(e) => handleDayChange('closingTime', e.target.value)} 
              className="form-input w-full" 
            />
          </div>
        </div>
      </div>

      <div className={`transition-all duration-500 ease-in-out overflow-hidden ${
        isExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'
      }`}>
        <div className="px-6 pb-6">
          {day.services.map((service, serviceIndex) => (
            <ServiceEditor 
              key={service.name} 
              service={service} 
              dayIndex={dayIndex} 
              serviceIndex={serviceIndex} 
              schedule={schedule} 
              setSchedule={setSchedule} 
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const OperationsStep: React.FC<OperationsStepProps> = ({
  weeklyHours,
  schedule,
  isSubmitting,
  onWeeklyHoursChange,
  onScheduleChange,
  onNext,
  onPrev,
}) => {
  const [localSchedule, setLocalSchedule] = useState<DaySchedule[]>(schedule);

  // Update parent when local schedule changes
  useEffect(() => {
    onScheduleChange(localSchedule);
  }, [localSchedule, onScheduleChange]);

  // Update weeklyHours when schedule changes
  useEffect(() => {
    const newWeeklyHours = localSchedule.map((day) => ({
      day: day.dayName,
      isOpen: day.services.some(service => service.isActive),
      openTime: day.openingTime,
      closeTime: day.closingTime,
    }));

    newWeeklyHours.forEach((hour, index) => {
      if (index < weeklyHours.length) {
        onWeeklyHoursChange(index, 'day', hour.day);
        onWeeklyHoursChange(index, 'isOpen', hour.isOpen);
        onWeeklyHoursChange(index, 'openTime', hour.openTime);
        onWeeklyHoursChange(index, 'closeTime', hour.closeTime);
      }
    });
  }, [localSchedule, weeklyHours.length, onWeeklyHoursChange]);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-3">
          Operating Hours & Staffing
        </h2>
        <p className="text-slate-500">Specify your restaurant's schedule, services, and required staff for each day.</p>
      </div>
      
      <div className="space-y-10">
        <div className="space-y-6">
          {localSchedule.map((day, index) => (
            <DayCard 
              key={day.dayName} 
              day={day} 
              dayIndex={index} 
              schedule={localSchedule} 
              setSchedule={setLocalSchedule} 
            />
          ))}
        </div>
      </div>

      <div className="mt-10 flex flex-col-reverse sm:flex-row sm:justify-between items-center gap-4">
        <button 
          type="button" 
          onClick={onPrev} 
          className="w-full sm:w-auto btn-secondary px-6 py-3"
        >
          Back
        </button>
        <button 
          type="button" 
          onClick={onNext} 
          disabled={isSubmitting} 
          className="w-full sm:w-auto btn-primary px-8 py-3"
        >
          <span className={`${isSubmitting ? 'hidden' : 'inline'}`}>Next Step</span>
          <span className={`${isSubmitting ? 'inline' : 'hidden'} flex items-center gap-2`}>
            <span className="loading-spinner"></span> Processing...
          </span>
        </button>
      </div>
    </div>
  );
};

export default OperationsStep;
