import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useOnboarding } from '@/components/contexts/OnboardingContext';
import { CheckCircle, ArrowRight, BarChart3, Users, Package, UtensilsCrossed, Settings, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CompletionStep: React.FC = () => {
  const { data, completeOnboarding, isLoading } = useOnboarding();
  const [isCompleted, setIsCompleted] = useState(false);
  const navigate = useNavigate();

  const handleComplete = async () => {
    try {
      await completeOnboarding();
      setIsCompleted(true);
      
      // Redirect to dashboard after a short delay
      setTimeout(() => {
        navigate('/dashboard');
      }, 3000);
    } catch (error) {
      console.error('Failed to complete onboarding:', error);
    }
  };

  const stats = {
    restaurant: data.restaurantProfile,
    categories: data.menuCategories.length,
    menuItems: data.menuItems.length,
    inventory: data.inventoryItems.length,
    staff: data.staffMembers.length,
  };

  const totalInventoryValue = data.inventoryItems.reduce(
    (sum, item) => sum + (item.currentStock * item.cost), 0
  );

  const totalHourlyCost = data.staffMembers.reduce(
    (sum, member) => sum + member.hourlyRate, 0
  );

  const nextSteps = [
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "Explore Analytics",
      description: "View your restaurant's performance metrics and insights",
      path: "/admin/analytics"
    },
    {
      icon: <UtensilsCrossed className="w-6 h-6" />,
      title: "Take Your First Order",
      description: "Start processing orders through the EPOS system",
      path: "/epos"
    },
    {
      icon: <Package className="w-6 h-6" />,
      title: "Manage Inventory",
      description: "Track stock levels and set up automatic reordering",
      path: "/admin/inventory"
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Schedule Staff",
      description: "Create work schedules and manage staff availability",
      path: "/admin/schedule"
    },
    {
      icon: <Settings className="w-6 h-6" />,
      title: "Customize Settings",
      description: "Fine-tune your restaurant settings and preferences",
      path: "/admin/settings"
    },
    {
      icon: <BookOpen className="w-6 h-6" />,
      title: "Learn More",
      description: "Explore our help center and video tutorials",
      path: "/help"
    }
  ];

  if (isCompleted) {
    return (
      <div className="text-center space-y-6">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>
        
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            🎉 Welcome to RestroManage!
          </h2>
          <p className="text-xl text-gray-600 mb-2">
            Your restaurant is now set up and ready to go!
          </p>
          <p className="text-gray-500">
            Redirecting you to your dashboard in a few seconds...
          </p>
        </div>

        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-lg">
          <h3 className="text-lg font-semibold mb-2">🚀 You're All Set!</h3>
          <p className="text-blue-100">
            Your restaurant data has been saved and your account is active.
            Start managing your restaurant like a pro!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Setup Complete! 🎉
        </h2>
        <p className="text-gray-600">
          Your restaurant is ready to start operations. Here's what you've set up:
        </p>
      </div>

      {/* Setup Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Your Restaurant Setup Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Restaurant Info */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <Settings className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-semibold">{stats.restaurant.name}</h4>
                  <p className="text-sm text-gray-600">{stats.restaurant.cuisineType} Restaurant</p>
                  <p className="text-xs text-gray-500">{stats.restaurant.address}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-orange-50 p-3 rounded">
                  <div className="text-2xl font-bold text-orange-600">{stats.categories}</div>
                  <div className="text-xs text-orange-800">Menu Categories</div>
                </div>
                <div className="bg-green-50 p-3 rounded">
                  <div className="text-2xl font-bold text-green-600">{stats.menuItems}</div>
                  <div className="text-xs text-green-800">Menu Items</div>
                </div>
              </div>
            </div>

            {/* Business Metrics */}
            <div className="space-y-4">
              <div className="bg-purple-50 p-4 rounded">
                <h5 className="font-semibold text-purple-900 mb-2">Inventory Value</h5>
                <div className="text-2xl font-bold text-purple-600">
                  ${totalInventoryValue.toFixed(2)}
                </div>
                <div className="text-sm text-purple-700">{stats.inventory} items tracked</div>
              </div>

              <div className="bg-indigo-50 p-4 rounded">
                <h5 className="font-semibold text-indigo-900 mb-2">Team Setup</h5>
                <div className="text-2xl font-bold text-indigo-600">
                  ${totalHourlyCost.toFixed(2)}/hr
                </div>
                <div className="text-sm text-indigo-700">{stats.staff} staff members</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Next Steps */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">What's Next? Recommended Actions</CardTitle>
          <p className="text-sm text-gray-600">
            Here are the key areas you should explore to get the most out of RestroManage:
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            {nextSteps.map((step, index) => (
              <div
                key={index}
                className="border rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => {
                  // For now, just complete onboarding since we're still in wizard
                  // Later, this could navigate to the specific section
                }}
              >
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    {step.icon}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{step.title}</h4>
                    <p className="text-sm text-gray-600 mt-1">{step.description}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0 mt-1" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Progressive Feature Unlocking Info */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <CardContent className="p-6">
          <h3 className="font-semibold text-blue-900 mb-3 flex items-center">
            <span className="mr-2">🚀</span>
            Feature Unlocking Timeline
          </h3>
          <div className="grid md:grid-cols-4 gap-4 text-center">
            <div className="bg-white p-3 rounded shadow-sm">
              <div className="font-bold text-blue-600">Week 1</div>
              <div className="text-xs text-gray-600 mt-1">Basic Operations</div>
              <div className="text-xs text-gray-500">Orders & Inventory</div>
            </div>
            <div className="bg-white p-3 rounded shadow-sm">
              <div className="font-bold text-green-600">Week 2</div>
              <div className="text-xs text-gray-600 mt-1">Staff Management</div>
              <div className="text-xs text-gray-500">Tasks & Scheduling</div>
            </div>
            <div className="bg-white p-3 rounded shadow-sm">
              <div className="font-bold text-purple-600">Week 3</div>
              <div className="text-xs text-gray-600 mt-1">Analytics</div>
              <div className="text-xs text-gray-500">Reports & Insights</div>
            </div>
            <div className="bg-white p-3 rounded shadow-sm">
              <div className="font-bold text-orange-600">Week 4</div>
              <div className="text-xs text-gray-600 mt-1">Advanced Features</div>
              <div className="text-xs text-gray-500">Customization</div>
            </div>
          </div>
          <p className="text-sm text-blue-800 mt-4 text-center">
            New features unlock as you use the system, ensuring you learn gradually without being overwhelmed.
          </p>
        </CardContent>
      </Card>

      {/* Complete Button */}
      <div className="text-center pt-6">
        <Button
          onClick={handleComplete}
          disabled={isLoading}
          size="lg"
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3"
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
              Setting up your restaurant...
            </>
          ) : (
            <>
              Complete Setup & Go to Dashboard
              <ArrowRight className="w-5 h-5 ml-2" />
            </>
          )}
        </Button>
        
        <p className="text-sm text-gray-600 mt-4">
          This will save all your data and activate your restaurant account.
        </p>
      </div>
    </div>
  );
};

export default CompletionStep;
