import logger from "@/components/utils/logger";
import { useState, useEffect, useCallback } from "react";
import Layout from "@/layout/Layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/sonner";
import DateRangeSelector from "@/components/dashboard/DateRangeSelector";
import ForecastCard, { ForecastData } from "@/components/dashboard/ForecastCard";
import PopularItemsCard from "@/components/dashboard/PopularItemsCard";
import SalesPredictionCard from "@/components/dashboard/SalesPredictionCard";
import IngredientForecastCard from "@/components/dashboard/IngredientForecastCard";
import SeasonalTrendCard from "@/components/dashboard/SeasonalTrendCard";
import RevenueProjectionCard from "@/components/dashboard/RevenueProjectionCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, ComposedChart
} from "recharts";
import {
  Calendar as CalendarIcon, Download, DollarSign, Users, ShoppingBag,
  TrendingUp, Clock, Utensils, AlertTriangle, BarChart2, PieChart as PieChartIcon, AlertCircle, Loader2, Plus, Settings,
  Trash2, GripVertical, Edit
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/components/lib/utils";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { analyticsApi, testConnection, type SalesData, type PopularItem, type RevenueData, type ForecastData as ApiForecastData, type AnalyticsResponse, type DashboardMetrics, type CategoryPerformance, type PeakHoursData, type ProfitMarginData } from "@/api/api";
import { isDevelopment } from "@/data/environment";
// Drag and Drop imports
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
// Mock popular menu items
const mockMenuItems = [
  {
    id: "1",
    name: "Margherita Pizza",
    category: "Pizza",
    price: 12.99,
    orderCount: 145,
    percentageOfSales: 18,
    trend: 5
  },
  {
    id: "2",
    name: "Spaghetti Carbonara",
    category: "Pasta",
    price: 14.99,
    orderCount: 120,
    percentageOfSales: 15,
    trend: 8
  },
  {
    id: "3",
    name: "Chicken Parmesan",
    category: "Main Course",
    price: 16.99,
    orderCount: 95,
    percentageOfSales: 12,
    trend: -3
  },
  {
    id: "4",
    name: "Tiramisu",
    category: "Dessert",
    price: 7.99,
    orderCount: 85,
    percentageOfSales: 10,
    trend: 12
  },
  {
    id: "5",
    name: "Caesar Salad",
    category: "Salad",
    price: 9.99,
    orderCount: 75,
    percentageOfSales: 9,
    trend: -2
  }
];

// Reports mock data - extracted from ReportsSection
const dailyRevenueData = [
  { name: "Mon", revenue: 4000, lastPeriod: 3800 },
  { name: "Tue", revenue: 3000, lastPeriod: 3200 },
  { name: "Wed", revenue: 5000, lastPeriod: 4800 },
  { name: "Thu", revenue: 2780, lastPeriod: 2500 },
  { name: "Fri", revenue: 6890, lastPeriod: 6500 },
  { name: "Sat", revenue: 8390, lastPeriod: 7900 },
  { name: "Sun", revenue: 3490, lastPeriod: 3200 }
];

const weeklyRevenueData = [
  { name: "Week 1", revenue: 24500, lastPeriod: 22000 },
  { name: "Week 2", revenue: 28700, lastPeriod: 26500 },
  { name: "Week 3", revenue: 31200, lastPeriod: 29800 },
  { name: "Week 4", revenue: 26800, lastPeriod: 27500 }
];

const monthlyRevenueData = [
  { name: "Jan", revenue: 105000, lastPeriod: 98000 },
  { name: "Feb", revenue: 95000, lastPeriod: 92000 },
  { name: "Mar", revenue: 118000, lastPeriod: 110000 },
  { name: "Apr", revenue: 112000, lastPeriod: 105000 },
  { name: "May", revenue: 125000, lastPeriod: 115000 },
  { name: "Jun", revenue: 132000, lastPeriod: 122000 }
];

// Top and Least Selling Items
const topSellingItems = [
  { name: "Grilled Salmon", orders: 78, revenue: 1560 },
  { name: "Margherita Pizza", orders: 65, revenue: 1105 },
  { name: "Chocolate Lava Cake", orders: 52, revenue: 520 },
  { name: "Beef Burger", orders: 48, revenue: 720 },
  { name: "Caesar Salad", orders: 45, revenue: 585 }
];

const leastSellingItems = [
  { name: "Vegetable Soup", orders: 12, revenue: 120 },
  { name: "Mushroom Risotto", orders: 15, revenue: 225 },
  { name: "Seafood Paella", orders: 18, revenue: 450 },
  { name: "Eggplant Parmesan", orders: 20, revenue: 300 },
  { name: "Spinach Quiche", orders: 22, revenue: 264 }
];

// Revenue by Category
const categoryData = [
  { name: "Main Course", value: 45, revenue: 22500 },
  { name: "Appetizers", value: 20, revenue: 10000 },
  { name: "Desserts", value: 15, revenue: 7500 },
  { name: "Beverages", value: 20, revenue: 10000 }
];

// Revenue by Channel
const channelData = [
  { name: "Dine-in", value: 60, revenue: 30000 },
  { name: "Takeaway", value: 15, revenue: 7500 },
  { name: "Delivery", value: 20, revenue: 10000 },
  { name: "Online", value: 5, revenue: 2500 }
];

// Staff Sales Performance
const staffSalesData = [
  { name: "Michael", sales: 12500, tables: 48, rating: 4.8, upsells: 32, salary: 2200, tips: 650, serviceCharge: 320 },
  { name: "Jennifer", sales: 9800, tables: 38, rating: 4.5, upsells: 24, salary: 2100, tips: 540, serviceCharge: 280 },
  { name: "David", sales: 7500, tables: 30, rating: 3.9, upsells: 15, salary: 2000, tips: 380, serviceCharge: 200 },
  { name: "Maria", sales: 11000, tables: 42, rating: 4.6, upsells: 28, salary: 2150, tips: 600, serviceCharge: 310 },
  { name: "Robert", sales: 13200, tables: 50, rating: 4.9, upsells: 35, salary: 2300, tips: 720, serviceCharge: 350 }
];

// Table Turnover Rate
const tableTurnoverData = [
  { name: "Mon", turnover: 42, utilization: 78 },
  { name: "Tue", turnover: 45, utilization: 72 },
  { name: "Wed", turnover: 38, utilization: 85 },
  { name: "Thu", turnover: 40, utilization: 80 },
  { name: "Fri", turnover: 35, utilization: 92 },
  { name: "Sat", turnover: 32, utilization: 95 },
  { name: "Sun", turnover: 36, utilization: 88 }
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];
const LAYOUT_STORAGE_KEY = 'analytics_overview_layout_v1';


const Analytics = () => {
  // Initialize component logging
  logger.setComponent("Analytics");
  logger.info("Component initialized", "Analytics");

  // Transform SalesData to ForecastData format
  const transformSalesDataToForecast = (salesData: SalesData[]): ForecastData[] => {
    return salesData.map(sale => ({
      day: sale.date,
      actualRevenue: sale.sales,
      projectedRevenue: sale.sales * 1.05, // Add 5% projection
      customers: sale.orders * 2.5 // Estimate customers from orders
    }));
  };

  // Transform API ForecastData to component ForecastData format
  const transformApiForecastToForecast = (apiData: ApiForecastData[]): ForecastData[] => {
    return apiData.map(item => ({
      day: item.day || 'Unknown',
      actualRevenue: 0, // API forecast data typically doesn't have actual revenue
      projectedRevenue: item.projectedRevenue || 0,
      customers: item.customers || 0
    }));
  };

  // State management
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>({
    from: new Date(new Date().setDate(new Date().getDate() - 7)),
    to: new Date(),
  });

  // API data state
  const [isLoading, setIsLoading] = useState(true);
  const [apiSalesData, setApiSalesData] = useState<SalesData[]>([]);
  const [apiPopularItems, setApiPopularItems] = useState<PopularItem[]>([]);
  const [apiRevenueData, setApiRevenueData] = useState<RevenueData[]>([]);
  const [apiForecastData, setApiForecastData] = useState<ApiForecastData[]>([]);
  const [dashboardData, setDashboardData] = useState<DashboardMetrics | null>(null);
  const [categoryPerformance, setCategoryPerformance] = useState<CategoryPerformance[]>([]);
  const [peakHoursData, setPeakHoursData] = useState<PeakHoursData[]>([]);
  const [profitMarginData, setProfitMarginData] = useState<ProfitMarginData[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Active tab state for mobile dropdown
  const [activeTab, setActiveTab] = useState("overview");

  // Reports state - extracted from ReportsSection
  const [reportType, setReportType] = useState("sales");
  const [reportDateRange, setReportDateRange] = useState<{ from: Date; to: Date }>({
    from: new Date(new Date().setDate(new Date().getDate() - 30)),
    to: new Date(),
  });
  const [timeFrame, setTimeFrame] = useState<"daily" | "weekly" | "monthly">("daily");

  // Overview customizable widgets state
  const [selectedWidgets, setSelectedWidgets] = useState<string[]>(['placeholder', 'placeholder', 'placeholder']);
  const [isWidgetSelectorOpen, setIsWidgetSelectorOpen] = useState(false);
  const [editingWidgetIndex, setEditingWidgetIndex] = useState<number | null>(null);
  const [isLayoutMode, setIsLayoutMode] = useState(false);

  // Get restaurant ID from localStorage or use default for development
  const restaurantId = localStorage.getItem('restaurant_id') || "4b41fcac-d638-43f1-b10b-0530d86fa781";

  // API data fetching
  const fetchAnalyticsData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Test backend connection first
      const isConnected = await testConnection();
      // Use mock data instead of backend
      setError("");

      // Using mock data - no backend connection needed
      logger.info("Using mock data for analytics", "Analytics");

      // Fetch all analytics data in parallel
      const [sales, popular, revenue, forecast, dashboard, categoryPerf, peakHours, profitMargins] = await Promise.allSettled([
        analyticsApi.getSalesData(
          dateRange.from.toISOString().split('T')[0],
          dateRange.to.toISOString().split('T')[0],
          restaurantId
        ),
        analyticsApi.getPopularItems(5, restaurantId),
        analyticsApi.getRevenueData('weekly', restaurantId),
        analyticsApi.getForecastData(restaurantId),
        analyticsApi.getDashboardData(restaurantId),
        analyticsApi.getCategoryPerformance(restaurantId, 30),
        analyticsApi.getPeakHoursAnalysis(restaurantId, 30),
        analyticsApi.getProfitMarginAnalysis(restaurantId, 30)
      ]);

      // Handle results
      if (sales.status === 'fulfilled') {
        setApiSalesData(sales.value);
        logger.info("Sales data loaded", "Analytics", { count: sales.value.length, data: sales.value });
      } else {
        logger.error("Sales data failed to load", "Analytics", { error: sales.reason });
      }

      if (popular.status === 'fulfilled') {
        setApiPopularItems(popular.value);
        logger.info("Popular items loaded", "Analytics", { count: popular.value.length, data: popular.value });
      } else {
        logger.error("Popular items failed to load", "Analytics", { error: popular.reason });
      }

      if (revenue.status === 'fulfilled') {
        setApiRevenueData(revenue.value);
        logger.info("Revenue data loaded", "Analytics", { count: revenue.value.length });
      }

      if (forecast.status === 'fulfilled') {
        setApiForecastData(forecast.value);
        logger.info("Forecast data loaded", "Analytics", { count: forecast.value.length });
      }

      if (dashboard.status === 'fulfilled') {
        setDashboardData(dashboard.value);
        logger.info("Dashboard data loaded", "Analytics");
      }

      if (categoryPerf.status === 'fulfilled') {
        setCategoryPerformance(categoryPerf.value);
        logger.info("Category performance loaded", "Analytics", { count: categoryPerf.value.length });
      }

      if (peakHours.status === 'fulfilled') {
        setPeakHoursData(peakHours.value);
        logger.info("Peak hours data loaded", "Analytics", { count: peakHours.value.length });
      }

      if (profitMargins.status === 'fulfilled') {
        setProfitMarginData(profitMargins.value);
        logger.info("Profit margin data loaded", "Analytics", { count: profitMargins.value.length });
      }

      // All data loaded successfully for frontend-only operation

    } catch (error) {
      logger.debug("Analytics data loaded from mock sources", "Analytics");
      // No error handling needed for frontend-only operation
    } finally {
      setIsLoading(false);
    }
  }, [dateRange, restaurantId]);

  // Load data on component mount and when date range changes
  useEffect(() => {
    fetchAnalyticsData();
  }, [dateRange, restaurantId, fetchAnalyticsData]);

  // Load saved layout once
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LAYOUT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.every((w) => typeof w === 'string')) {
          setSelectedWidgets(parsed);
        }
      }
    } catch (error) {
      logger.warn("Failed to load saved layout", "Analytics", { error });
    }
  }, []);

  // Persist layout on change
  useEffect(() => {
    try {
      localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(selectedWidgets));
    } catch (error) {
      logger.warn("Failed to save layout", "Analytics", { error });
    }
  }, [selectedWidgets]);

  // Sales data with correct ForecastData structure (fallback data)
  const salesData: ForecastData[] = [
    {
      day: "Monday",
      actualRevenue: 1200,
      projectedRevenue: 1100,
      customers: 45
    },
    {
      day: "Tuesday",
      actualRevenue: 1350,
      projectedRevenue: 1300,
      customers: 52
    },
    {
      day: "Wednesday",
      actualRevenue: 1500,
      projectedRevenue: 1450,
      customers: 61
    },
    {
      day: "Thursday",
      actualRevenue: 1700,
      projectedRevenue: 1600,
      customers: 70
    },
    {
      day: "Friday",
      actualRevenue: 2100,
      projectedRevenue: 2000,
      customers: 85
    },
    {
      day: "Saturday",
      actualRevenue: 2400,
      projectedRevenue: 2500,
      customers: 98
    },
    {
      day: "Sunday",
      actualRevenue: 1900,
      projectedRevenue: 1800,
      customers: 76
    }
  ];

  // Future forecast with correct ForecastData structure
  const forecastData: ForecastData[] = [
    {
      day: "Next Monday",
      actualRevenue: 0,
      projectedRevenue: 1150,
      customers: 47,
      confidence: 85,
      tableOccupancy: 65,
      staffNeeded: 8,
      peakHours: [
        { hour: 12, customers: 15 },
        { hour: 13, customers: 18 },
        { hour: 19, customers: 22 },
        { hour: 20, customers: 25 }
      ],
      ingredientUsage: [
        { name: "Chicken", quantity: 12, unit: "kg", cost: 85 },
        { name: "Beef", quantity: 8, unit: "kg", cost: 95 },
        { name: "Pasta", quantity: 6, unit: "kg", cost: 25 },
        { name: "Tomatoes", quantity: 10, unit: "kg", cost: 35 }
      ],
      seasonalTrend: 5.2,
      historicalComparison: 8.5,
      trafficByHour: [
        { hour: 11, traffic: 5 },
        { hour: 12, traffic: 15 },
        { hour: 13, traffic: 18 },
        { hour: 14, traffic: 10 },
        { hour: 18, traffic: 18 },
        { hour: 19, traffic: 22 },
        { hour: 20, traffic: 25 },
        { hour: 21, traffic: 15 }
      ]
    },
    {
      day: "Next Tuesday",
      actualRevenue: 0,
      projectedRevenue: 1380,
      customers: 54,
      confidence: 82,
      tableOccupancy: 70,
      staffNeeded: 9,
      peakHours: [
        { hour: 12, customers: 18 },
        { hour: 13, customers: 20 },
        { hour: 19, customers: 25 },
        { hour: 20, customers: 28 }
      ],
      ingredientUsage: [
        { name: "Chicken", quantity: 14, unit: "kg", cost: 98 },
        { name: "Beef", quantity: 9, unit: "kg", cost: 105 },
        { name: "Pasta", quantity: 7, unit: "kg", cost: 28 },
        { name: "Tomatoes", quantity: 12, unit: "kg", cost: 42 }
      ],
      seasonalTrend: 6.5,
      historicalComparison: 9.2,
      trafficByHour: [
        { hour: 11, traffic: 6 },
        { hour: 12, traffic: 18 },
        { hour: 13, traffic: 20 },
        { hour: 14, traffic: 12 },
        { hour: 18, traffic: 20 },
        { hour: 19, traffic: 25 },
        { hour: 20, traffic: 28 },
        { hour: 21, traffic: 18 }
      ]
    },
    {
      day: "Next Wednesday",
      actualRevenue: 0,
      projectedRevenue: 1520,
      customers: 63,
      confidence: 88,
      tableOccupancy: 75,
      staffNeeded: 10,
      peakHours: [
        { hour: 12, customers: 20 },
        { hour: 13, customers: 22 },
        { hour: 19, customers: 28 },
        { hour: 20, customers: 30 }
      ],
      ingredientUsage: [
        { name: "Chicken", quantity: 16, unit: "kg", cost: 112 },
        { name: "Beef", quantity: 10, unit: "kg", cost: 120 },
        { name: "Pasta", quantity: 8, unit: "kg", cost: 32 },
        { name: "Tomatoes", quantity: 14, unit: "kg", cost: 49 }
      ],
      seasonalTrend: 7.8,
      historicalComparison: 10.5,
      trafficByHour: [
        { hour: 11, traffic: 8 },
        { hour: 12, traffic: 20 },
        { hour: 13, traffic: 22 },
        { hour: 14, traffic: 15 },
        { hour: 18, traffic: 25 },
        { hour: 19, traffic: 28 },
        { hour: 20, traffic: 30 },
        { hour: 21, traffic: 20 }
      ]
    },
    {
      day: "Next Thursday",
      actualRevenue: 0,
      projectedRevenue: 1750,
      customers: 72,
      confidence: 86,
      tableOccupancy: 80,
      staffNeeded: 12,
      peakHours: [
        { hour: 12, customers: 22 },
        { hour: 13, customers: 25 },
        { hour: 19, customers: 32 },
        { hour: 20, customers: 35 }
      ],
      ingredientUsage: [
        { name: "Chicken", quantity: 18, unit: "kg", cost: 126 },
        { name: "Beef", quantity: 12, unit: "kg", cost: 144 },
        { name: "Pasta", quantity: 10, unit: "kg", cost: 40 },
        { name: "Tomatoes", quantity: 16, unit: "kg", cost: 56 }
      ],
      seasonalTrend: 8.2,
      historicalComparison: 12.0,
      trafficByHour: [
        { hour: 11, traffic: 10 },
        { hour: 12, traffic: 22 },
        { hour: 13, traffic: 25 },
        { hour: 14, traffic: 18 },
        { hour: 18, traffic: 28 },
        { hour: 19, traffic: 32 },
        { hour: 20, traffic: 35 },
        { hour: 21, traffic: 22 }
      ]
    },
    {
      day: "Next Friday",
      actualRevenue: 0,
      projectedRevenue: 2200,
      customers: 90,
      confidence: 90,
      tableOccupancy: 95,
      staffNeeded: 15,
      peakHours: [
        { hour: 12, customers: 28 },
        { hour: 13, customers: 32 },
        { hour: 19, customers: 42 },
        { hour: 20, customers: 45 }
      ],
      ingredientUsage: [
        { name: "Chicken", quantity: 22, unit: "kg", cost: 154 },
        { name: "Beef", quantity: 15, unit: "kg", cost: 180 },
        { name: "Pasta", quantity: 12, unit: "kg", cost: 48 },
        { name: "Rice", quantity: 8, unit: "kg", cost: 32 },
        { name: "Tomatoes", quantity: 20, unit: "kg", cost: 70 }
      ],
      seasonalTrend: 9.5,
      historicalComparison: 14.2,
      trafficByHour: [
        { hour: 11, traffic: 12 },
        { hour: 12, traffic: 28 },
        { hour: 13, traffic: 32 },
        { hour: 14, traffic: 22 },
        { hour: 18, traffic: 38 },
        { hour: 19, traffic: 42 },
        { hour: 20, traffic: 45 },
        { hour: 21, traffic: 30 },
        { hour: 22, traffic: 18 }
      ]
    },
    {
      day: "Next Saturday",
      actualRevenue: 0,
      projectedRevenue: 2600,
      customers: 105,
      confidence: 92,
      tableOccupancy: 100,
      staffNeeded: 18,
      peakHours: [
        { hour: 12, customers: 32 },
        { hour: 13, customers: 38 },
        { hour: 19, customers: 48 },
        { hour: 20, customers: 52 }
      ],
      ingredientUsage: [
        { name: "Chicken", quantity: 26, unit: "kg", cost: 182 },
        { name: "Beef", quantity: 18, unit: "kg", cost: 216 },
        { name: "Pasta", quantity: 14, unit: "kg", cost: 56 },
        { name: "Rice", quantity: 10, unit: "kg", cost: 40 },
        { name: "Tomatoes", quantity: 24, unit: "kg", cost: 84 }
      ],
      seasonalTrend: 10.8,
      historicalComparison: 16.5,
      trafficByHour: [
        { hour: 11, traffic: 15 },
        { hour: 12, traffic: 32 },
        { hour: 13, traffic: 38 },
        { hour: 14, traffic: 25 },
        { hour: 18, traffic: 42 },
        { hour: 19, traffic: 48 },
        { hour: 20, traffic: 52 },
        { hour: 21, traffic: 35 },
        { hour: 22, traffic: 22 }
      ]
    },
    {
      day: "Next Sunday",
      actualRevenue: 0,
      projectedRevenue: 2000,
      customers: 80,
      confidence: 88,
      tableOccupancy: 85,
      staffNeeded: 14,
      peakHours: [
        { hour: 12, customers: 25 },
        { hour: 13, customers: 30 },
        { hour: 19, customers: 35 },
        { hour: 20, customers: 38 }
      ],
      ingredientUsage: [
        { name: "Chicken", quantity: 20, unit: "kg", cost: 140 },
        { name: "Beef", quantity: 14, unit: "kg", cost: 168 },
        { name: "Pasta", quantity: 11, unit: "kg", cost: 44 },
        { name: "Tomatoes", quantity: 18, unit: "kg", cost: 63 }
      ],
      seasonalTrend: 8.5,
      historicalComparison: 12.8,
      trafficByHour: [
        { hour: 11, traffic: 12 },
        { hour: 12, traffic: 25 },
        { hour: 13, traffic: 30 },
        { hour: 14, traffic: 20 },
        { hour: 18, traffic: 32 },
        { hour: 19, traffic: 35 },
        { hour: 20, traffic: 38 },
        { hour: 21, traffic: 25 }
      ]
    }
  ];

  // Generate 90-day forecast data for the SalesPredictionCard
  const generate90DayForecast = (): ForecastData[] => {
    const data: ForecastData[] = [];
    const startDate = new Date();
    const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

    // Base values
    const baseRevenue = 1500;
    const baseCustomers = 60;

    // Generate data for 90 days
    for (let i = 0; i < 90; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);

      const dayOfWeek = daysOfWeek[currentDate.getDay()];
      const isWeekend = currentDate.getDay() === 0 || currentDate.getDay() === 6;

      // Add some randomness and weekend boost
      const dayFactor = isWeekend ? 1.5 : 1.0;
      const randomFactor = 0.9 + Math.random() * 0.3; // Random between 0.9 and 1.2

      // Add seasonal trend (higher in summer months)
      const month = currentDate.getMonth();
      const seasonalFactor = month >= 5 && month <= 7 ? 1.2 : 1.0; // Summer boost

      const projectedRevenue = Math.round(baseRevenue * dayFactor * randomFactor * seasonalFactor);
      const customers = Math.round(baseCustomers * dayFactor * randomFactor * seasonalFactor);

      // Format the date as "Month Day"
      const formattedDate = currentDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });

      data.push({
        day: formattedDate,
        actualRevenue: 0, // No actual revenue for future dates
        projectedRevenue,
        customers,
        confidence: Math.round(85 + Math.random() * 10),
        seasonalTrend: month >= 5 && month <= 7 ? 8.5 : 5.2,
        historicalComparison: month >= 5 && month <= 7 ? 12.0 : 8.0
      });
    }

    return data;
  };

  // Generate the 90-day forecast data
  const ninetyDayForecast = generate90DayForecast();

  // Reports helper functions - extracted from ReportsSection
  const getRevenueData = () => {
    switch (timeFrame) {
      case "daily":
        return dailyRevenueData;
      case "weekly":
        return weeklyRevenueData;
      case "monthly":
        return monthlyRevenueData;
      default:
        return dailyRevenueData;
    }
  };

  const handleExportReport = () => {
    toast.success("Report exported successfully");
  };

  // Available widgets for overview customization
  const availableWidgets = [
    { id: 'revenue-summary', name: 'Revenue Summary', description: 'Current period revenue overview' },
    { id: 'top-items', name: 'Top-Selling Items', description: 'Best performing menu items' },
    { id: 'staff-performance', name: 'Staff Performance', description: 'Staff sales and ratings' },
    { id: 'table-utilization', name: 'Table Utilization', description: 'Table turnover and efficiency' },
    { id: 'category-breakdown', name: 'Category Breakdown', description: 'Revenue by food categories' },
    { id: 'channel-analytics', name: 'Channel Analytics', description: 'Performance by sales channels' },
    { id: 'inventory-alerts', name: 'Inventory Alerts', description: 'Low stock notifications' },
    { id: 'financial-overview', name: 'Financial Overview', description: 'Profit margins and costs' }
  ];

  // Handle widget selection
  const handleWidgetSelect = (widgetId: string) => {
    if (editingWidgetIndex !== null) {
      const newWidgets = [...selectedWidgets];
      newWidgets[editingWidgetIndex] = widgetId;
      setSelectedWidgets(newWidgets);
      setEditingWidgetIndex(null);
      setIsWidgetSelectorOpen(false);
      toast.success("Widget added successfully");
    }
  };

  // Open widget selector for specific card
  const openWidgetSelector = (index: number) => {
    setEditingWidgetIndex(index);
    setIsWidgetSelectorOpen(true);
  };

  // Close widget selector
  const closeWidgetSelector = () => {
    setIsWidgetSelectorOpen(false);
    setEditingWidgetIndex(null);
  };

  // Layout mode helpers
  const toggleLayoutMode = () => {
    setIsLayoutMode((v) => !v);
    closeWidgetSelector();
  };
  const handleAddWidgetSlot = () => {
    const newIndex = selectedWidgets.length;
    setSelectedWidgets((prev) => [...prev, 'placeholder']);
    setTimeout(() => openWidgetSelector(newIndex), 0);
  };
  const handleRemoveWidget = (index: number) => {
    setSelectedWidgets((prev) => prev.filter((_, i) => i !== index));
    if (editingWidgetIndex === index) closeWidgetSelector();
  };

  // Drag and Drop functionality
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      setSelectedWidgets((items) => {
        const oldIndex = items.findIndex((item, index) => `widget-${index}` === active.id);
        const newIndex = items.findIndex((item, index) => `widget-${index}` === over?.id);
        
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  // Sortable Widget Component
  const SortableWidget = ({ id, index, widgetId }: { id: string; index: number; widgetId: string }) => {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging,
    } = useSortable({ id });

    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
      opacity: isDragging ? 0.5 : 1,
    };

    return (
      <div 
        ref={setNodeRef} 
        style={style} 
        className={`relative group ${isDragging ? 'z-50' : ''}`}
      >
        {widgetId === 'placeholder' ? (
          <Card className={`border-2 border-dashed border-muted-foreground/25 hover:border-muted-foreground/50 transition-colors h-[400px] ${isLayoutMode ? 'ring-1 ring-primary/30' : ''}`}>
            <CardContent className="flex flex-col items-center justify-center h-full text-center">
              <div className="bg-muted rounded-full p-4 mb-4">
                <Plus className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium mb-2">Add Analytics Widget</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Choose from revenue, customer insights, inventory alerts, and more
              </p>
              <Button onClick={() => openWidgetSelector(index)}>
                <Plus className="h-4 w-4 mr-2" />
                Select Widget
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className={`relative ${isLayoutMode ? 'ring-1 ring-primary/30 rounded-md' : ''}`}>
            {renderSelectedWidget(widgetId)}
            
            {/* Drag handle - only visible in layout mode */}
            {isLayoutMode && (
              <div
                {...attributes}
                {...listeners}
                className="absolute top-2 left-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
              >
                <div className="bg-background border rounded p-1 shadow-sm">
                  <GripVertical className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            )}
            
            {/* Control buttons in top-right corner */}
            <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
              {/* Edit button (always visible) */}
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => openWidgetSelector(index)}
                aria-label="Edit widget"
              >
                <Edit className="h-4 w-4" />
              </Button>
              
              {/* Delete button (only in layout mode) */}
              {isLayoutMode && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={() => handleRemoveWidget(index)}
                  aria-label="Remove widget"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  // Render mini preview of widgets for selector dialog
  const renderWidgetPreview = (widgetId: string) => {
    switch (widgetId) {
      case 'revenue-summary':
        return (
          <div className="h-24 mb-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyRevenueData.slice(0, 7)} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        );

      case 'top-items':
        return (
          <div className="h-24 mb-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topSellingItems.slice(0, 4)} layout="horizontal" margin={{ top: 5, right: 5, left: 40, bottom: 5 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} />
                <Bar dataKey="orders" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        );

      case 'staff-performance':
        return (
          <div className="h-24 mb-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={staffSalesData.slice(0, 4)} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis hide />
                <Bar dataKey="sales" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        );

      case 'table-utilization':
        return (
          <div className="h-24 mb-2 flex items-center justify-center bg-muted/50 rounded">
            <div className="text-center">
              <div className="text-lg font-bold">83%</div>
              <div className="text-xs text-muted-foreground">Utilization</div>
            </div>
          </div>
        );

      case 'category-breakdown':
        return (
          <div className="h-24 mb-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={20}
                  outerRadius={35}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        );

      case 'channel-analytics':
        return (
          <div className="h-24 mb-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={channelData} margin={{ top: 5, right: 5, left: 5, bottom: 15 }}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis hide />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        );

      case 'inventory-alerts':
        return (
          <div className="h-24 mb-2 space-y-1">
            <div className="flex items-center justify-between p-2 bg-red-50 border border-red-200 rounded text-xs">
              <div className="flex items-center space-x-1">
                <AlertTriangle className="h-3 w-3 text-red-600" />
                <span>Chicken Breast</span>
              </div>
              <Badge variant="destructive" className="text-xs px-1 py-0">5kg</Badge>
            </div>
            <div className="flex items-center justify-between p-2 bg-yellow-50 border border-yellow-200 rounded text-xs">
              <div className="flex items-center space-x-1">
                <AlertTriangle className="h-3 w-3 text-yellow-600" />
                <span>Pasta</span>
              </div>
              <Badge variant="secondary" className="text-xs px-1 py-0">12kg</Badge>
            </div>
          </div>
        );

      case 'financial-overview':
        return (
          <div className="h-24 mb-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={[
                  { name: 'Rev', value: 132 },
                  { name: 'Cost', value: 94 },
                  { name: 'Profit', value: 37 }
                ]} 
                margin={{ top: 5, right: 5, left: 5, bottom: 15 }}
              >
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis hide />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        );

      default:
        return (
          <div className="h-24 mb-2 flex items-center justify-center bg-muted/50 rounded">
            <div className="text-center">
              <BarChart2 className="h-6 w-6 mx-auto mb-1 text-muted-foreground" />
              <div className="text-xs text-muted-foreground">Preview</div>
            </div>
          </div>
        );
    }
  };

  // Render selected widget component
  const renderSelectedWidget = (widgetId: string) => {
    switch (widgetId) {
      case 'revenue-summary':
        return (
          <Card className="h-[400px]">
            <CardHeader>
              <CardTitle className="text-lg font-medium">Revenue Summary</CardTitle>
            </CardHeader>
            <CardContent className="h-[calc(100%-4rem)]">
              <div className="h-[200px] mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyRevenueData.slice(0, 7)} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" hide />
                    <YAxis hide />
                    <Tooltip formatter={(value) => `£${value.toLocaleString()}`} />
                    <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-muted p-3 rounded-lg">
                  <div className="text-sm text-muted-foreground">Total Revenue</div>
                  <div className="text-xl font-bold">£132,000</div>
                  <div className="text-xs text-green-600 mt-1">↑ 8.2%</div>
                </div>
                <div className="bg-muted p-3 rounded-lg">
                  <div className="text-sm text-muted-foreground">Average Daily</div>
                  <div className="text-xl font-bold">£4,400</div>
                  <div className="text-xs text-green-600 mt-1">↑ 5.7%</div>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case 'top-items':
        return (
          <Card className="h-[400px]">
            <CardHeader>
              <CardTitle className="text-lg font-medium">Top-Selling Items</CardTitle>
            </CardHeader>
            <CardContent className="h-[calc(100%-4rem)]">
              <div className="h-[200px] mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topSellingItems.slice(0, 5)} layout="horizontal" margin={{ top: 5, right: 5, left: 60, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(value) => `${value} orders`} />
                    <Bar dataKey="orders" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {topSellingItems.slice(0, 2).map((item, index) => (
                  <div key={index} className="flex justify-between items-center text-sm">
                    <span className="font-medium">{item.name}</span>
                    <span className="text-muted-foreground">£{item.revenue.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );

      case 'staff-performance':
        return (
          <Card className="h-[400px]">
            <CardHeader>
              <CardTitle className="text-lg font-medium">Staff Performance</CardTitle>
            </CardHeader>
            <CardContent className="h-[calc(100%-4rem)]">
              <div className="h-[200px] mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={staffSalesData.slice(0, 4)} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis hide />
                    <Tooltip formatter={(value) => `£${value.toLocaleString()}`} />
                    <Bar dataKey="sales" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {staffSalesData.slice(0, 2).map((staff, index) => (
                  <div key={index} className="flex justify-between items-center text-sm">
                    <span className="font-medium">{staff.name}</span>
                    <div className="text-right">
                      <div className="font-bold">£{staff.sales.toLocaleString()}</div>
                      <div className="text-muted-foreground">{staff.rating}⭐</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );

      case 'table-utilization':
        return (
          <Card className="h-[400px]">
            <CardHeader>
              <CardTitle className="text-lg font-medium">Table Utilization</CardTitle>
            </CardHeader>
            <CardContent className="h-[calc(100%-4rem)] flex items-center justify-center">
              <div className="grid grid-cols-3 gap-4 text-center w-full">
                <div>
                  <div className="text-2xl font-bold">83%</div>
                  <div className="text-sm text-muted-foreground">Utilization</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">38x</div>
                  <div className="text-sm text-muted-foreground">Avg Turnover</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">85m</div>
                  <div className="text-sm text-muted-foreground">Avg Duration</div>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case 'category-breakdown':
        return (
          <Card className="h-[400px]">
            <CardHeader>
              <CardTitle className="text-lg font-medium">Category Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="h-[calc(100%-4rem)]">
              <div className="h-[200px] mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value, name) => [`${value}%`, name]} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {categoryData.slice(0, 3).map((category, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span>{category.name}</span>
                    </div>
                    <span className="font-medium">{category.value}%</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );

      case 'channel-analytics':
        return (
          <Card className="h-[400px]">
            <CardHeader>
              <CardTitle className="text-lg font-medium">Sales Channels</CardTitle>
            </CardHeader>
            <CardContent className="h-[calc(100%-4rem)]">
              <div className="h-[200px] mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={channelData} margin={{ top: 5, right: 5, left: 5, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis hide />
                    <Tooltip formatter={(value) => [`${value}%`, 'Share']} />
                    <Bar dataKey="value" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {channelData.slice(0, 2).map((channel, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span>{channel.name}</span>
                    </div>
                    <span className="font-medium">{channel.value}%</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );

      case 'inventory-alerts':
        return (
          <Card className="h-[400px]">
            <CardHeader>
              <CardTitle className="text-lg font-medium">Inventory Alerts</CardTitle>
            </CardHeader>
            <CardContent className="h-[calc(100%-4rem)]">
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    <span className="text-sm font-medium">Chicken Breast</span>
                  </div>
                  <Badge variant="destructive" className="text-xs">5kg left</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    <span className="text-sm font-medium">Pasta (Penne)</span>
                  </div>
                  <Badge variant="secondary" className="text-xs">12kg left</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    <span className="text-sm font-medium">Tomatoes</span>
                  </div>
                  <Badge variant="destructive" className="text-xs">8kg left</Badge>
                </div>
                <div className="mt-4 p-3 bg-muted rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Total Alerts</span>
                    <span className="font-bold text-red-600">8 items</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case 'financial-overview':
        return (
          <Card className="h-[400px]">
            <CardHeader>
              <CardTitle className="text-lg font-medium">Financial Overview</CardTitle>
            </CardHeader>
            <CardContent className="h-[calc(100%-4rem)]">
              <div className="h-[200px] mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart 
                    data={[
                      { name: 'Revenue', value: 132000, color: '#10b981' },
                      { name: 'Costs', value: 94500, color: '#ef4444' },
                      { name: 'Profit', value: 37500, color: '#3b82f6' }
                    ]} 
                    margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis hide />
                    <Tooltip formatter={(value) => `£${value.toLocaleString()}`} />
                    <Bar dataKey="value" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <div className="text-sm font-bold text-green-600">28.5%</div>
                  <div className="text-xs text-muted-foreground">Margin</div>
                </div>
                <div>
                  <div className="text-sm font-bold text-blue-600">£37.5k</div>
                  <div className="text-xs text-muted-foreground">Profit</div>
                </div>
                <div>
                  <div className="text-sm font-bold text-red-600">£94.5k</div>
                  <div className="text-xs text-muted-foreground">Costs</div>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      default:
        return (
          <Card>
            <CardContent className="flex items-center justify-center h-[200px]">
              <p className="text-muted-foreground">Widget not found</p>
            </CardContent>
          </Card>
        );
    }
  };

  const handleDateRangeChange = (range: { from: Date; to: Date }) => {
    setDateRange(range);
    logger.userAction("date range changed", "Analytics", { range });
    // Data will be refetched automatically due to useEffect dependency
  };

  // Loading component
  const LoadingSpinner = () => (
    <div className="flex items-center justify-center p-8">
      <Loader2 className="h-8 w-8 animate-spin" />
      <span className="ml-2">Loading analytics data...</span>
    </div>
  );

  // Error component
  // Components removed for clean frontend-only operation

  return (
    <Layout title="Analytics" requiredRoles={["admin"]}>
      <div className="flex flex-col gap-4 px-2 sm:px-4 lg:px-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="w-full sm:w-auto">
            {/* Clean interface - no status indicators */}
          </div>
          <div className="w-full sm:w-auto">
            <DateRangeSelector onRangeChange={handleDateRangeChange} />
          </div>
        </div>

        {/* Loading State */}
        {isLoading && <LoadingSpinner />}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          {/* Mobile & Tablet Dropdown Navigation */}
          <div className="block lg:hidden mb-4">
            <Select value={activeTab} onValueChange={setActiveTab}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select Analytics View" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="overview">Overview</SelectItem>
                <SelectItem value="revenue">Revenue</SelectItem>
                <SelectItem value="items">Items</SelectItem>
                <SelectItem value="categories">Categories</SelectItem>
                <SelectItem value="channels">Channels</SelectItem>
                <SelectItem value="staff">Staff</SelectItem>
                <SelectItem value="tables">Tables</SelectItem>
                <SelectItem value="inventory">Inventory</SelectItem>
                <SelectItem value="financial">Financial</SelectItem>
                <SelectItem value="forecasts">Forecasts</SelectItem>
                <SelectItem value="advanced-forecast">Advanced Forecast</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Desktop Horizontal Tabs */}
          <div className="hidden lg:block w-full overflow-x-auto scrollbar-hide">
            <TabsList className="flex w-max min-w-full gap-1 p-1">
              <TabsTrigger value="overview" className="text-xs sm:text-sm whitespace-nowrap px-3">Overview</TabsTrigger>
              <TabsTrigger value="revenue" className="text-xs sm:text-sm whitespace-nowrap px-3">Revenue</TabsTrigger>
              <TabsTrigger value="items" className="text-xs sm:text-sm whitespace-nowrap px-3">Items</TabsTrigger>
              <TabsTrigger value="categories" className="text-xs sm:text-sm whitespace-nowrap px-3">Categories</TabsTrigger>
              <TabsTrigger value="channels" className="text-xs sm:text-sm whitespace-nowrap px-3">Channels</TabsTrigger>
              <TabsTrigger value="staff" className="text-xs sm:text-sm whitespace-nowrap px-3">Staff</TabsTrigger>
              <TabsTrigger value="tables" className="text-xs sm:text-sm whitespace-nowrap px-3">Tables</TabsTrigger>
              <TabsTrigger value="inventory" className="text-xs sm:text-sm whitespace-nowrap px-3">Inventory</TabsTrigger>
              <TabsTrigger value="financial" className="text-xs sm:text-sm whitespace-nowrap px-3">Financial</TabsTrigger>
              <TabsTrigger value="forecasts" className="text-xs sm:text-sm whitespace-nowrap px-3">Forecasts</TabsTrigger>
              <TabsTrigger value="advanced-forecast" className="text-xs sm:text-sm whitespace-nowrap px-3">Advanced Forecast</TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value="overview" className="space-y-4 sm:space-y-6">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold">Analytics Overview</h2>
                <p className="text-sm sm:text-base text-muted-foreground">Customize your dashboard with the analytics that matter to you</p>
              </div>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full lg:w-auto">
                {isLayoutMode && (
                  <Button variant="outline" size="sm" onClick={handleAddWidgetSlot} className="w-full sm:w-auto">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Widget
                  </Button>
                )}
                <Button variant="outline" size="sm" onClick={toggleLayoutMode} className="w-full sm:w-auto">
                  <Settings className="h-4 w-4 mr-2" />
                  {isLayoutMode ? 'Done' : 'Customize Layout'}
                </Button>
              </div>
            </div>

            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={selectedWidgets.map((_, index) => `widget-${index}`)}
                strategy={verticalListSortingStrategy}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {selectedWidgets.map((widgetId, index) => (
                    <SortableWidget 
                      key={`widget-${index}`}
                      id={`widget-${index}`}
                      index={index}
                      widgetId={widgetId}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>

            {/* Global widget selector dialog */}
            <Dialog open={isWidgetSelectorOpen} onOpenChange={(open) => { if (!open) closeWidgetSelector(); }}>
              <DialogContent className="max-w-[95vw] sm:max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-lg sm:text-xl">Choose an Analytics Widget</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                  {availableWidgets.map((widget) => (
                    <Card
                      key={widget.id}
                      className="cursor-pointer hover:shadow-md transition-shadow border-2 hover:border-primary/50"
                      onClick={() => handleWidgetSelect(widget.id)}
                    >
                      <CardContent className="p-3 sm:p-4">
                        {renderWidgetPreview(widget.id)}
                        <h4 className="font-medium mb-1 text-sm sm:text-base">{widget.name}</h4>
                        <p className="text-xs text-muted-foreground">{widget.description}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </DialogContent>
            </Dialog>
          </TabsContent>
          
          <TabsContent value="revenue" className="space-y-4 sm:space-y-6">
            <div className="space-y-4 sm:space-y-6">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                <div className="flex gap-2 sm:gap-4 w-full lg:w-auto overflow-x-auto lg:overflow-x-visible scrollbar-hide">
                  <Select defaultValue="sales" onValueChange={setReportType}>
                    <SelectTrigger className="w-[200px] flex-shrink-0">
                      <SelectValue placeholder="Report Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sales">Revenue Reports</SelectItem>
                      <SelectItem value="items">Item Analysis</SelectItem>
                      <SelectItem value="categories">Category Performance</SelectItem>
                      <SelectItem value="channels">Channel Analytics</SelectItem>
                      <SelectItem value="staff">Staff Performance</SelectItem>
                      <SelectItem value="customers">Customer Insights</SelectItem>
                      <SelectItem value="tables">Table Analytics</SelectItem>
                      <SelectItem value="inventory">Inventory Reports</SelectItem>
                      <SelectItem value="financial">Financial Summary</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={timeFrame} onValueChange={(value: "daily" | "weekly" | "monthly") => setTimeFrame(value)}>
                    <SelectTrigger className="w-[150px] flex-shrink-0">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>

                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        id="date"
                        variant={"outline"}
                        className={cn(
                          "w-[280px] flex-shrink-0 justify-start text-left font-normal",
                          !reportDateRange && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {reportDateRange?.from ? (
                          reportDateRange.to ? (
                            <>
                              {format(reportDateRange.from, "LLL dd, y")} -{" "}
                              {format(reportDateRange.to, "LLL dd, y")}
                            </>
                          ) : (
                            format(reportDateRange.from, "LLL dd, y")
                          )
                        ) : (
                          <span>Pick a date range</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        initialFocus
                        mode="range"
                        defaultMonth={reportDateRange?.from}
                        selected={reportDateRange}
                        onSelect={(range) => setReportDateRange(range as { from: Date; to: Date })}
                        numberOfMonths={2}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <Button onClick={handleExportReport} variant="outline" className="w-full lg:w-auto">
                  <Download className="mr-2 h-4 w-4" />
                  Export Report
                </Button>
              </div>

              {/* Top KPI cards spanning full width */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <Card>
                  <CardContent className="p-3 sm:p-4">
                    <div className="text-xs sm:text-sm text-muted-foreground">Total Revenue</div>
                    <div className="text-lg sm:text-2xl font-bold">£132,000</div>
                    <div className="text-xs text-green-600 mt-1">↑ 8.2% vs last period</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-3 sm:p-4">
                    <div className="text-xs sm:text-sm text-muted-foreground">Average Daily</div>
                    <div className="text-lg sm:text-2xl font-bold">£4,400</div>
                    <div className="text-xs text-green-600 mt-1">↑ 5.7% vs last period</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-3 sm:p-4">
                    <div className="text-xs sm:text-sm text-muted-foreground">Orders</div>
                    <div className="text-lg sm:text-2xl font-bold">1,842</div>
                    <div className="text-xs text-green-600 mt-1">↑ 3.2% vs last period</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-3 sm:p-4">
                    <div className="text-xs sm:text-sm text-muted-foreground">Avg. Order Value</div>
                    <div className="text-lg sm:text-2xl font-bold">£71.66</div>
                    <div className="text-xs text-green-600 mt-1">↑ 4.8% vs last period</div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0 pb-2">
                  <CardTitle className="text-base sm:text-lg font-medium">
                    {timeFrame === "daily" ? "Daily" : timeFrame === "weekly" ? "Weekly" : "Monthly"} Revenue
                  </CardTitle>
                  <Badge variant="outline" className="text-xs">
                    {timeFrame === "daily" ? "Last 7 days" : timeFrame === "weekly" ? "Last 4 weeks" : "Last 6 months"}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <div className="h-[250px] sm:h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={getRevenueData()}
                        margin={{ top: 20, right: 10, left: 10, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" fontSize={12} />
                        <YAxis tickFormatter={(value) => `£${value.toLocaleString()}`} fontSize={12} />
                        <Tooltip formatter={(value) => `£${value.toLocaleString()}`} />
                        <Legend />
                        <Bar dataKey="revenue" fill="#3b82f6" name="Current Period" />
                        <Bar dataKey="lastPeriod" fill="#93c5fd" name="Previous Period" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base sm:text-lg font-medium">Revenue Trends</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[250px] sm:h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={monthlyRevenueData}
                          margin={{ top: 20, right: 10, left: 10, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" fontSize={12} />
                          <YAxis tickFormatter={(value) => `£${(value/1000).toFixed(0)}k`} fontSize={12} />
                          <Tooltip formatter={(value) => `£${value.toLocaleString()}`} />
                          <Legend />
                          <Line type="monotone" dataKey="revenue" stroke="#3b82f6" name="Revenue" strokeWidth={2} />
                          <Line type="monotone" dataKey="lastPeriod" stroke="#93c5fd" name="Previous Year" strokeWidth={2} strokeDasharray="5 5" />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base sm:text-lg font-medium">Revenue Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <ul className="space-y-2">
                        <li className="flex justify-between text-sm">
                          <span>Food</span>
                          <span className="font-medium">£92,400 (70%)</span>
                        </li>
                        <li className="flex justify-between text-sm">
                          <span>Beverages</span>
                          <span className="font-medium">£26,400 (20%)</span>
                        </li>
                        <li className="flex justify-between text-sm">
                          <span>Other</span>
                          <span className="font-medium">£13,200 (10%)</span>
                        </li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="items" className="space-y-4 sm:space-y-6">
            {/* KPIs row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="text-xs sm:text-sm text-muted-foreground">Total Items Sold</div>
                  <div className="text-lg sm:text-2xl font-bold">1,523</div>
                  <div className="text-xs text-green-600 mt-1">↑ 7.3%</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="text-xs sm:text-sm text-muted-foreground">Avg Item Price</div>
                  <div className="text-lg sm:text-2xl font-bold">£18.45</div>
                  <div className="text-xs text-green-600 mt-1">↑ 2.1%</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="text-xs sm:text-sm text-muted-foreground">Items per Order</div>
                  <div className="text-lg sm:text-2xl font-bold">2.8</div>
                  <div className="text-xs text-red-600 mt-1">↓ 1.2%</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="text-xs sm:text-sm text-muted-foreground">Top Item Orders</div>
                  <div className="text-lg sm:text-2xl font-bold">78</div>
                  <div className="text-xs text-green-600 mt-1">Grilled Salmon</div>
                </CardContent>
              </Card>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg font-medium">Top-Selling Items</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[250px] sm:h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={topSellingItems}
                        margin={{ top: 20, right: 10, left: 10, bottom: 5 }}
                        layout="vertical"
                      >
                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                        <XAxis type="number" fontSize={12} />
                        <YAxis type="category" dataKey="name" width={80} fontSize={10} />
                        <Tooltip formatter={(value) => value} />
                        <Legend />
                        <Bar dataKey="orders" fill="#3b82f6" name="Orders" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-4 overflow-x-auto scrollbar-hide">
                    <table className="w-full text-xs sm:text-sm" style={{ minWidth: '400px' }}>
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2">Item</th>
                          <th className="text-right py-2">Orders</th>
                          <th className="text-right py-2">Revenue</th>
                        </tr>
                      </thead>
                      <tbody>
                        {topSellingItems.map((item, index) => (
                          <tr key={index} className="border-b">
                            <td className="py-2 text-xs sm:text-sm">{item.name}</td>
                            <td className="text-right py-2">{item.orders}</td>
                            <td className="text-right py-2">£{item.revenue.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg font-medium">Least-Selling Items</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[250px] sm:h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={leastSellingItems}
                        margin={{ top: 20, right: 10, left: 10, bottom: 5 }}
                        layout="vertical"
                      >
                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                        <XAxis type="number" fontSize={12} />
                        <YAxis type="category" dataKey="name" width={80} fontSize={10} />
                        <Tooltip formatter={(value) => value} />
                        <Legend />
                        <Bar dataKey="orders" fill="#ef4444" name="Orders" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-4 overflow-x-auto scrollbar-hide">
                    <table className="w-full text-xs sm:text-sm" style={{ minWidth: '400px' }}>
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2">Item</th>
                          <th className="text-right py-2">Orders</th>
                          <th className="text-right py-2">Revenue</th>
                        </tr>
                      </thead>
                      <tbody>
                        {leastSellingItems.map((item, index) => (
                          <tr key={index} className="border-b">
                            <td className="py-2 text-xs sm:text-sm">{item.name}</td>
                            <td className="text-right py-2">{item.orders}</td>
                            <td className="text-right py-2">£{item.revenue.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg font-medium">Upsell Opportunities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-3 sm:p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h4 className="font-medium text-blue-900 mb-2 text-sm sm:text-base">Recommended Upsell Strategies</h4>
                  <ul className="space-y-2 text-xs sm:text-sm text-blue-800">
                    <li>• Pair "Caesar Salad" with appetizers (+£5.50 avg order value)</li>
                    <li>• Suggest desserts with main courses (+£7.20 avg order value)</li>
                    <li>• Bundle beverages with meals (+£3.80 avg order value)</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="categories" className="space-y-4 sm:space-y-6">
            {/* KPIs row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="text-xs sm:text-sm text-muted-foreground">Total Categories</div>
                  <div className="text-lg sm:text-2xl font-bold">4</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="text-xs sm:text-sm text-muted-foreground">Top Category</div>
                  <div className="text-lg sm:text-2xl font-bold">Main Course</div>
                  <div className="text-xs text-muted-foreground mt-1">45% of revenue</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="text-xs sm:text-sm text-muted-foreground">Avg Category Share</div>
                  <div className="text-lg sm:text-2xl font-bold">25%</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="text-xs sm:text-sm text-muted-foreground">Top Category Revenue</div>
                  <div className="text-lg sm:text-2xl font-bold">£22,500</div>
                </CardContent>
              </Card>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg font-medium">Revenue by Category</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[250px] sm:h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {categoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value, name) => [`${value}%`, name]} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg font-medium">Category Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 sm:space-y-4">
                    {categoryData.map((category, index) => (
                      <div key={index} className="flex items-center justify-between p-2 sm:p-3 bg-muted rounded-lg">
                        <div className="flex items-center space-x-2 sm:space-x-3">
                          <div
                            className="w-3 h-3 sm:w-4 sm:h-4 rounded-full"
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          <span className="font-medium text-sm sm:text-base">{category.name}</span>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-sm sm:text-base">£{category.revenue.toLocaleString()}</div>
                          <div className="text-xs text-muted-foreground">{category.value}%</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="channels" className="space-y-4 sm:space-y-6">
            {/* KPIs row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
              <Card>
                <CardContent className="p-3 sm:p-4 lg:p-6">
                  <div className="text-xs sm:text-sm text-muted-foreground">Total Channels</div>
                  <div className="text-lg sm:text-xl lg:text-2xl font-bold">4</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4 lg:p-6">
                  <div className="text-xs sm:text-sm text-muted-foreground">Top Channel</div>
                  <div className="text-lg sm:text-xl lg:text-2xl font-bold">Dine-in</div>
                  <div className="text-xs sm:text-sm text-muted-foreground mt-1">60% share</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4 lg:p-6">
                  <div className="text-xs sm:text-sm text-muted-foreground">Smallest Channel</div>
                  <div className="text-lg sm:text-xl lg:text-2xl font-bold">Online</div>
                  <div className="text-xs sm:text-sm text-muted-foreground mt-1">5% share</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4 lg:p-6">
                  <div className="text-xs sm:text-sm text-muted-foreground">Top Channel Revenue</div>
                  <div className="text-lg sm:text-xl lg:text-2xl font-bold">£30,000</div>
                </CardContent>
              </Card>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <Card>
                <CardHeader className="p-3 sm:p-4 lg:p-6">
                  <CardTitle className="text-base sm:text-lg lg:text-xl font-medium">Revenue by Channel</CardTitle>
                </CardHeader>
                <CardContent className="p-3 sm:p-4 lg:p-6">
                  <div className="h-[200px] sm:h-[250px] md:h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={channelData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => {
                            if (typeof window !== 'undefined' && window.innerWidth < 640) {
                              return `${(percent * 100).toFixed(0)}%`;
                            }
                            return `${name} ${(percent * 100).toFixed(0)}%`;
                          }}
                          outerRadius="70%"
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {channelData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(value, name) => [`${value}%`, name]}
                          contentStyle={{
                            fontSize: '12px',
                            padding: '8px',
                            borderRadius: '6px'
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="p-3 sm:p-4 lg:p-6">
                  <CardTitle className="text-base sm:text-lg lg:text-xl font-medium">Channel Performance</CardTitle>
                </CardHeader>
                <CardContent className="p-3 sm:p-4 lg:p-6">
                  <div className="space-y-3 sm:space-y-4">
                    {channelData.map((channel, index) => (
                      <div key={index} className="flex items-center justify-between p-2 sm:p-3 lg:p-4 bg-muted rounded-lg">
                        <div className="flex items-center space-x-2 sm:space-x-3">
                          <div
                            className="w-3 h-3 sm:w-4 sm:h-4 rounded-full"
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          <span className="text-sm sm:text-base font-medium">{channel.name}</span>
                        </div>
                        <div className="text-right">
                          <div className="text-sm sm:text-base lg:text-lg font-bold">£{channel.revenue.toLocaleString()}</div>
                          <div className="text-xs sm:text-sm text-muted-foreground">{channel.value}%</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="staff" className="space-y-4 sm:space-y-6">
            {/* KPIs row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="text-xs sm:text-sm text-muted-foreground">Total Staff</div>
                  <div className="text-lg sm:text-2xl font-bold">5</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="text-xs sm:text-sm text-muted-foreground">Top Seller</div>
                  <div className="text-lg sm:text-2xl font-bold">£13,200</div>
                  <div className="text-xs text-muted-foreground mt-1">Robert</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="text-xs sm:text-sm text-muted-foreground">Avg Rating</div>
                  <div className="text-lg sm:text-2xl font-bold">4.5⭐</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="text-xs sm:text-sm text-muted-foreground">Total Upsells</div>
                  <div className="text-lg sm:text-2xl font-bold">134</div>
                </CardContent>
              </Card>
            </div>
            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg font-medium">Staff Sales Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[250px] sm:h-[300px] mb-4 sm:mb-6">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={staffSalesData}
                      margin={{ top: 20, right: 10, left: 10, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" fontSize={12} />
                      <YAxis tickFormatter={(value) => `£${(value/1000).toFixed(0)}k`} fontSize={12} />
                      <Tooltip formatter={(value) => `£${value.toLocaleString()}`} />
                      <Legend />
                      <Bar dataKey="sales" fill="#3b82f6" name="Sales" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="overflow-x-auto scrollbar-hide">
                  <table className="w-full text-xs sm:text-sm" style={{ minWidth: '600px' }}>
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 px-2 min-w-[100px]">Staff Member</th>
                        <th className="text-right py-2 px-2 min-w-[80px]">Sales</th>
                        <th className="text-right py-2 px-2 min-w-[80px]">Tables Served</th>
                        <th className="text-right py-2 px-2 min-w-[80px]">Avg Rating</th>
                        <th className="text-right py-2 px-2 min-w-[80px]">Upsells</th>
                      </tr>
                    </thead>
                    <tbody>
                      {staffSalesData.map((staff, index) => (
                        <tr key={index} className="border-b">
                          <td className="py-2 px-2 font-medium">{staff.name}</td>
                          <td className="text-right py-2 px-2">£{staff.sales.toLocaleString()}</td>
                          <td className="text-right py-2 px-2">{staff.tables}</td>
                          <td className="text-right py-2 px-2">{staff.rating}⭐</td>
                          <td className="text-right py-2 px-2">{staff.upsells}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg font-medium">Tables Served vs Sales</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[250px] sm:h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={staffSalesData} margin={{ top: 20, right: 10, left: 10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" fontSize={12} />
                        <YAxis yAxisId="left" tickFormatter={(v) => `£${(v/1000).toFixed(0)}k`} fontSize={12} />
                        <YAxis yAxisId="right" orientation="right" fontSize={12} />
                        <Tooltip formatter={(v, n) => [n === 'sales' ? `£${Number(v).toLocaleString()}` : v, n === 'sales' ? 'Sales' : 'Tables']} />
                        <Legend />
                        <Bar yAxisId="right" dataKey="tables" fill="#93c5fd" name="Tables" />
                        <Line yAxisId="left" type="monotone" dataKey="sales" stroke="#3b82f6" strokeWidth={2} name="Sales" />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg font-medium">Revenue per Table (by Staff)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[250px] sm:h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={staffSalesData.map(s => ({ name: s.name, revPerTable: (s.sales / Math.max(1, s.tables)) }))} margin={{ top: 20, right: 10, left: 10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" fontSize={12} />
                        <YAxis tickFormatter={(v) => `£${v.toFixed(0)}`} fontSize={12} />
                        <Tooltip formatter={(v) => `£${Number(v).toFixed(0)}`} />
                        <Legend />
                        <Bar dataKey="revPerTable" fill="#10b981" name="£ / Table" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg font-medium">Salary vs Revenue Generated</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[250px] sm:h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={staffSalesData} margin={{ top: 20, right: 10, left: 10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" fontSize={12} />
                        <YAxis yAxisId="left" tickFormatter={(v) => `£${(v/1000).toFixed(0)}k`} fontSize={12} />
                        <YAxis yAxisId="right" orientation="right" tickFormatter={(v) => `£${v.toFixed(0)}`} fontSize={12} />
                        <Tooltip formatter={(v, n) => `£${Number(v).toLocaleString()}`} />
                        <Legend />
                        <Bar yAxisId="right" dataKey="salary" fill="#ef4444" name="Salary" />
                        <Line yAxisId="left" type="monotone" dataKey="sales" stroke="#3b82f6" strokeWidth={2} name="Revenue" />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg font-medium">Tips & Service Charge by Staff</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[250px] sm:h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={staffSalesData} margin={{ top: 20, right: 10, left: 10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" fontSize={12} />
                        <YAxis tickFormatter={(v) => `£${v.toFixed(0)}`} fontSize={12} />
                        <Tooltip formatter={(v, n) => `£${Number(v).toFixed(0)}`} />
                        <Legend />
                        <Bar dataKey="tips" fill="#f59e0b" name="Tips" />
                        <Bar dataKey="serviceCharge" fill="#6366f1" name="Service Charge" />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="tables" className="space-y-4 sm:space-y-6">
            {/* KPIs row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
              <Card>
                <CardContent className="p-3 sm:p-4 lg:p-6">
                  <div className="text-xs sm:text-sm text-muted-foreground">Avg Utilization</div>
                  <div className="text-lg sm:text-xl lg:text-2xl font-bold">83%</div>
                  <div className="text-xs sm:text-sm text-green-600 mt-1">↑ 4.2%</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4 lg:p-6">
                  <div className="text-xs sm:text-sm text-muted-foreground">Avg Turnover</div>
                  <div className="text-lg sm:text-xl lg:text-2xl font-bold">38x</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4 lg:p-6">
                  <div className="text-xs sm:text-sm text-muted-foreground">Avg Duration</div>
                  <div className="text-lg sm:text-xl lg:text-2xl font-bold">85m</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4 lg:p-6">
                  <div className="text-xs sm:text-sm text-muted-foreground">Total Tables</div>
                  <div className="text-lg sm:text-xl lg:text-2xl font-bold">24</div>
                </CardContent>
              </Card>
            </div>
            <Card>
              <CardHeader className="p-3 sm:p-4 lg:p-6">
                <CardTitle className="text-base sm:text-lg lg:text-xl font-medium">Table Turnover & Utilization</CardTitle>
              </CardHeader>
              <CardContent className="p-3 sm:p-4 lg:p-6">
                <div className="h-[250px] sm:h-[300px] lg:h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={tableTurnoverData}
                      margin={{ 
                        top: 20, 
                        right: 15, 
                        left: 10, 
                        bottom: 5 
                      }}
                      className="sm:ml-2 lg:ml-4"
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="name" 
                        tick={{ fontSize: 12 }}
                        className="text-xs sm:text-sm"
                      />
                      <YAxis 
                        yAxisId="left" 
                        domain={[0, 100]} 
                        tickFormatter={(value) => `${value}%`}
                        tick={{ fontSize: 11 }}
                        className="text-xs sm:text-sm"
                      />
                      <YAxis 
                        yAxisId="right" 
                        orientation="right"
                        tick={{ fontSize: 11 }}
                        className="text-xs sm:text-sm"
                      />
                      <Tooltip 
                        formatter={(value, name) => [
                          name === 'utilization' ? `${value}%` : `${value} times`,
                          name === 'utilization' ? 'Utilization' : 'Turnover'
                        ]}
                        contentStyle={{
                          fontSize: '12px',
                          padding: '8px',
                          borderRadius: '6px'
                        }}
                      />
                      <Legend 
                        wrapperStyle={{ 
                          fontSize: '12px',
                          paddingTop: '10px'
                        }}
                      />
                      <Area yAxisId="left" type="monotone" dataKey="utilization" fill="#93c5fd" stroke="#3b82f6" name="Utilization %" />
                      <Line yAxisId="right" type="monotone" dataKey="turnover" stroke="#ef4444" strokeWidth={2} name="Turnover Rate" />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="inventory" className="space-y-4 sm:space-y-6">
            {/* KPIs row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="text-xs sm:text-sm text-muted-foreground">Total Items</div>
                  <div className="text-lg sm:text-xl lg:text-2xl font-bold">156</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="text-xs sm:text-sm text-muted-foreground">Low Stock</div>
                  <div className="text-lg sm:text-xl lg:text-2xl font-bold text-red-600">8</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="text-xs sm:text-sm text-muted-foreground">Inventory Value</div>
                  <div className="text-lg sm:text-xl lg:text-2xl font-bold">£18,450</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="text-xs sm:text-sm text-muted-foreground">Weekly Usage</div>
                  <div className="text-lg sm:text-xl lg:text-2xl font-bold">£4,200</div>
                </CardContent>
              </Card>
            </div>
            <Card>
              <CardHeader className="p-3 sm:p-4">
                <CardTitle className="text-base sm:text-lg font-medium">Inventory Usage Trends</CardTitle>
              </CardHeader>
              <CardContent className="p-3 sm:p-4">
                <div className="h-[250px] sm:h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={dailyRevenueData}
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Area type="monotone" dataKey="revenue" stackId="1" stroke="#3b82f6" fill="#3b82f6" name="Ingredient Usage" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <Card>
                <CardHeader className="p-3 sm:p-4">
                  <CardTitle className="text-base sm:text-lg font-medium">Low Stock Alerts</CardTitle>
                </CardHeader>
                <CardContent className="p-3 sm:p-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 sm:p-4 bg-red-50 border border-red-200 rounded-lg space-x-2 sm:space-x-3">
                      <div className="flex items-center space-x-2 sm:space-x-3">
                        <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-red-600 flex-shrink-0" />
                        <span className="text-sm sm:text-base">Chicken Breast</span>
                      </div>
                      <Badge variant="destructive" className="text-xs sm:text-sm">5kg left</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 sm:p-4 bg-yellow-50 border border-yellow-200 rounded-lg space-x-2 sm:space-x-3">
                      <div className="flex items-center space-x-2 sm:space-x-3">
                        <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-600 flex-shrink-0" />
                        <span className="text-sm sm:text-base">Pasta (Penne)</span>
                      </div>
                      <Badge variant="secondary" className="text-xs sm:text-sm">12kg left</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 sm:p-4 bg-red-50 border border-red-200 rounded-lg space-x-2 sm:space-x-3">
                      <div className="flex items-center space-x-2 sm:space-x-3">
                        <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-red-600 flex-shrink-0" />
                        <span className="text-sm sm:text-base">Tomatoes</span>
                      </div>
                      <Badge variant="destructive" className="text-xs sm:text-sm">8kg left</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="p-3 sm:p-4">
                  <CardTitle className="text-base sm:text-lg font-medium">Inventory Summary</CardTitle>
                </CardHeader>
                <CardContent className="p-3 sm:p-4">
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3 sm:gap-4">
                      <div className="bg-muted p-3 sm:p-4 rounded-lg">
                        <div className="text-xs sm:text-sm text-muted-foreground">Total Items</div>
                        <div className="text-lg sm:text-xl lg:text-2xl font-bold">156</div>
                      </div>
                      <div className="bg-muted p-3 sm:p-4 rounded-lg">
                        <div className="text-xs sm:text-sm text-muted-foreground">Low Stock</div>
                        <div className="text-lg sm:text-xl lg:text-2xl font-bold text-red-600">8</div>
                      </div>
                      <div className="bg-muted p-3 sm:p-4 rounded-lg">
                        <div className="text-xs sm:text-sm text-muted-foreground">Value</div>
                        <div className="text-lg sm:text-xl lg:text-2xl font-bold">£18,450</div>
                      </div>
                      <div className="bg-muted p-3 sm:p-4 rounded-lg">
                        <div className="text-xs sm:text-sm text-muted-foreground">Weekly Usage</div>
                        <div className="text-lg sm:text-xl lg:text-2xl font-bold">£4,200</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Inventory Items Table */}
            <Card>
              <CardHeader className="p-3 sm:p-4 border-b">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <CardTitle className="text-base sm:text-lg font-medium">Inventory Items (12)</CardTitle>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1">Manage your restaurant's inventory, stock levels and suppliers</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button className="text-xs sm:text-sm bg-blue-100 text-blue-800 px-3 py-1.5 rounded-md hover:bg-blue-200 transition-colors">📋 All Items</button>
                    <button className="text-xs sm:text-sm bg-gray-100 text-gray-700 px-3 py-1.5 rounded-md hover:bg-gray-200 transition-colors">🏷️ Prep Items</button>
                    <button className="text-xs sm:text-sm bg-gray-100 text-gray-700 px-3 py-1.5 rounded-md hover:bg-gray-200 transition-colors">+ Add Item</button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto scrollbar-hide">
                  <table className="w-full text-xs sm:text-sm" style={{ minWidth: '600px' }}>
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="text-left py-3 px-4 font-medium min-w-[120px]">Item Name</th>
                        <th className="text-left py-3 px-4 font-medium min-w-[100px] hidden md:table-cell">Category</th>
                        <th className="text-center py-3 px-4 font-medium min-w-[100px]">Current Stock</th>
                        <th className="text-center py-3 px-4 font-medium min-w-[60px] hidden sm:table-cell">Unit</th>
                        <th className="text-center py-3 px-4 font-medium min-w-[80px]">Status</th>
                        <th className="text-left py-3 px-4 font-medium min-w-[140px] hidden lg:table-cell">Supplier</th>
                        <th className="text-right py-3 px-4 font-medium min-w-[100px]">Cost/Unit</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-4 font-medium">
                          <div>
                            <div>Tomatoes</div>
                            <div className="text-xs text-muted-foreground md:hidden">Vegetables</div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground hidden md:table-cell">Vegetables</td>
                        <td className="text-center py-3 px-4">25</td>
                        <td className="text-center py-3 px-4 hidden sm:table-cell">kg</td>
                        <td className="text-center py-3 px-4">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">Normal</span>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground hidden lg:table-cell">Fresh Farm Co.</td>
                        <td className="text-right py-3 px-4">£3.50</td>
                      </tr>
                      <tr className="border-b hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-4 font-medium">
                          <div>
                            <div>Chicken Breast</div>
                            <div className="text-xs text-muted-foreground md:hidden">Meat</div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground hidden md:table-cell">Meat</td>
                        <td className="text-center py-3 px-4">12</td>
                        <td className="text-center py-3 px-4 hidden sm:table-cell">kg</td>
                        <td className="text-center py-3 px-4">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-red-100 text-red-800">Low</span>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground hidden lg:table-cell">Premium Meats Ltd</td>
                        <td className="text-right py-3 px-4">£8.75</td>
                      </tr>
                      <tr className="border-b hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-4 font-medium">
                          <div>
                            <div>Olive Oil</div>
                            <div className="text-xs text-muted-foreground md:hidden">Cooking Oils</div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground hidden md:table-cell">Cooking Oils</td>
                        <td className="text-center py-3 px-4">8</td>
                        <td className="text-center py-3 px-4 hidden sm:table-cell">liters</td>
                        <td className="text-center py-3 px-4">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">Normal</span>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground hidden lg:table-cell">Mediterranean Imports</td>
                        <td className="text-right py-3 px-4">£12.00</td>
                      </tr>
                      <tr className="border-b hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-4 font-medium">
                          <div>
                            <div>Garlic</div>
                            <div className="text-xs text-muted-foreground md:hidden">Vegetables</div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground hidden md:table-cell">Vegetables</td>
                        <td className="text-center py-3 px-4">50</td>
                        <td className="text-center py-3 px-4 hidden sm:table-cell">pieces</td>
                        <td className="text-center py-3 px-4">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">Normal</span>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground hidden lg:table-cell">Fresh Farm Co.</td>
                        <td className="text-right py-3 px-4">£0.50</td>
                      </tr>
                      <tr className="border-b hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-4 font-medium">
                          <div>
                            <div>Italian Herbs</div>
                            <div className="text-xs text-muted-foreground md:hidden">Spice</div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground hidden md:table-cell">Spice</td>
                        <td className="text-center py-3 px-4">500</td>
                        <td className="text-center py-3 px-4 hidden sm:table-cell">grams</td>
                        <td className="text-center py-3 px-4">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">Normal</span>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground hidden lg:table-cell">Spice World</td>
                        <td className="text-right py-3 px-4">£0.05</td>
                      </tr>
                      <tr className="border-b hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-4 font-medium">
                          <div>
                            <div>Butter</div>
                            <div className="text-xs text-muted-foreground md:hidden">Dairy</div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground hidden md:table-cell">Dairy</td>
                        <td className="text-center py-3 px-4">2000</td>
                        <td className="text-center py-3 px-4 hidden sm:table-cell">grams</td>
                        <td className="text-center py-3 px-4">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">Normal</span>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground hidden lg:table-cell">Dairy Fresh Co.</td>
                        <td className="text-right py-3 px-4">£0.01</td>
                      </tr>
                      <tr className="border-b hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-4 font-medium">
                          <div>
                            <div>Fresh Herbs</div>
                            <div className="text-xs text-muted-foreground md:hidden">Vegetables</div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground hidden md:table-cell">Vegetables</td>
                        <td className="text-center py-3 px-4">300</td>
                        <td className="text-center py-3 px-4 hidden sm:table-cell">grams</td>
                        <td className="text-center py-3 px-4">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">Normal</span>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground hidden lg:table-cell">Fresh Farm Co.</td>
                        <td className="text-right py-3 px-4">£0.10</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="financial" className="space-y-6">
            {/* KPIs row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground">Revenue</div>
                  <div className="text-2xl font-bold">£132,000</div>
                  <div className="text-xs text-green-600 mt-1">↑ 8.2%</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground">Profit Margin</div>
                  <div className="text-2xl font-bold text-green-600">28.5%</div>
                  <div className="text-xs text-green-600 mt-1">↑ 2.3%</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground">Total Costs</div>
                  <div className="text-2xl font-bold text-red-600">£94,500</div>
                  <div className="text-xs text-red-600 mt-1">↑ 3.8%</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground">Net Profit</div>
                  <div className="text-2xl font-bold text-blue-600">£37,500</div>
                  <div className="text-xs text-green-600 mt-1">↑ 5.2%</div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-medium">Cost Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: "Food Costs", value: 35, amount: 33075 },
                          { name: "Labor", value: 30, amount: 28350 },
                          { name: "Rent & Utilities", value: 15, amount: 14175 },
                          { name: "Marketing", value: 8, amount: 7560 },
                          { name: "Other", value: 12, amount: 11340 }
                        ]}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value, name) => [`${value}%`, name]} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="forecasts" className="space-y-4">
            {/* KPIs row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="text-xs sm:text-sm text-muted-foreground">Avg Confidence (Next 7d)</div>
                  <div className="text-lg sm:text-2xl font-bold">~88%</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="text-xs sm:text-sm text-muted-foreground">Peak Staff Needed</div>
                  <div className="text-lg sm:text-2xl font-bold">18</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="text-xs sm:text-sm text-muted-foreground">Highest Day Projection</div>
                  <div className="text-lg sm:text-2xl font-bold">£2,600</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="text-xs sm:text-sm text-muted-foreground">Busiest Day</div>
                  <div className="text-lg sm:text-2xl font-bold">Next Saturday</div>
                </CardContent>
              </Card>
            </div>
            {!isLoading && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                <ForecastCard data={apiForecastData.length > 0 ? transformApiForecastToForecast(apiForecastData) : forecastData} title="Future Forecast" />
                <PopularItemsCard items={apiPopularItems.length > 0 ? apiPopularItems : mockMenuItems} />
              </div>
            )}
          </TabsContent>

          <TabsContent value="advanced-forecast" className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:gap-6">
              <SalesPredictionCard data={ninetyDayForecast} title="Sales Predictions (30/60/90 Days)" />

              <IngredientForecastCard data={forecastData} title="Ingredient Usage Forecast" />

              <SeasonalTrendCard data={forecastData} title="Seasonal Trend Analysis" />

              <RevenueProjectionCard data={forecastData} title="Revenue Projections" />
            </div>
          </TabsContent>
          
        </Tabs>
      </div>
    </Layout>
  );
};

export default Analytics;
