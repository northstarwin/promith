/**
 * Mock API service for local-only development
 * Returns mock data instead of making backend requests
 */

// Types
export interface ApiResponse<T = unknown> {
  data: T;
  message?: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  status?: number;
  details?: unknown;
}

export interface SalesData {
  date: string;
  sales: number;
  orders: number;
}

export interface PopularItem {
  id: string;
  name: string;
  category: string;
  price: number;
  orderCount: number;
  percentageOfSales: number;
  trend: number;
}

export interface RevenueData {
  period: string;
  revenue: number;
}

export interface ForecastData {
  day: string;
  customers: number;
  projectedRevenue: number;
}

// Additional analytics types
export interface DashboardMetrics {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  customerCount: number;
  topPerformingHour: string;
  growthPercentage: number;
}

export interface CategoryPerformance {
  category: string;
  revenue: number;
  orderCount: number;
  averageOrderValue: number;
  growthPercentage: number;
}

export interface PeakHoursData {
  hour: string;
  orderCount: number;
  revenue: number;
  averageWaitTime: number;
}

export interface ProfitMarginData {
  category: string;
  revenue: number;
  cost: number;
  profit: number;
  marginPercentage: number;
}

export interface AnalyticsResponse {
  salesData: SalesData[];
  popularItems: PopularItem[];
  revenueData: RevenueData[];
  forecastData: ForecastData[];
}

// Mock data
const mockSalesData: SalesData[] = [
  { date: '2024-01-01', sales: 1250.50, orders: 25 },
  { date: '2024-01-02', sales: 1890.75, orders: 32 },
  { date: '2024-01-03', sales: 2100.25, orders: 41 }
];

const mockPopularItems: PopularItem[] = [
  { id: '1', name: 'Margherita Pizza', category: 'Pizza', price: 12.99, orderCount: 45, percentageOfSales: 18.5, trend: 5 },
  { id: '2', name: 'Caesar Salad', category: 'Salads', price: 8.99, orderCount: 32, percentageOfSales: 13.2, trend: -2 }
];

// Mock API service
class MockApiService {
  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    await new Promise(resolve => setTimeout(resolve, 100)); // Simulate network delay
    
    // Return mock data based on endpoint
    if (endpoint.includes('analytics')) {
      return {
        data: {
          salesData: mockSalesData,
          popularItems: mockPopularItems,
          revenueData: [],
          forecastData: []
        } as T,
        success: true,
        message: 'Mock data retrieved successfully'
      };
    }
    
    return {
      data: {} as T,
      success: true,
      message: 'Mock data retrieved successfully'
    };
  }

  async post<T>(endpoint: string, data: unknown): Promise<ApiResponse<T>> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return {
      data: {} as T,
      success: true,
      message: 'Mock operation completed successfully'
    };
  }

  async put<T>(endpoint: string, data: unknown): Promise<ApiResponse<T>> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return {
      data: {} as T,
      success: true,
      message: 'Mock update completed successfully'
    };
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return {
      data: {} as T,
      success: true,
      message: 'Mock deletion completed successfully'
    };
  }
}

// Export mock API instance
export const api = new MockApiService();

// Analytics specific functions
export const getAnalytics = async (): Promise<AnalyticsResponse> => {
  const response = await api.get<AnalyticsResponse>('analytics');
  return response.data;
};

export const getSalesData = async (fromDate?: string, toDate?: string, restaurantId?: string): Promise<SalesData[]> => {
  // Generate mock sales data based on date range
  const days = fromDate && toDate ? 
    Math.ceil((new Date(toDate).getTime() - new Date(fromDate).getTime()) / (1000 * 60 * 60 * 24)) : 30;
  
  const salesData: SalesData[] = [];
  const baseDate = fromDate ? new Date(fromDate) : new Date();
  
  for (let i = 0; i < Math.min(days, 30); i++) {
    const date = new Date(baseDate);
    date.setDate(date.getDate() + i);
    salesData.push({
      date: date.toISOString().split('T')[0],
      sales: Math.floor(Math.random() * 5000) + 1000,
      orders: Math.floor(Math.random() * 100) + 20
    });
  }
  
  return salesData;
};

