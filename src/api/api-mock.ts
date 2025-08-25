/**
 * Mock API service for local-only development
 * Returns mock data instead of making backend requests
 */

// Types
export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  status?: number;
  details?: any;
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

  async post<T>(endpoint: string, data: any): Promise<ApiResponse<T>> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return {
      data: {} as T,
      success: true,
      message: 'Mock operation completed successfully'
    };
  }

  async put<T>(endpoint: string, data: any): Promise<ApiResponse<T>> {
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

export const getSalesData = async (): Promise<SalesData[]> => {
  return mockSalesData;
};

export const getPopularItems = async (): Promise<PopularItem[]> => {
  return mockPopularItems;
};

// Default export
export default api;
