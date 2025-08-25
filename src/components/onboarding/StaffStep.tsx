import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useOnboarding } from '@/components/contexts/OnboardingContext';
import { Plus, Trash2, Users, Target, DollarSign, User, Edit } from 'lucide-react';

const StaffStep: React.FC = () => {
  const { data, addStaffMember, updateStaffMember, removeStaffMember } = useOnboarding();
  const { staffMembers } = data;

  const [newStaff, setNewStaff] = useState({
    name: '',
    email: '',
    role: '',
    hourlyRate: '',
  });

  const [editingStaff, setEditingStaff] = useState<string | null>(null);

  const handleAddStaff = () => {
    if (newStaff.name.trim() && newStaff.email.trim() && newStaff.role && newStaff.hourlyRate) {
      addStaffMember({
        name: newStaff.name.trim(),
        email: newStaff.email.trim(),
        role: newStaff.role,
        hourlyRate: parseFloat(newStaff.hourlyRate),
      });
      setNewStaff({
        name: '',
        email: '',
        role: '',
        hourlyRate: '',
      });
    }
  };

  const handleUpdateStaff = (id: string, field: string, value: any) => {
    updateStaffMember(id, { [field]: value });
  };

  const toggleEdit = (staffId: string) => {
    setEditingStaff(editingStaff === staffId ? null : staffId);
  };

  const roles = [
    { value: 'manager', label: 'Manager', suggestedRate: 25 },
    { value: 'supervisor', label: 'Supervisor', suggestedRate: 20 },
    { value: 'waiter', label: 'Waiter/Server', suggestedRate: 15 },
    { value: 'chef', label: 'Chef', suggestedRate: 22 },
    { value: 'cook', label: 'Cook', suggestedRate: 18 },
    { value: 'hostess', label: 'Host/Hostess', suggestedRate: 14 },
    { value: 'bartender', label: 'Bartender', suggestedRate: 16 },
    { value: 'dishwasher', label: 'Dishwasher', suggestedRate: 12 },
    { value: 'cleaner', label: 'Cleaner', suggestedRate: 13 },
  ];

  const commonStaffMembers = [
    { name: 'Restaurant Manager', email: 'manager@restaurant.com', role: 'manager', rate: 25 },
    { name: 'Head Chef', email: 'chef@restaurant.com', role: 'chef', rate: 22 },
    { name: 'Server 1', email: 'server1@restaurant.com', role: 'waiter', rate: 15 },
    { name: 'Server 2', email: 'server2@restaurant.com', role: 'waiter', rate: 15 },
    { name: 'Bartender', email: 'bartender@restaurant.com', role: 'bartender', rate: 16 },
  ];

  const addCommonStaff = (staff: typeof commonStaffMembers[0]) => {
    const exists = staffMembers.some(member => 
      member.email.toLowerCase() === staff.email.toLowerCase()
    );
    
    if (!exists) {
      addStaffMember({
        name: staff.name,
        email: staff.email,
        role: staff.role,
        hourlyRate: staff.rate,
      });
    }
  };

  const progress = Math.min((staffMembers.length / 2) * 100, 100);
  const totalHourlyCost = staffMembers.reduce((sum, member) => sum + member.hourlyRate, 0);

  const getRoleLabel = (roleValue: string) => {
    return roles.find(role => role.value === roleValue)?.label || roleValue;
  };

  const getRoleIcon = (roleValue: string) => {
    const iconMap: { [key: string]: string } = {
      manager: '👔',
      supervisor: '📋',
      waiter: '🍽️',
      chef: '👨‍🍳',
      cook: '🔥',
      hostess: '💁',
      bartender: '🍹',
      dishwasher: '🧽',
      cleaner: '🧹',
    };
    return iconMap[roleValue] || '👤';
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Users className="w-8 h-8 text-indigo-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Add Your Team Members
        </h2>
        <p className="text-gray-600">
          Set up your staff profiles and roles for better management
        </p>
        
        <div className="mt-4 flex items-center justify-center space-x-4">
          <div className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-medium">
              Goal: At least 2 staff members
            </span>
          </div>
          <div className="text-sm text-gray-600">
            Progress: {staffMembers.length}/2 ({Math.round(progress)}%)
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Add New Staff Member */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <Plus className="w-5 h-5" />
              <span>Add Staff Member</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="staff-name">Full Name *</Label>
              <Input
                id="staff-name"
                placeholder="e.g., John Smith"
                value={newStaff.name}
                onChange={(e) => setNewStaff(prev => ({ ...prev, name: e.target.value }))}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="staff-email">Email Address *</Label>
              <Input
                id="staff-email"
                type="email"
                placeholder="john.smith@restaurant.com"
                value={newStaff.email}
                onChange={(e) => setNewStaff(prev => ({ ...prev, email: e.target.value }))}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="staff-role">Role *</Label>
              <Select
                value={newStaff.role}
                onValueChange={(value) => {
                  const selectedRole = roles.find(role => role.value === value);
                  setNewStaff(prev => ({ 
                    ...prev, 
                    role: value,
                    hourlyRate: selectedRole ? selectedRole.suggestedRate.toString() : prev.hourlyRate
                  }));
                }}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem key={role.value} value={role.value}>
                      <div className="flex items-center space-x-2">
                        <span>{getRoleIcon(role.value)}</span>
                        <span>{role.label}</span>
                        <span className="text-xs text-gray-500">(${role.suggestedRate}/hr)</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="staff-rate">Hourly Rate *</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="staff-rate"
                  type="number"
                  step="0.50"
                  min="0"
                  placeholder="15.00"
                  value={newStaff.hourlyRate}
                  onChange={(e) => setNewStaff(prev => ({ ...prev, hourlyRate: e.target.value }))}
                  className="mt-1 pl-10"
                />
              </div>
            </div>

            <Button
              onClick={handleAddStaff}
              disabled={!newStaff.name.trim() || !newStaff.email.trim() || !newStaff.role || !newStaff.hourlyRate}
              className="w-full"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Staff Member
            </Button>
          </CardContent>
        </Card>

        {/* Quick Add Common Staff */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Common Staff Positions</CardTitle>
            <p className="text-sm text-gray-600">
              Click to quickly add these common restaurant positions with suggested details
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {commonStaffMembers.map((staff, index) => {
                const exists = staffMembers.some(member => 
                  member.email.toLowerCase() === staff.email.toLowerCase()
                );
                
                return (
                  <div
                    key={index}
                    className={`flex justify-between items-center p-3 rounded border ${
                      exists ? 'bg-gray-100 border-gray-300' : 'bg-white border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg">{getRoleIcon(staff.role)}</span>
                        <div>
                          <div className="font-medium text-sm">{staff.name}</div>
                          <div className="text-xs text-gray-600">
                            {getRoleLabel(staff.role)} • ${staff.rate}/hr
                          </div>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant={exists ? "secondary" : "outline"}
                      size="sm"
                      onClick={() => addCommonStaff(staff)}
                      disabled={exists}
                    >
                      {exists ? '✓ Added' : '+ Add'}
                    </Button>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Staff */}
      {staffMembers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex justify-between items-center">
              <span>Your Team ({staffMembers.length} members)</span>
              <div className="text-sm font-normal text-gray-600">
                Total Hourly Cost: ${totalHourlyCost.toFixed(2)}/hr
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {staffMembers.map((member) => (
                <div
                  key={member.id}
                  className="border rounded-lg p-4 bg-gray-50"
                >
                  {editingStaff === member.id ? (
                    // Edit Mode
                    <div className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label>Full Name</Label>
                          <Input
                            value={member.name}
                            onChange={(e) => handleUpdateStaff(member.id, 'name', e.target.value)}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label>Email Address</Label>
                          <Input
                            type="email"
                            value={member.email}
                            onChange={(e) => handleUpdateStaff(member.id, 'email', e.target.value)}
                            className="mt-1"
                          />
                        </div>
                      </div>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label>Role</Label>
                          <Select
                            value={member.role}
                            onValueChange={(value) => handleUpdateStaff(member.id, 'role', value)}
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {roles.map((role) => (
                                <SelectItem key={role.value} value={role.value}>
                                  {role.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Hourly Rate</Label>
                          <Input
                            type="number"
                            step="0.50"
                            min="0"
                            value={member.hourlyRate}
                            onChange={(e) => handleUpdateStaff(member.id, 'hourlyRate', parseFloat(e.target.value))}
                            className="mt-1"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end space-x-2">
                        <Button variant="outline" size="sm" onClick={() => toggleEdit(member.id)}>
                          Cancel
                        </Button>
                        <Button size="sm" onClick={() => toggleEdit(member.id)}>
                          Save
                        </Button>
                      </div>
                    </div>
                  ) : (
                    // Display Mode
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-semibold">{member.name}</h4>
                            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                              {getRoleLabel(member.role)}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">{member.email}</p>
                          <p className="text-sm font-medium text-green-600">
                            ${member.hourlyRate.toFixed(2)}/hour
                          </p>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleEdit(member.id)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeStaffMember(member.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tips Section */}
      <Card className="bg-indigo-50 border-indigo-200">
        <CardContent className="p-4">
          <h3 className="font-semibold text-indigo-900 mb-2 flex items-center">
            <span className="mr-2">💡</span>
            Staff Management Tips
          </h3>
          <ul className="text-sm text-indigo-800 space-y-1">
            <li>• Start with key positions - you can add more staff members later</li>
            <li>• Set accurate hourly rates for better labor cost tracking</li>
            <li>• Each staff member will get login access once you complete setup</li>
            <li>• You can assign specific permissions and schedules later</li>
            <li>• Consider both full-time and part-time staff in your setup</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default StaffStep;
