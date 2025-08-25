import React, { useState } from 'react';
import { UserCheck, Clock, Users, ChefHat, ChevronDown, ChevronUp } from 'lucide-react';

interface WeeklyHour {
  day: string;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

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

interface TableConfig {
  id: number;
  name: string;
  capacity: number;
  type: 'Indoor' | 'Outdoor' | 'Bar';
  section: string;
}

interface Section {
  id: string;
  name: string;
  tables: TableConfig[];
}

interface ReviewStepProps {
  formData: {
    email: string;
    businessName: string;
    businessAddress: string;
    businessType: string;
    annualRevenue: string;
    cuisines: string[];
    minPrice: number;
    maxPrice: number;
    weeklyHours: WeeklyHour[];
    logoFile: File | null;
  };
  schedule: DaySchedule[];
  tableConfig: {
    layout: 'section' | 'flow';
    sections: Section[];
    flowTables: TableConfig[];
  };
  isSubmitting: boolean;
  onNext: () => void;
  onPrev: () => void;
}

const ReviewStep: React.FC<ReviewStepProps> = ({
  formData,
  schedule,
  tableConfig,
  isSubmitting,
  onNext,
  onPrev
}) => {
  const [expandedSections, setExpandedSections] = useState({
    operations: false,
    tables: false
  });

  const toggleSection = (section: 'operations' | 'tables') => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Calculate operations summary
  const operationsSummary = React.useMemo(() => {
    const openDays = schedule.filter(day => 
      day.services.some(service => service.isActive)
    ).length;
    
    const totalStaff = schedule.reduce((total, day) => {
      return total + day.services.reduce((dayTotal, service) => {
        if (service.isActive) {
          return dayTotal + service.staff.reduce((staffTotal, staff) => 
            staffTotal + staff.count, 0
          );
        }
        return dayTotal;
      }, 0);
    }, 0);

    const avgStaffPerDay = openDays > 0 ? Math.round(totalStaff / openDays) : 0;

    return { openDays, totalStaff, avgStaffPerDay };
  }, [schedule]);

  // Calculate tables summary
  const tablesSummary = React.useMemo(() => {
    const allTables = tableConfig.layout === 'section' 
      ? tableConfig.sections.flatMap(section => section.tables)
      : tableConfig.flowTables;
    
    const totalTables = allTables.length;
    const totalCapacity = allTables.reduce((sum, table) => sum + table.capacity, 0);
    const avgCapacity = totalTables > 0 ? Math.round(totalCapacity / totalTables) : 0;

    return { totalTables, totalCapacity, avgCapacity };
  }, [tableConfig]);

  return (
    <div className="fade-in-up">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-3">
            Review Your Information
          </h2>
          <p className="text-slate-500">Please review all details before proceeding to personal information.</p>
        </div>
      
        <div className="space-y-6">
          {/* Account & Business Section */}
          <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-6 rounded-xl border border-slate-200">
            <h4 className="font-bold text-slate-800 flex items-center gap-2 mb-4">
              <UserCheck className="w-5 h-5 text-blue-600" /> Account & Business Information
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-500 uppercase">Email</p>
                <p className="font-semibold text-slate-700">{formData.email}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase">Business Name</p>
                <p className="font-semibold text-slate-700">{formData.businessName || 'Not specified'}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-slate-500 uppercase">Business Address</p>
                <p className="font-semibold text-slate-700">{formData.businessAddress || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase">Business Type</p>
                <p className="font-semibold text-slate-700">{formData.businessType || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase">Annual Revenue</p>
                <p className="font-semibold text-slate-700">{formData.annualRevenue || 'Not specified'}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-slate-500 uppercase">Cuisines</p>
                <p className="font-semibold text-slate-700">
                  {formData.cuisines.length > 0 ? formData.cuisines.join(', ') : 'Not specified'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase">Price Range</p>
                <p className="font-semibold text-slate-700">£{formData.minPrice} - £{formData.maxPrice}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase">Logo</p>
                <p className="font-semibold text-slate-700">
                  {formData.logoFile ? formData.logoFile.name : 'No logo uploaded'}
                </p>
              </div>
            </div>
          </div>

          {/* Basic Operating Hours */}
          <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-6 rounded-xl border border-slate-200">
            <h4 className="font-bold text-slate-800 flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-green-600" /> Basic Operating Hours
            </h4>
            <div className="space-y-2 text-sm">
              {formData.weeklyHours.map((dayHour) => (
                <div key={dayHour.day} className="flex justify-between">
                  <span className="font-medium text-slate-700">{dayHour.day}</span>
                  <span className="text-slate-600">
                    {dayHour.isOpen ? `${dayHour.openTime} - ${dayHour.closeTime}` : 'Closed'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Operations Summary */}
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl border border-blue-200">
            <div 
              className="flex items-center justify-between cursor-pointer"
              onClick={() => toggleSection('operations')}
            >
              <h4 className="font-bold text-slate-800 flex items-center gap-2">
                <ChefHat className="w-5 h-5 text-orange-600" /> Operations & Staffing
              </h4>
              <div className="flex items-center gap-4">
                <div className="text-right text-sm">
                  <div className="text-slate-600">
                    {operationsSummary.openDays} days open • {operationsSummary.avgStaffPerDay} avg staff/day
                  </div>
                </div>
                {expandedSections.operations ? 
                  <ChevronUp className="w-5 h-5 text-slate-600" /> : 
                  <ChevronDown className="w-5 h-5 text-slate-600" />
                }
              </div>
            </div>

            {expandedSections.operations && (
              <div className="mt-4 space-y-4">
                {schedule.map((day) => {
                  const activeServices = day.services.filter(service => service.isActive);
                  if (activeServices.length === 0) return null;

                  return (
                    <div key={day.dayName} className="bg-white p-4 rounded-lg">
                      <h5 className="font-semibold text-slate-800 mb-2">{day.dayName}</h5>
                      <div className="space-y-3">
                        {activeServices.map((service) => {
                          const kitchenStaff = service.staff.filter(s => s.category === 'Kitchen' && s.count > 0);
                          const fohStaff = service.staff.filter(s => s.category === 'Front of House' && s.count > 0);
                          
                          return (
                            <div key={service.name} className="border-l-2 border-blue-300 pl-3">
                              <div className="flex justify-between items-center mb-1">
                                <span className="font-medium text-slate-700">{service.name}</span>
                                <span className="text-sm text-slate-600">
                                  {service.startTime} - {service.endTime} • {service.averageTill}
                                </span>
                              </div>
                              <div className="text-xs text-slate-600">
                                <span className="mr-4">
                                  Kitchen: {kitchenStaff.map(s => `${s.name}(${s.count})`).join(', ') || 'None'}
                                </span>
                                <span>
                                  FOH: {fohStaff.map(s => `${s.name}(${s.count})`).join(', ') || 'None'}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Tables Summary */}
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl border border-purple-200">
            <div 
              className="flex items-center justify-between cursor-pointer"
              onClick={() => toggleSection('tables')}
            >
              <h4 className="font-bold text-slate-800 flex items-center gap-2">
                <Users className="w-5 h-5 text-purple-600" /> Table Configuration
              </h4>
              <div className="flex items-center gap-4">
                <div className="text-right text-sm">
                  <div className="text-slate-600">
                    {tablesSummary.totalTables} tables • {tablesSummary.totalCapacity} total capacity
                  </div>
                </div>
                {expandedSections.tables ? 
                  <ChevronUp className="w-5 h-5 text-slate-600" /> : 
                  <ChevronDown className="w-5 h-5 text-slate-600" />
                }
              </div>
            </div>

            {expandedSections.tables && (
              <div className="mt-4 space-y-4">
                <div className="text-sm">
                  <p className="text-slate-600 mb-2">Layout: <span className="font-semibold capitalize">{tableConfig.layout}</span></p>
                </div>
                
                {tableConfig.layout === 'section' ? (
                  <div className="space-y-3">
                    {tableConfig.sections.map((section) => (
                      <div key={section.id} className="bg-white p-4 rounded-lg">
                        <h5 className="font-semibold text-slate-800 mb-2">
                          {section.name} ({section.tables.length} tables)
                        </h5>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                          {section.tables.map((table) => (
                            <div key={table.id} className="bg-slate-50 p-2 rounded">
                              <div className="font-medium">{table.name}</div>
                              <div className="text-slate-600">{table.capacity} seats • {table.type}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white p-4 rounded-lg">
                    <h5 className="font-semibold text-slate-800 mb-2">Flow Layout Tables</h5>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                      {tableConfig.flowTables.map((table) => (
                        <div key={table.id} className="bg-slate-50 p-2 rounded">
                          <div className="font-medium">{table.name}</div>
                          <div className="text-slate-600">{table.capacity} seats • {table.type}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        
        <div className="mt-10 flex flex-col-reverse sm:flex-row sm:justify-between items-center gap-4">
          <button type="button" onClick={onPrev} className="w-full sm:w-auto btn-secondary px-6 py-3">
            Back
          </button>
          <button type="button" onClick={onNext} disabled={isSubmitting} className="w-full sm:w-auto btn-primary px-8 py-3">
            <span className={`${isSubmitting ? 'hidden' : 'inline'}`}>Continue to Personal Details</span>
            <span className={`${isSubmitting ? 'inline' : 'hidden'} flex items-center gap-2`}>
              <span className="loading-spinner"></span> Processing...
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReviewStep;
