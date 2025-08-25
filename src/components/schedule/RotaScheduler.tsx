import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "@/components/ui/sonner";
import { Calendar, Clock, Users, DollarSign, TrendingUp, AlertCircle, CheckCircle, BarChart3 } from "lucide-react";
import { format, addDays, startOfWeek } from "date-fns";

interface StaffMember {
  id: number;
  first_name: string;
  last_name: string;
  position: string;
  hourly_rate?: number;
  employment_type: string;
  is_active: boolean;
}

interface GeneratedShift {
  staff_id: number;
  staff_name: string;
  position: string;
  day_of_week: string;
  date: string;
  start_time: string;
  end_time: string;
  hours: number;
  expected_revenue: number;
  cost: number;
  profit_margin: number;
}

interface RotaScheduleResponse {
  shifts: GeneratedShift[];
  summary: {
    period: string;
    total_staff: number;
    shifts_generated: number;
    average_profit_margin: number;
    peak_day: string;
  };
  optimization_metrics: {
    total_shifts: number;
    total_revenue: number;
    total_cost: number;
    overall_profit_margin: number;
    average_hours_per_staff: number;
    staff_utilization: Record<number, number>;
  };
}

interface AnalysisData {
  active_staff: number;
  staff_list: StaffMember[];
  upcoming_unavailabilities: number;
  unavailabilities: any[];
  customer_heatmap_sample: any[];
  total_heatmap_entries: number;
}

