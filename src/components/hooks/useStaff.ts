import { useState, useEffect, useCallback } from 'react';
import { 
  staffApi, 
  StaffMember, 
  Shift, 
  ScheduleGenerationRequest, 
  ScheduleResponse 
} from '@/api/staffApi';
import { useToast } from '@/components/hooks/use-toast';

// Hook for managing staff data
export const useStaff = (params?: {
  status?: string;
  department?: string;
  role?: string;
  limit?: number;
  offset?: number;
}) => {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchStaff = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await staffApi.getAllStaff(params);
      setStaff(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch staff';
      setError(errorMessage);
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [params, toast]);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  const refetch = () => fetchStaff();

  return { staff, loading, error, refetch };
};

// Hook for managing a single staff member
export const useStaffMember = (staffId: number | null) => {
  const [staffMember, setStaffMember] = useState<StaffMember | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchStaffMember = useCallback(async () => {
    if (!staffId) return;
    
    try {
      setLoading(true);
      setError(null);
      const data = await staffApi.getStaffMember(staffId);
      setStaffMember(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch staff member';
      setError(errorMessage);
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [staffId, toast]);

  useEffect(() => {
    fetchStaffMember();
  }, [fetchStaffMember]);

  const refetch = () => fetchStaffMember();

  return { staffMember, loading, error, refetch };
};

// Hook for staff operations (create, update, delete)
export const useStaffOperations = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const createStaff = async (staffData: Omit<StaffMember, 'id'>) => {
    try {
      setLoading(true);
      const newStaff = await staffApi.createStaffMember(staffData);
      toast({
        title: 'Success',
        description: 'Staff member created successfully',
      });
      return newStaff;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create staff member';
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateStaff = async (staffId: number, updates: Partial<StaffMember>) => {
    try {
      setLoading(true);
      const updatedStaff = await staffApi.updateStaffMember(staffId, updates);
      toast({
        title: 'Success',
        description: 'Staff member updated successfully',
      });
      return updatedStaff;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update staff member';
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteStaff = async (staffId: number) => {
    try {
      setLoading(true);
      await staffApi.deleteStaffMember(staffId);
      toast({
        title: 'Success',
        description: 'Staff member deleted successfully',
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete staff member';
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { createStaff, updateStaff, deleteStaff, loading };
};

// Hook for schedule management
export const useSchedule = (params?: {
  start_date?: string;
  end_date?: string;
  staff_id?: number;
  department?: string;
}) => {
  const [schedule, setSchedule] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchSchedule = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await staffApi.getSchedule(params);
      setSchedule(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch schedule';
      setError(errorMessage);
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [params, toast]);

  useEffect(() => {
    fetchSchedule();
  }, [fetchSchedule]);

  const refetch = () => fetchSchedule();

  return { schedule, loading, error, refetch };
};

// Hook for intelligent schedule generation
export const useScheduleGeneration = () => {
  const [generatedSchedule, setGeneratedSchedule] = useState<ScheduleResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const generateSchedule = async (request: ScheduleGenerationRequest) => {
    try {
      setLoading(true);
      setError(null);
      const data = await staffApi.generateSchedule(request);
      setGeneratedSchedule(data);
      toast({
        title: 'Success',
        description: 'Schedule generated successfully',
      });
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate schedule';
      setError(errorMessage);
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const clearGeneratedSchedule = () => {
    setGeneratedSchedule(null);
    setError(null);
  };

  return { 
    generatedSchedule, 
    generateSchedule, 
    clearGeneratedSchedule, 
    loading, 
    error 
  };
};

// Hook for staff analytics
export const useStaffAnalytics = () => {
  const [utilization, setUtilization] = useState(null);
  const [demandForecast, setDemandForecast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [utilizationData, forecastData] = await Promise.all([
        staffApi.getStaffUtilization(),
        staffApi.getDemandForecast()
      ]);
      
      setUtilization(utilizationData);
      setDemandForecast(forecastData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch analytics';
      setError(errorMessage);
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const refetch = () => fetchAnalytics();

  return { utilization, demandForecast, loading, error, refetch };
};

// Hook for real-time staff status
export const useStaffStatus = () => {
  const [currentlyWorking, setCurrentlyWorking] = useState(0);
  const [scheduledToday, setScheduledToday] = useState(0);
  const [upcomingShifts, setUpcomingShifts] = useState(0);
  const [pendingRequests, setPendingRequests] = useState(0);

  // This would typically use WebSocket or polling for real-time data
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        // Mock real-time data - in production this would be WebSocket updates
        const today = new Date().toISOString().split('T')[0];
        const schedule = await staffApi.getSchedule({
          start_date: today,
          end_date: today
        });
        
        setScheduledToday(schedule.length);
        // Mock other real-time metrics
        setCurrentlyWorking(Math.floor(schedule.length * 0.7));
        setUpcomingShifts(schedule.length * 3); // Next 3 days
        setPendingRequests(3); // Mock pending requests
      } catch (err) {
        console.error('Failed to fetch staff status:', err);
      }
    };

    fetchStatus();
    // Poll every 5 minutes for updates
    const interval = setInterval(fetchStatus, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

  return {
    currentlyWorking,
    scheduledToday,
    upcomingShifts,
    pendingRequests
  };
};

// Hook for staff performance metrics
export const useStaffPerformance = (staffId?: number) => {
  const [performance, setPerformance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchPerformance = useCallback(async () => {
    if (!staffId) return;
    
    try {
      setLoading(true);
      setError(null);
      // In a real implementation, this would fetch performance data
      // For now, we'll use the staff member data which includes performance
      const staffMember = await staffApi.getStaffMember(staffId);
      setPerformance(staffMember.performance);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch performance data';
      setError(errorMessage);
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [staffId, toast]);

  useEffect(() => {
    fetchPerformance();
  }, [fetchPerformance]);

  const refetch = () => fetchPerformance();

  return { performance, loading, error, refetch };
};
