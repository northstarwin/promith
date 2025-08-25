// Types for Staff Management
export interface StaffMember {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  department: string;
  status: 'active' | 'inactive' | 'on_leave' | 'terminated';
  hourly_rate: number;
  weekly_hours: number;
  start_date: string;
  skills: string[];
  availability?: StaffAvailability;
  constraints?: SchedulingConstraints;
  performance?: PerformanceMetrics;
  avatar_url?: string;
}

export interface StaffAvailability {
  monday: DayAvailability;
  tuesday: DayAvailability;
  wednesday: DayAvailability;
  thursday: DayAvailability;
  friday: DayAvailability;
  saturday: DayAvailability;
  sunday: DayAvailability;
}

export interface DayAvailability {
  available: boolean;
  start_time?: string;
  end_time?: string;
  restrictions: string[];
}

export interface SchedulingConstraints {
  max_consecutive_days: number;
  min_hours_between_shifts: number;
  max_weekly_hours: number;
  preferred_shifts: string[];
  cannot_work_shifts: string[];
}

export interface PerformanceMetrics {
  overall_rating: number;
  punctuality_rate: number;
  customer_rating: number;
  tasks_completed: number;
  efficiency_score: number;
}

export interface Shift {
  id: number;
  staff_id: number;
  staff_name: string;
  date: string;
  start_time: string;
  end_time: string;
  shift_type: string;
  department: string;
  duration_hours: number;
  status: string;
  notes?: string;
}

export interface ScheduleGenerationRequest {
  week_starting: string;
  departments: string[];
  shift_types: string[];
  optimization_priority: 'balanced' | 'cost-optimized' | 'staff-preferred' | 'coverage-first';
  constraints: Record<string, any>;
}

export interface ScheduleResponse {
  week_of: string;
  total_hours: number;
  total_cost: number;
  staff_utilization: number;
  constraint_compliance: number;
  shifts: Shift[];
  alerts: Array<{
    type: string;
    message: string;
    suggestion: string;
  }>;
}

import { getApiUrl, isDevelopment } from '../data/environment';

// Staff member interfaces
export class StaffApiService {
  private baseUrl: string;

  constructor() {
    // Use environment configuration with Railway support
    this.baseUrl = isDevelopment()
      ? '/api' // Use proxy in development
      : getApiUrl();
  }

  // Helper method for API calls
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = localStorage.getItem('access_token');
    
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API Error: ${response.status} - ${error}`);
    }

    return response.json();
  }

  // Staff Member Management
  async getAllStaff(params?: {
    status?: string;
    department?: string;
    role?: string;
    limit?: number;
    offset?: number;
  }): Promise<StaffMember[]> {
    const queryParams = new URLSearchParams();
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, value.toString());
        }
      });
    }

    const endpoint = `/staff${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return this.makeRequest<StaffMember[]>(endpoint);
  }

  async getStaffMember(staffId: number): Promise<StaffMember> {
    return this.makeRequest<StaffMember>(`/staff/${staffId}`);
  }

  async createStaffMember(staff: Omit<StaffMember, 'id'>): Promise<StaffMember> {
    return this.makeRequest<StaffMember>('/staff', {
      method: 'POST',
      body: JSON.stringify(staff),
    });
  }

  async updateStaffMember(
    staffId: number,
    updates: Partial<StaffMember>
  ): Promise<StaffMember> {
    return this.makeRequest<StaffMember>(`/staff/${staffId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteStaffMember(staffId: number): Promise<{ message: string }> {
    return this.makeRequest<{ message: string }>(`/staff/${staffId}`, {
      method: 'DELETE',
    });
  }

  // Schedule Management
  async generateSchedule(request: ScheduleGenerationRequest): Promise<ScheduleResponse> {
    return this.makeRequest<ScheduleResponse>('/staff/schedule/generate', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async getSchedule(params?: {
    start_date?: string;
    end_date?: string;
    staff_id?: number;
    department?: string;
  }): Promise<Shift[]> {
    const queryParams = new URLSearchParams();
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, value.toString());
        }
      });
    }

    const endpoint = `/staff/schedule${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return this.makeRequest<Shift[]>(endpoint);
  }

  async createShift(shift: Omit<Shift, 'id' | 'staff_name'>): Promise<Shift> {
    return this.makeRequest<Shift>('/staff/shifts', {
      method: 'POST',
      body: JSON.stringify(shift),
    });
  }

  async updateShift(shiftId: number, updates: Partial<Shift>): Promise<Shift> {
    return this.makeRequest<Shift>(`/staff/shifts/${shiftId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteShift(shiftId: number): Promise<{ message: string }> {
    return this.makeRequest<{ message: string }>(`/staff/shifts/${shiftId}`, {
      method: 'DELETE',
    });
  }

  // Analytics and Insights
  async getStaffUtilization(): Promise<{
    average_utilization: number;
    cost_efficiency: number;
    constraint_compliance: number;
    staff_satisfaction: number;
    coverage_rate: number;
    overtime_hours: number;
    trends: {
      utilization_trend: string;
      cost_trend: string;
      satisfaction_trend: string;
    };
  }> {
    return this.makeRequest('/staff/analytics/staff-utilization');
  }

  async getDemandForecast(): Promise<{
    forecast_accuracy: number;
    weekly_patterns: Record<string, Record<string, number>>;
    seasonal_adjustments: {
      holiday_multiplier: number;
      summer_multiplier: number;
      winter_multiplier: number;
    };
  }> {
    return this.makeRequest('/staff/analytics/demand-forecast');
  }

  // Staff availability management
  async updateStaffAvailability(
    staffId: number,
    availability: StaffAvailability
  ): Promise<StaffMember> {
    return this.makeRequest<StaffMember>(`/staff/${staffId}/availability`, {
      method: 'PUT',
      body: JSON.stringify(availability),
    });
  }

  // Performance tracking
  async updatePerformanceMetrics(
    staffId: number,
    metrics: PerformanceMetrics
  ): Promise<StaffMember> {
    return this.makeRequest<StaffMember>(`/staff/${staffId}/performance`, {
      method: 'PUT',
      body: JSON.stringify(metrics),
    });
  }

  // Health check
  async healthCheck(): Promise<{
    status: string;
    service: string;
    timestamp: string;
  }> {
    return this.makeRequest('/staff/health');
  }
}

// Export singleton instance
export const staffApi = new StaffApiService();

// Export convenience functions
export const getAllStaff = (params?: Parameters<typeof staffApi.getAllStaff>[0]) =>
  staffApi.getAllStaff(params);

export const getStaffMember = (staffId: number) =>
  staffApi.getStaffMember(staffId);

export const createStaffMember = (staff: Parameters<typeof staffApi.createStaffMember>[0]) =>
  staffApi.createStaffMember(staff);

export const updateStaffMember = (
  staffId: number,
  updates: Parameters<typeof staffApi.updateStaffMember>[1]
) => staffApi.updateStaffMember(staffId, updates);

export const deleteStaffMember = (staffId: number) =>
  staffApi.deleteStaffMember(staffId);

export const generateSchedule = (request: ScheduleGenerationRequest) =>
  staffApi.generateSchedule(request);

export const getSchedule = (params?: Parameters<typeof staffApi.getSchedule>[0]) =>
  staffApi.getSchedule(params);

export const getStaffUtilization = () => staffApi.getStaffUtilization();

export const getDemandForecast = () => staffApi.getDemandForecast();
