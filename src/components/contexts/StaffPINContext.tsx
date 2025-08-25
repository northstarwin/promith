import logger from "@/components/utils/logger";
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { toast } from "@/components/ui/sonner";
import { fetchCSV } from "@/components/utils/csvParser";
import { getClockStatus } from "@/api/clockStatusService";
import { checkBackendConnectivity, userApi } from "@/api/apiService";

// Define staff types
export type StaffWorkStatus = 'clocked-out' | 'clocked-in' | 'on-break';
export type StaffRole = 'admin' | 'manager' | 'staff' | 'waiter' | 'chef' | 'hostess' | 'bartender';

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  position: string;
  pin: string;
  workStatus: StaffWorkStatus;
  email: string;
  phone: string;
  status: "active" | "inactive" | "on-leave";
  hireDate: string;
  performance: number;
  metrics?: {
    sales: number;
    tablesTurned: number;
    customerRating: number;
  };
  avatar?: string;
  currentShift?: {
    clockInTime: string;
    breakStartTime?: string;
    breakEndTime?: string;
    clockOutTime?: string;
  };
  timeLog?: {
    date: string;
    hoursWorked: number;
    breakTime: number;
  }[];
  accessLevel: 'full' | 'limited'; // full = admin/manager, limited = staff
}

// Define context type
interface StaffPINContextType {
  activeStaff: StaffMember | null;
  staffMembers: StaffMember[];
  verifyPIN: (pin: string) => Promise<boolean>;
  clockIn: (staffId: string) => void;
  clockOut: (staffId: string) => void;
  startBreak: (staffId: string) => void;
  endBreak: (staffId: string) => void;
  updateStaffPIN: (staffId: string, pin: string) => void;
  getStaffById: (staffId: string) => StaffMember | undefined;
  logoutStaff: () => void;
  getActiveStaffMembers: () => StaffMember[];
}

// Mock staff data with PINs
const MOCK_STAFF_MEMBERS: StaffMember[] = [
  {
    id: "1",
    name: "Michael Rodriguez",
    role: "waiter",
    position: "Head Waiter",
    pin: "1234",
    workStatus: "clocked-out",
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
    accessLevel: "limited"
  },
  {
    id: "2",
    name: "Jennifer Smith",
    role: "waiter",
    position: "Waiter",
    pin: "2345",
    workStatus: "clocked-out",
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
    accessLevel: "limited"
  },
  {
    id: "3",
    name: "David Chen",
    role: "waiter",
    position: "Waiter",
    pin: "3456",
    workStatus: "clocked-out",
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
    accessLevel: "limited"
  },
  {
    id: "4",
    name: "Maria Lopez",
    role: "chef",
    position: "Head Chef",
    pin: "4567",
    workStatus: "clocked-out",
    email: "maria.l@restaurant.com",
    phone: "(555) 456-7890",
    status: "active",
    hireDate: "2021-11-05",
    performance: 88,
    accessLevel: "limited"
  },
  {
    id: "5",
    name: "Robert Johnson",
    role: "manager",
    position: "Floor Manager",
    pin: "5678",
    workStatus: "clocked-out",
    email: "robert.j@restaurant.com",
    phone: "(555) 567-8901",
    status: "active",
    hireDate: "2021-06-15",
    performance: 95,
    accessLevel: "full"
  },
  {
    id: "6",
    name: "Admin User",
    role: "admin",
    position: "Restaurant Owner",
    pin: "0000",
    workStatus: "clocked-out",
    email: "admin@restaurant.com",
    phone: "(555) 123-0000",
    status: "active",
    hireDate: "2020-01-01",
    performance: 100,
    accessLevel: "full"
  }
];

// Create context with default values
const StaffPINContext = createContext<StaffPINContextType>({
  activeStaff: null,
  staffMembers: [],
  verifyPIN: async () => false,
  clockIn: () => {},
  clockOut: () => {},
  startBreak: () => {},
  endBreak: () => {},
  updateStaffPIN: () => {},
  getStaffById: () => undefined,
  logoutStaff: () => {},
  getActiveStaffMembers: () => [],
});

interface StaffPINProviderProps {
  children: ReactNode;
}