const RotaScheduler: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);
  const [generatedSchedule, setGeneratedSchedule] = useState<RotaScheduleResponse | null>(null);
  const [optimizationFactors, setOptimizationFactors] = useState<any>(null);
  
  // Schedule generation parameters
  const [weekStartDate, setWeekStartDate] = useState(format(startOfWeek(new Date()), 'yyyy-MM-dd'));
  const [minimumStaffPerHour, setMinimumStaffPerHour] = useState(2);
  const [maximumHoursPerWeek, setMaximumHoursPerWeek] = useState(40);
  const [revenueThreshold, setRevenueThreshold] = useState(100);

  // Load initial analysis data
  useEffect(() => {
    loadAnalysisData();
    loadOptimizationFactors();
  }, []);

  const loadAnalysisData = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('http://127.0.0.1:5001/rota-scheduler/analyze-requirements');
      if (response.ok) {
        const result = await response.json();
        setAnalysisData(result.data);
      } else {
        toast.error('Failed to load analysis data');
      }
    } catch (error) {
      console.error('Error loading analysis data:', error);
      toast.error('Error loading analysis data');
    } finally {
      setIsLoading(false);
    }
  };

  const loadOptimizationFactors = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5001/rota-scheduler/optimization-factors');
      if (response.ok) {
        const result = await response.json();
        setOptimizationFactors(result);
      }
    } catch (error) {
      console.error('Error loading optimization factors:', error);
    }
  };

  const generateSchedule = async () => {
    try {
      setIsLoading(true);
      
      const startDate = new Date(weekStartDate);
      const endDate = addDays(startDate, 6); // 7 days total
      
      const requestData = {
        start_date: startDate.toISOString(),
        end_date: endDate.toISOString(),
        business_hours: {
          "Monday": { "open": "08:00", "close": "22:00" },
          "Tuesday": { "open": "08:00", "close": "22:00" },
          "Wednesday": { "open": "08:00", "close": "22:00" },
          "Thursday": { "open": "08:00", "close": "22:00" },
          "Friday": { "open": "08:00", "close": "23:00" },
          "Saturday": { "open": "08:00", "close": "23:00" },
          "Sunday": { "open": "09:00", "close": "21:00" }
        },
        minimum_staff_per_hour: minimumStaffPerHour,
        maximum_hours_per_week: maximumHoursPerWeek,
        revenue_threshold: revenueThreshold
      };

      const response = await fetch('http://127.0.0.1:5001/rota-scheduler/generate-schedule', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      if (response.ok) {
        const result = await response.json();
        setGeneratedSchedule(result);
        toast.success('Rota schedule generated successfully!');
      } else {
        toast.error('Failed to generate schedule');
      }
    } catch (error) {
      console.error('Error generating schedule:', error);
      toast.error('Error generating schedule');
    } finally {
      setIsLoading(false);
    }
  };

  const getStaffUtilizationColor = (utilization: number) => {
    if (utilization >= 35) return "bg-green-500";
    if (utilization >= 25) return "bg-yellow-500";
    return "bg-red-500";
  };

  const getProfitMarginColor = (margin: number) => {
    if (margin >= 60) return "text-green-600";
    if (margin >= 40) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Rota Scheduler</h2>
          <p className="text-muted-foreground">
            AI-powered staff scheduling with revenue optimization
          </p>
        </div>
        <Button onClick={generateSchedule} disabled={isLoading} size="lg">
          {isLoading ? 'Generating...' : 'Generate Optimized Schedule'}
        </Button>
      </div>

      {/* Configuration Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Schedule Parameters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="week-start">Week Starting</Label>
              <Input
                id="week-start"
                type="date"
                value={weekStartDate}
                onChange={(e) => setWeekStartDate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="min-staff">Min Staff/Hour</Label>
              <Input
                id="min-staff"
                type="number"
                value={minimumStaffPerHour}
                onChange={(e) => setMinimumStaffPerHour(parseInt(e.target.value))}
                min="1"
                max="10"
              />
            </div>
            <div>
              <Label htmlFor="max-hours">Max Hours/Week</Label>
              <Input
                id="max-hours"
                type="number"
                value={maximumHoursPerWeek}
                onChange={(e) => setMaximumHoursPerWeek(parseInt(e.target.value))}
                min="20"
                max="50"
              />
            </div>
            <div>
              <Label htmlFor="revenue-threshold">Revenue Threshold ($)</Label>
              <Input
                id="revenue-threshold"
                type="number"
                value={revenueThreshold}
                onChange={(e) => setRevenueThreshold(parseInt(e.target.value))}
                min="50"
                max="500"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Analysis Overview */}
      {analysisData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Staff</p>
                  <p className="text-2xl font-bold">{analysisData.active_staff}</p>
                </div>
                <Users className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Unavailabilities</p>
                  <p className="text-2xl font-bold">{analysisData.upcoming_unavailabilities}</p>
                </div>
                <AlertCircle className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Demand Data Points</p>
                  <p className="text-2xl font-bold">{analysisData.total_heatmap_entries}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Optimization</p>
                  <p className="text-2xl font-bold text-green-600">Ready</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Generated Schedule Results */}
      {generatedSchedule && (
        <Tabs defaultValue="schedule" className="space-y-4">
          <TabsList>
            <TabsTrigger value="schedule">Generated Schedule</TabsTrigger>
            <TabsTrigger value="metrics">Optimization Metrics</TabsTrigger>
            <TabsTrigger value="staff-utilization">Staff Utilization</TabsTrigger>
          </TabsList>

          <TabsContent value="schedule">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Generated Rota Schedule
                  <Badge variant="secondary">
                    {generatedSchedule.summary.shifts_generated} shifts
                  </Badge>
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Period: {generatedSchedule.summary.period} | 
                  Average Profit Margin: {generatedSchedule.summary.average_profit_margin}%
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {generatedSchedule.shifts.map((shift, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="text-sm">
                          <p className="font-medium">{shift.staff_name}</p>
                          <p className="text-muted-foreground">{shift.position}</p>
                        </div>
                        <Badge variant="outline">{shift.day_of_week}</Badge>
                        <div className="text-sm">
                          <p>{format(new Date(shift.date), 'MMM dd')}</p>
                          <p className="text-muted-foreground">{shift.start_time} - {shift.end_time}</p>
                        </div>
                      </div>
                      <div className="text-right text-sm">
                        <p className="font-medium">${shift.expected_revenue.toFixed(2)} revenue</p>
                        <p className={`${getProfitMarginColor(shift.profit_margin)}`}>
                          {shift.profit_margin.toFixed(1)}% margin
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="metrics">
            <Card>
              <CardHeader>
                <CardTitle>Optimization Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <p className="text-2xl font-bold text-green-600">
                      ${generatedSchedule.optimization_metrics.total_revenue.toFixed(2)}
                    </p>
                    <p className="text-sm text-muted-foreground">Total Revenue</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <p className="text-2xl font-bold text-red-600">
                      ${generatedSchedule.optimization_metrics.total_cost.toFixed(2)}
                    </p>
                    <p className="text-sm text-muted-foreground">Total Cost</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <p className={`text-2xl font-bold ${getProfitMarginColor(generatedSchedule.optimization_metrics.overall_profit_margin)}`}>
                      {generatedSchedule.optimization_metrics.overall_profit_margin.toFixed(1)}%
                    </p>
                    <p className="text-sm text-muted-foreground">Profit Margin</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <p className="text-2xl font-bold">
                      {generatedSchedule.optimization_metrics.average_hours_per_staff.toFixed(1)}h
                    </p>
                    <p className="text-sm text-muted-foreground">Avg Hours/Staff</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="staff-utilization">
            <Card>
              <CardHeader>
                <CardTitle>Staff Utilization</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(generatedSchedule.optimization_metrics.staff_utilization).map(([staffId, hours]) => {
                    const staff = analysisData?.staff_list.find(s => s.id === parseInt(staffId));
                    const utilizationPercent = (Number(hours) / maximumHoursPerWeek) * 100;
                    
                    return (
                      <div key={staffId} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">
                            {staff ? `${staff.first_name} ${staff.last_name}` : `Staff ${staffId}`}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {staff?.position || 'Unknown Position'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{hours} hours</p>
                          <Progress 
                            value={utilizationPercent} 
                            className="w-24 h-2 mt-1" 
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            {utilizationPercent.toFixed(0)}% utilized
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {/* Optimization Factors Info */}
      {optimizationFactors && (
        <Card>
          <CardHeader>
            <CardTitle>Optimization Factors</CardTitle>
            <p className="text-sm text-muted-foreground">
              Factors considered in the rota scheduling algorithm
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(optimizationFactors.factors).map(([key, factor]: [string, any]) => (
                <div key={key} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium capitalize">{key.replace('_', ' ')}</h4>
                    <Badge variant={factor.weight === 'High' ? 'default' : 'secondary'}>
                      {factor.weight}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-1">{factor.description}</p>
                  <p className="text-xs text-muted-foreground">{factor.data_source}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default RotaScheduler;
