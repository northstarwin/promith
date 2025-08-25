import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, ArrowRight, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const OnboardingSuccess: React.FC = () => {
  const navigate = useNavigate();

  const handleGoToDashboard = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full shadow-xl">
        <CardContent className="p-8 text-center">
          {/* Success Icon */}
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>

          {/* Main Message */}
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            🎉 Congratulations!
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            Your restaurant has been successfully set up and is ready for operation!
          </p>

          {/* Success Details */}
          <div className="bg-gradient-to-r from-green-500 to-blue-600 text-white p-6 rounded-lg mb-8">
            <h3 className="text-lg font-semibold mb-3">✅ Setup Complete</h3>
            <ul className="text-sm space-y-2 text-left max-w-md mx-auto">
              <li className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4" />
                <span>Restaurant profile configured</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4" />
                <span>Menu categories and items added</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4" />
                <span>Inventory system initialized</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4" />
                <span>Staff members registered</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4" />
                <span>Account activated and ready</span>
              </li>
            </ul>
          </div>

          {/* Next Steps */}
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            <div className="bg-blue-50 p-4 rounded-lg">
              <Star className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <h4 className="font-semibold text-gray-900 mb-1">Take Orders</h4>
              <p className="text-xs text-gray-600">Start using the EPOS system</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <Star className="w-6 h-6 text-purple-600 mx-auto mb-2" />
              <h4 className="font-semibold text-gray-900 mb-1">Track Analytics</h4>
              <p className="text-xs text-gray-600">Monitor performance metrics</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <Star className="w-6 h-6 text-green-600 mx-auto mb-2" />
              <h4 className="font-semibold text-gray-900 mb-1">Manage Staff</h4>
              <p className="text-xs text-gray-600">Schedule and assign tasks</p>
            </div>
          </div>

          {/* Action Button */}
          <Button
            onClick={handleGoToDashboard}
            size="lg"
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3"
          >
            Go to Dashboard
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>

          <p className="text-sm text-gray-500 mt-4">
            Welcome to RestroManage! Your journey to efficient restaurant management starts now.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default OnboardingSuccess;