export const getPopularItems = async (limit?: number, restaurantId?: string): Promise<PopularItem[]> => {
  return mockPopularItems.slice(0, limit || mockPopularItems.length);
};

// New analytics methods
export const getRevenueData = async (period: string, restaurantId: string): Promise<RevenueData[]> => {
  const revenueData: RevenueData[] = [];
  const periods = period === 'weekly' ? 7 : period === 'monthly' ? 30 : 12;
  
  for (let i = 0; i < periods; i++) {
    revenueData.push({
      period: period === 'weekly' ? `Week ${i + 1}` : 
              period === 'monthly' ? `Day ${i + 1}` : 
              `Month ${i + 1}`,
      revenue: Math.floor(Math.random() * 10000) + 2000
    });
  }
  
  return revenueData;
};

export const getForecastData = async (restaurantId: string): Promise<ForecastData[]> => {
  const forecastData: ForecastData[] = [];
  const today = new Date();
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    forecastData.push({
      day: date.toLocaleDateString('en-US', { weekday: 'long' }),
      customers: Math.floor(Math.random() * 200) + 50,
      projectedRevenue: Math.floor(Math.random() * 8000) + 2000
    });
  }
  
  return forecastData;
};

export const getDashboardData = async (restaurantId: string): Promise<DashboardMetrics> => {
  return {
    totalRevenue: Math.floor(Math.random() * 50000) + 20000,
    totalOrders: Math.floor(Math.random() * 1000) + 300,
    averageOrderValue: Math.floor(Math.random() * 50) + 25,
    customerCount: Math.floor(Math.random() * 500) + 150,
    topPerformingHour: `${Math.floor(Math.random() * 12) + 12}:00`,
    growthPercentage: Math.floor(Math.random() * 30) + 5
  };
};

export const getCategoryPerformance = async (restaurantId: string, days: number): Promise<CategoryPerformance[]> => {
  const categories = ['Appetizers', 'Main Courses', 'Desserts', 'Beverages', 'Specials'];
  
  return categories.map(category => ({
    category,
    revenue: Math.floor(Math.random() * 8000) + 2000,
    orderCount: Math.floor(Math.random() * 200) + 50,
    averageOrderValue: Math.floor(Math.random() * 40) + 20,
    growthPercentage: Math.floor(Math.random() * 25) - 5
  }));
};

export const getPeakHoursAnalysis = async (restaurantId: string, days: number): Promise<PeakHoursData[]> => {
  const peakHours: PeakHoursData[] = [];
  
  for (let hour = 11; hour <= 22; hour++) {
    peakHours.push({
      hour: `${hour}:00`,
      orderCount: Math.floor(Math.random() * 50) + 10,
      revenue: Math.floor(Math.random() * 3000) + 500,
      averageWaitTime: Math.floor(Math.random() * 20) + 5
    });
  }
  
  return peakHours;
};

export const getProfitMarginAnalysis = async (restaurantId: string, days: number): Promise<ProfitMarginData[]> => {
  const categories = ['Appetizers', 'Main Courses', 'Desserts', 'Beverages', 'Specials'];
  
  return categories.map(category => {
    const revenue = Math.floor(Math.random() * 8000) + 2000;
    const cost = Math.floor(revenue * (0.3 + Math.random() * 0.3)); // 30-60% cost
    const profit = revenue - cost;
    
    return {
      category,
      revenue,
      cost,
      profit,
      marginPercentage: Math.floor((profit / revenue) * 100)
    };
  });
};

// Analytics API compatibility
export const analyticsApi = {
  getSalesData,
  getAnalytics,
  getPopularItems,
  getRevenueData,
  getForecastData,
  getDashboardData,
  getCategoryPerformance,
  getPeakHoursAnalysis,
  getProfitMarginAnalysis
};

// Mock connection test
export const testConnection = async (): Promise<{ success: boolean; message: string }> => {
  return {
    success: true,
    message: 'Mock connection successful'
  };
};

// Default export
export default api;
