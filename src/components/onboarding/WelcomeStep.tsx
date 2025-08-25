import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useOnboarding } from '@/components/contexts/OnboardingContext';
import { Building2, MapPin, Phone, Mail, ChefHat, Clock, DollarSign } from 'lucide-react';

const WelcomeStep: React.FC = () => {
  const { data, updateRestaurantProfile } = useOnboarding();
  const { restaurantProfile } = data;

  const handleInputChange = (field: string, value: string) => {
    updateRestaurantProfile({ [field]: value });
  };

  const handleOperatingHoursChange = (field: 'open' | 'close', value: string) => {
    updateRestaurantProfile({
      operatingHours: {
        ...restaurantProfile.operatingHours,
        [field]: value,
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Building2 className="w-8 h-8 text-blue-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Tell us about your restaurant
        </h2>
        <p className="text-gray-600">
          Let's start with some basic information about your restaurant
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <Building2 className="w-5 h-5" />
              <span>Restaurant Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="restaurant-name">Restaurant Name *</Label>
              <Input
                id="restaurant-name"
                placeholder="e.g., Bella Vista Restaurant"
                value={restaurantProfile.name || ''}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="address">Address *</Label>
              <Input
                id="address"
                placeholder="Full restaurant address"
                value={restaurantProfile.address || ''}
                onChange={(e) => handleInputChange('address', e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                placeholder="+1 (555) 123-4567"
                value={restaurantProfile.phone || ''}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                placeholder="restaurant@example.com"
                value={restaurantProfile.email || ''}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="mt-1"
              />
            </div>
          </CardContent>
        </Card>

        {/* Business Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <ChefHat className="w-5 h-5" />
              <span>Business Settings</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="cuisine-type">Cuisine Type *</Label>
              <Select
                value={restaurantProfile.cuisineType || ''}
                onValueChange={(value) => handleInputChange('cuisineType', value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select cuisine type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="italian">Italian</SelectItem>
                  <SelectItem value="chinese">Chinese</SelectItem>
                  <SelectItem value="indian">Indian</SelectItem>
                  <SelectItem value="mexican">Mexican</SelectItem>
                  <SelectItem value="american">American</SelectItem>
                  <SelectItem value="french">French</SelectItem>
                  <SelectItem value="japanese">Japanese</SelectItem>
                  <SelectItem value="thai">Thai</SelectItem>
                  <SelectItem value="mediterranean">Mediterranean</SelectItem>
                  <SelectItem value="fusion">Fusion</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="currency">Currency</Label>
              <Select
                value={restaurantProfile.currency || 'USD'}
                onValueChange={(value) => handleInputChange('currency', value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">US Dollar ($)</SelectItem>
                  <SelectItem value="EUR">Euro (€)</SelectItem>
                  <SelectItem value="GBP">British Pound (£)</SelectItem>
                  <SelectItem value="CAD">Canadian Dollar (C$)</SelectItem>
                  <SelectItem value="AUD">Australian Dollar (A$)</SelectItem>
                  <SelectItem value="INR">Indian Rupee (₹)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="timezone">Timezone</Label>
              <Select
                value={restaurantProfile.timezone || 'America/New_York'}
                onValueChange={(value) => handleInputChange('timezone', value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select timezone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                  <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
                  <SelectItem value="America/Denver">Mountain Time (MT)</SelectItem>
                  <SelectItem value="America/Los_Angeles">Pacific Time (PT)</SelectItem>
                  <SelectItem value="Europe/London">London (GMT)</SelectItem>
                  <SelectItem value="Europe/Paris">Paris (CET)</SelectItem>
                  <SelectItem value="Asia/Tokyo">Tokyo (JST)</SelectItem>
                  <SelectItem value="Asia/Kolkata">India (IST)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="open-time">Opening Time</Label>
                <Input
                  id="open-time"
                  type="time"
                  value={restaurantProfile.operatingHours?.open || '09:00'}
                  onChange={(e) => handleOperatingHoursChange('open', e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="close-time">Closing Time</Label>
                <Input
                  id="close-time"
                  type="time"
                  value={restaurantProfile.operatingHours?.close || '22:00'}
                  onChange={(e) => handleOperatingHoursChange('close', e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tips Section */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <h3 className="font-semibold text-blue-900 mb-2 flex items-center">
            <span className="mr-2">💡</span>
            Quick Tips
          </h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Make sure your restaurant name is exactly as it appears on your business license</li>
            <li>• Use your main customer-facing phone number and email</li>
            <li>• Your timezone affects order timestamps and reports</li>
            <li>• Operating hours can be adjusted later in settings</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default WelcomeStep;
