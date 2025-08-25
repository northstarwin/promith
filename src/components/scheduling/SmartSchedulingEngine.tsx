import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Calendar,
  Clock,
  Users,
  Brain,
  CheckCircle,
  AlertCircle,
  Settings,
  Play,
  BarChart3,
  TrendingUp,
  Zap,
  Target,
  Shield,
  Cpu,
  RefreshCw
} from 'lucide-react';

// Smart Scheduling with Rule-based Engine
const SmartSchedulingEngine = () => {
  const [activeTab, setActiveTab] = useState('generator');
  const [isGenerating, setIsGenerating] = useState(false);
  const [schedulePreview, setSchedulePreview] = useState(null);
  const [constraints, setConstraints] = useState({
    minRestHours: 11,
    maxConsecutiveDays: 5,
    maxWeeklyHours: 40,
    skillMatching: true,
    costOptimization: true,
    fairnessScoring: true,
    demandForecasting: true
  });

  // Mock schedule generation parameters
  const [scheduleParams, setScheduleParams] = useState({
    weekStarting: new Date().toISOString().split('T')[0],
    includeWeekends: true,
    shiftTypes: ['morning', 'afternoon', 'evening', 'night'],
    departments: ['Front of House', 'Kitchen', 'Bar', 'Management'],
    priority: 'balanced' // balanced, cost-optimized, staff-preferred
  });

  // Mock demand forecast data
  const demandForecast = {
    monday: { morning: 3, afternoon: 4, evening: 6, night: 2 },
    tuesday: { morning: 3, afternoon: 4, evening: 5, night: 2 },
    wednesday: { morning: 3, afternoon: 5, evening: 7, night: 3 },
    thursday: { morning: 3, afternoon: 5, evening: 8, night: 3 },
    friday: { morning: 4, afternoon: 6, evening: 10, night: 4 },
    saturday: { morning: 4, afternoon: 6, evening: 12, night: 5 },
    sunday: { morning: 3, afternoon: 5, evening: 8, night: 3 }
  };

  // Mock constraint violations and warnings
  const [constraintAlerts, setConstraintAlerts] = useState([
    {
      type: 'warning',
      staff: 'Sophie Chen',
      message: 'Student schedule conflict detected for Tuesday morning',
      severity: 'medium',
      suggestion: 'Reschedule to evening shift'
    },
    {
      type: 'error',
      staff: 'David Thompson',
      message: 'Would exceed maximum weekly hours (45/40)',
      severity: 'high',
      suggestion: 'Reduce Friday shift or remove Sunday'
    },
    {
      type: 'info',
      staff: 'Marcus Johnson',
      message: 'Optimal skill match for kitchen rush periods',
      severity: 'low',
      suggestion: 'Consider for weekend premium shifts'
    }
  ]);

  // Generate intelligent schedule
  const generateSchedule = async () => {
    setIsGenerating(true);
    
    // Simulate AI processing
    setTimeout(() => {
      const mockSchedule = {
        weekOf: scheduleParams.weekStarting,
        totalHours: 280,
        totalCost: 4650,
        staffUtilization: 94,
        constraintCompliance: 98,
        shifts: [
          // Mock generated shifts with constraint validation
          {
            day: 'Monday',
            shifts: [
              { time: '09:00-17:00', staff: 'Emily Rodriguez', role: 'Head Server', department: 'Front of House', constraintScore: 95 },
              { time: '06:00-14:00', staff: 'Marcus Johnson', role: 'Line Cook', department: 'Kitchen', constraintScore: 98 },
              { time: '16:00-02:00', staff: 'David Thompson', role: 'Bartender', department: 'Bar', constraintScore: 92 }
            ]
          },
          {
            day: 'Tuesday', 
            shifts: [
              { time: '09:00-17:00', staff: 'Emily Rodriguez', role: 'Head Server', department: 'Front of House', constraintScore: 95 },
              { time: '06:00-14:00', staff: 'Marcus Johnson', role: 'Line Cook', department: 'Kitchen', constraintScore: 98 },
              { time: '16:00-02:00', staff: 'David Thompson', role: 'Bartender', department: 'Bar', constraintScore: 92 }
            ]
          }
          // Additional days would be generated...
        ]
      };
      
      setSchedulePreview(mockSchedule);
      setIsGenerating(false);
    }, 3000);
  };

  const getAlertIcon = (type) => {
    switch(type) {
      case 'error': return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'warning': return <AlertCircle className="h-4 w-4 text-orange-500" />;
      case 'info': return <CheckCircle className="h-4 w-4 text-blue-500" />;
      default: return <CheckCircle className="h-4 w-4 text-green-500" />;
    }
  };

  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'high': return 'border-red-200 bg-red-50';
      case 'medium': return 'border-orange-200 bg-orange-50';
      case 'low': return 'border-blue-200 bg-blue-50';
      default: return 'border-gray-200 bg-gray-50';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Brain className="h-6 w-6 text-blue-600" />
            Smart Scheduling Engine
          </h2>
          <p className="text-muted-foreground">
            AI-powered scheduling with intelligent constraint validation
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Settings className="h-4 w-4" />
            Configure Rules
          </Button>
          <Button onClick={generateSchedule} disabled={isGenerating} className="gap-2">
            {isGenerating ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            {isGenerating ? 'Generating...' : 'Generate Schedule'}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="generator">Schedule Generator</TabsTrigger>
          <TabsTrigger value="constraints">Rule Engine</TabsTrigger>
          <TabsTrigger value="forecast">Demand Forecast</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Schedule Generator Tab */}
        <TabsContent value="generator" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Generation Parameters */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Generation Parameters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="week-start">Week Starting</Label>
                  <Input
                    id="week-start"
                    type="date"
                    value={scheduleParams.weekStarting}
                    onChange={(e) => setScheduleParams(prev => ({
                      ...prev,
                      weekStarting: e.target.value
                    }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="priority">Optimization Priority</Label>
                  <Select 
                    value={scheduleParams.priority}
                    onValueChange={(value) => setScheduleParams(prev => ({
                      ...prev,
                      priority: value
                    }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="balanced">Balanced Approach</SelectItem>
                      <SelectItem value="cost-optimized">Cost Optimized</SelectItem>
                      <SelectItem value="staff-preferred">Staff Preferences</SelectItem>
                      <SelectItem value="coverage-first">Maximum Coverage</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="include-weekends">Include Weekends</Label>
                  <Switch
                    id="include-weekends"
                    checked={scheduleParams.includeWeekends}
                    onCheckedChange={(checked) => setScheduleParams(prev => ({
                      ...prev,
                      includeWeekends: checked
                    }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Active Constraints</Label>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Skill Matching</span>
                      <Switch
                        checked={constraints.skillMatching}
                        onCheckedChange={(checked) => setConstraints(prev => ({
                          ...prev,
                          skillMatching: checked
                        }))}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Cost Optimization</span>
                      <Switch
                        checked={constraints.costOptimization}
                        onCheckedChange={(checked) => setConstraints(prev => ({
                          ...prev,
                          costOptimization: checked
                        }))}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Fairness Scoring</span>
                      <Switch
                        checked={constraints.fairnessScoring}
                        onCheckedChange={(checked) => setConstraints(prev => ({
                          ...prev,
                          fairnessScoring: checked
                        }))}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Real-time Insights */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Generation Insights
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Coverage Rate</span>
                    <span className="font-medium">94%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-600 h-2 rounded-full" style={{width: '94%'}}></div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Constraint Compliance</span>
                    <span className="font-medium">98%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{width: '98%'}}></div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Cost Efficiency</span>
                    <span className="font-medium">87%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-purple-600 h-2 rounded-full" style={{width: '87%'}}></div>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <h4 className="font-medium mb-2">Quick Stats</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>Total Hours: 280</div>
                    <div>Est. Cost: £4,650</div>
                    <div>Staff Used: 12/16</div>
                    <div>Shifts: 42</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Constraint Alerts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Constraint Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {constraintAlerts.map((alert, index) => (
                    <div key={index} className={`p-3 rounded-lg border ${getSeverityColor(alert.severity)}`}>
                      <div className="flex items-start gap-2">
                        {getAlertIcon(alert.type)}
                        <div className="flex-1">
                          <div className="font-medium text-sm">{alert.staff}</div>
                          <div className="text-xs text-muted-foreground mb-1">{alert.message}</div>
                          <div className="text-xs font-medium text-blue-600">{alert.suggestion}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t">
                  <div className="flex items-center justify-between text-sm">
                    <span>Validation Status</span>
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      98% Compliant
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Generated Schedule Preview */}
          {schedulePreview && (
            <Card>
              <CardHeader>
                <CardTitle>Generated Schedule Preview</CardTitle>
                <CardDescription>
                  Week of {new Date(schedulePreview.weekOf).toLocaleDateString()} • 
                  {schedulePreview.shifts.length} days • 
                  {schedulePreview.totalHours} total hours • 
                  £{schedulePreview.totalCost} estimated cost
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {schedulePreview.shifts.map((day, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <h3 className="font-medium mb-3">{day.day}</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {day.shifts.map((shift, shiftIndex) => (
                          <div key={shiftIndex} className="bg-muted rounded p-3">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium text-sm">{shift.time}</span>
                              <Badge variant="outline" className="text-xs">
                                {shift.constraintScore}% match
                              </Badge>
                            </div>
                            <div className="flex items-center gap-2">
                              <Avatar className="h-6 w-6">
                                <AvatarFallback className="text-xs">
                                  {shift.staff.split(' ').map(n => n[0]).join('')}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="text-sm font-medium">{shift.staff}</div>
                                <div className="text-xs text-muted-foreground">{shift.role}</div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-4 pt-4 border-t">
                  <Button variant="outline" className="flex-1">
                    Modify Schedule
                  </Button>
                  <Button className="flex-1">
                    Approve & Publish
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Loading State */}
          {isGenerating && (
            <Card>
              <CardContent className="py-12">
                <div className="text-center space-y-4">
                  <div className="flex justify-center">
                    <Cpu className="h-12 w-12 text-blue-600 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium">Generating Optimal Schedule</h3>
                    <p className="text-muted-foreground">
                      AI is analyzing 16 staff members, 
                      {Object.keys(demandForecast).length} days of demand patterns, 
                      and {Object.keys(constraints).filter(k => constraints[k]).length} active constraints...
                    </p>
                  </div>
                  <div className="w-full max-w-xs mx-auto bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{width: '60%'}}></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Rule Engine Tab */}
        <TabsContent value="constraints" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Scheduling Constraints</CardTitle>
                <CardDescription>
                  Configure the rules that govern schedule generation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <Label>Minimum Rest Hours Between Shifts</Label>
                    <div className="mt-2">
                      <Slider
                        value={[constraints.minRestHours]}
                        onValueChange={(value) => setConstraints(prev => ({
                          ...prev,
                          minRestHours: value[0]
                        }))}
                        max={24}
                        min={8}
                        step={1}
                        className="w-full"
                      />
                      <div className="flex justify-between text-sm text-muted-foreground mt-1">
                        <span>8 hours</span>
                        <span className="font-medium">{constraints.minRestHours} hours</span>
                        <span>24 hours</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label>Maximum Consecutive Working Days</Label>
                    <div className="mt-2">
                      <Slider
                        value={[constraints.maxConsecutiveDays]}
                        onValueChange={(value) => setConstraints(prev => ({
                          ...prev,
                          maxConsecutiveDays: value[0]
                        }))}
                        max={7}
                        min={3}
                        step={1}
                        className="w-full"
                      />
                      <div className="flex justify-between text-sm text-muted-foreground mt-1">
                        <span>3 days</span>
                        <span className="font-medium">{constraints.maxConsecutiveDays} days</span>
                        <span>7 days</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label>Maximum Weekly Hours</Label>
                    <div className="mt-2">
                      <Slider
                        value={[constraints.maxWeeklyHours]}
                        onValueChange={(value) => setConstraints(prev => ({
                          ...prev,
                          maxWeeklyHours: value[0]
                        }))}
                        max={48}
                        min={20}
                        step={2}
                        className="w-full"
                      />
                      <div className="flex justify-between text-sm text-muted-foreground mt-1">
                        <span>20 hours</span>
                        <span className="font-medium">{constraints.maxWeeklyHours} hours</span>
                        <span>48 hours</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Advanced Rules</CardTitle>
                <CardDescription>
                  Additional scheduling intelligence features
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-medium">Skill-based Assignment</Label>
                      <p className="text-xs text-muted-foreground">Match staff skills to shift requirements</p>
                    </div>
                    <Switch
                      checked={constraints.skillMatching}
                      onCheckedChange={(checked) => setConstraints(prev => ({
                        ...prev,
                        skillMatching: checked
                      }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-medium">Cost Optimization</Label>
                      <p className="text-xs text-muted-foreground">Minimize labor costs while meeting coverage</p>
                    </div>
                    <Switch
                      checked={constraints.costOptimization}
                      onCheckedChange={(checked) => setConstraints(prev => ({
                        ...prev,
                        costOptimization: checked
                      }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-medium">Fairness Scoring</Label>
                      <p className="text-xs text-muted-foreground">Ensure equitable shift distribution</p>
                    </div>
                    <Switch
                      checked={constraints.fairnessScoring}
                      onCheckedChange={(checked) => setConstraints(prev => ({
                        ...prev,
                        fairnessScoring: checked
                      }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-medium">Demand Forecasting</Label>
                      <p className="text-xs text-muted-foreground">Use AI to predict staffing needs</p>
                    </div>
                    <Switch
                      checked={constraints.demandForecasting}
                      onCheckedChange={(checked) => setConstraints(prev => ({
                        ...prev,
                        demandForecasting: checked
                      }))}
                    />
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <Button variant="outline" className="w-full">
                    Reset to Default Rules
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Demand Forecast Tab */}
        <TabsContent value="forecast" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Weekly Demand Forecast
              </CardTitle>
              <CardDescription>
                AI-predicted staffing requirements based on historical data and trends
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(demandForecast).map(([day, shifts]) => (
                  <div key={day} className="border rounded-lg p-4">
                    <h3 className="font-medium mb-3 capitalize">{day}</h3>
                    <div className="grid grid-cols-4 gap-4">
                      {Object.entries(shifts).map(([shift, demand]) => (
                        <div key={shift} className="text-center">
                          <div className="text-2xl font-bold">{demand}</div>
                          <div className="text-sm text-muted-foreground capitalize">
                            {shift}
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                            <div 
                              className="bg-blue-600 h-2 rounded-full" 
                              style={{width: `${(demand / 12) * 100}%`}}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Scheduling Analytics</CardTitle>
              <CardDescription>
                Performance metrics and insights for your scheduling system
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Advanced analytics dashboard coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SmartSchedulingEngine;