export const StaffPINProvider = ({ children }: StaffPINProviderProps) => {
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [activeStaff, setActiveStaff] = useState<StaffMember | null>(null);

  // Mock staff data for direct access mode
  useEffect(() => {
    const mockStaff: StaffMember[] = [
      {
        id: '1',
        name: 'Admin User',
        role: 'admin',
        position: 'admin',
        pin: '1234',
        workStatus: 'clocked-in',
        email: 'admin@restaurant.com',
        phone: '+1234567890',
        status: 'active',
        hireDate: new Date().toISOString(),
        performance: 95,
        accessLevel: 'full'
      }
    ];

    logger.debug('Setting up mock staff members', 'StaffPINContext', {
      staffCount: mockStaff.length
    });

    setStaffMembers(mockStaff);
  }, []);

  // Note: We no longer save staff data to localStorage since it comes from AuthContext

  // Save active staff to localStorage whenever it changes
  useEffect(() => {
    if (activeStaff) {
      localStorage.setItem('activeStaff', JSON.stringify(activeStaff));

      // Also update the staff member in the staffMembers array to keep it in sync
      setStaffMembers(prev =>
        prev.map(staff => staff.id === activeStaff.id ? activeStaff : staff)
      );
    } else {
      localStorage.removeItem('activeStaff');
    }
  }, [activeStaff]);

  // Verify staff PIN - simplified for direct access mode
  const verifyPIN = async (pin: string): Promise<boolean> => {
    logger.debug('PIN verification attempt', 'StaffPINContext', { pin: '****' });

    // Simple PIN verification against mock staff
    const staff = staffMembers.find(s => s.pin === pin);
    
    if (staff) {
      logger.debug('PIN verification success', 'StaffPINContext', {
        staffName: staff.name,
        method: 'local_mock'
      });

      setActiveStaff(staff);
      toast.success(`Welcome, ${staff.name}!`);
      return true;
    } else {
      logger.debug('PIN verification failure', 'StaffPINContext', {
        reason: 'pin not found'
      });
      toast.error('Invalid PIN. Please try again.');
      return false;
    }
  };

  // Logout current staff
  const logoutStaff = () => {
    if (activeStaff) {
      logger.debug('Staff logout', 'StaffPINContext', {
        staffName: activeStaff.name
      });
      
      setActiveStaff(null);
      localStorage.removeItem('activeStaff');
      toast.info('Logged out successfully.');
    }
  };

  // Get staff by ID
  const getStaffById = (staffId: string): StaffMember | undefined => {
    return staffMembers.find(s => s.id === staffId);
  };

  // Update staff work status
  const updateStaffWorkStatus = (staffId: string, status: StaffWorkStatus) => {
    setStaffMembers(prev =>
      prev.map(staff =>
        staff.id === staffId ? { ...staff, workStatus: status } : staff
      )
    );

    // Update active staff if it's the same staff member
    if (activeStaff && activeStaff.id === staffId) {
      const updatedActiveStaff = { ...activeStaff, workStatus: status };
      setActiveStaff(updatedActiveStaff);
      localStorage.setItem('activeStaff', JSON.stringify(updatedActiveStaff));
    }
  };

  // Update staff PIN
  const updateStaffPIN = (staffId: string, pin: string) => {
    setStaffMembers(prev =>
      prev.map(staff =>
        staff.id === staffId ? { ...staff, pin } : staff
      )
    );
    toast.success("PIN updated successfully");
  };

  // Clock functions
  const clockIn = (staffId: string) => {
    updateStaffWorkStatus(staffId, 'clocked-in');
    logger.debug('Staff clocked in', 'StaffPINContext', { staffId });
  };

  const clockOut = (staffId: string) => {
    updateStaffWorkStatus(staffId, 'clocked-out');
    logger.debug('Staff clocked out', 'StaffPINContext', { staffId });
  };

  const startBreak = (staffId: string) => {
    updateStaffWorkStatus(staffId, 'on-break');
    logger.debug('Staff started break', 'StaffPINContext', { staffId });
  };

  const endBreak = (staffId: string) => {
    updateStaffWorkStatus(staffId, 'clocked-in');
    logger.debug('Staff ended break', 'StaffPINContext', { staffId });
  };

  // Get all staff members who are clocked in or on break
  const getActiveStaffMembers = (): StaffMember[] => {
    return staffMembers.filter(staff =>
      staff.workStatus === 'clocked-in' || staff.workStatus === 'on-break'
    );
  };

  return (
    <StaffPINContext.Provider
      value={{
        activeStaff,
        staffMembers,
        verifyPIN,
        clockIn,
        clockOut,
        startBreak,
        endBreak,
        updateStaffPIN,
        getStaffById,
        logoutStaff,
        getActiveStaffMembers
      }}
    >
      {children}
    </StaffPINContext.Provider>
  );
};

// Custom hook for using staff PIN context
export const useStaffPIN = () => useContext(StaffPINContext);
