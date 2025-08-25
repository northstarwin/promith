import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/components/ui/sonner";
import { Delete, Shield } from "lucide-react";
import { useAuth } from "@/components/contexts/AuthContext";

const StaffPINEntry: React.FC = () => {
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { setUserRole } = useAuth();

  // Get the intended destination from location state
  const from = location.state?.from?.pathname || null;

  // PIN validation with specific access levels
  const handlePINSubmit = async (pinToCheck?: string) => {
    const currentPin = pinToCheck || pin;
    
    if (!currentPin) {
      toast.error("Please enter your PIN");
      return;
    }

    setIsLoading(true);

    // Simulate PIN validation with specific PINs
    setTimeout(() => {
      if (currentPin === '0000') {
        // Admin access
        setUserRole('admin');
        toast.success("Admin access granted! Redirecting...");
        // Redirect to intended destination or default admin dashboard
        const destination = from?.startsWith('/admin') ? from : '/admin/dashboard';
        navigate(destination, { replace: true });
      } else if (currentPin === '1234') {
        // Staff access
        setUserRole('staff');
        toast.success("Staff access granted! Redirecting...");
        // Redirect to intended destination or default staff dashboard
        const destination = from?.startsWith('/staff') ? from : '/staff/dashboard';
        navigate(destination, { replace: true });
      } else {
        toast.error("Invalid PIN. Please try again.");
        setPin(''); // Clear the PIN input
      }
      setIsLoading(false);
    }, 500);
  };

  const handleNumberClick = (number: string) => {
    if (pin.length < 4) {
      const newPin = pin + number;
      setPin(newPin);
      
      // Auto-login when 4 digits are entered
      if (newPin.length === 4) {
        setTimeout(() => {
          handlePINSubmit(newPin);
        }, 200); // Small delay for visual feedback
      }
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
  };

  const handleClear = () => {
    setPin('');
  };

  const renderPinDots = () => {
    return (
      <div className="flex justify-center gap-2 sm:gap-3 mb-6">
        {[...Array(4)].map((_, index) => (
          <div
            key={index}
            className={`w-8 h-8 sm:w-10 sm:h-10 border-2 rounded-lg flex items-center justify-center transition-all duration-200 ${
              pin.length > index 
                ? 'border-blue-500 bg-blue-50 shadow-sm' 
                : 'border-gray-300 bg-gray-50'
            }`}
          >
            {pin.length > index && (
              <div className={`w-2 h-2 sm:w-3 sm:h-3 bg-blue-600 rounded-full ${isLoading && pin.length === 4 ? 'animate-pulse' : ''}`}></div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderNumberButton = (number: string) => (
    <Button
      key={number}
      variant="outline"
      className="w-12 h-12 sm:w-14 sm:h-14 text-base sm:text-lg font-bold rounded-lg sm:rounded-xl border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 shadow-sm hover:shadow-md active:scale-95"
      onClick={() => handleNumberClick(number)}
      disabled={isLoading}
    >
      {number}
    </Button>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 p-3 sm:p-4">
      <div className="w-full max-w-xs sm:max-w-sm mx-auto">
        <Card className="shadow-xl border-0 bg-white rounded-xl sm:rounded-2xl overflow-hidden">
          <CardHeader className="text-center pb-2 sm:pb-3 pt-4 sm:pt-6 px-4 sm:px-6">
            <div className="mb-3 sm:mb-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-3">
                <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
              </div>
            </div>
            <CardTitle className="text-xl sm:text-2xl font-bold text-gray-900 mb-1 sm:mb-2">
              Staff Login
            </CardTitle>
            <p className="text-gray-600 text-xs sm:text-sm">
              Enter your PIN to access the system
            </p>
          </CardHeader>
          
          <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
            {/* PIN Dots Display */}
            {renderPinDots()}

            {/* Numpad */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-4 sm:mb-6 justify-items-center">
              {/* Row 1 */}
              {renderNumberButton('1')}
              {renderNumberButton('2')}
              {renderNumberButton('3')}
              
              {/* Row 2 */}
              {renderNumberButton('4')}
              {renderNumberButton('5')}
              {renderNumberButton('6')}
              
              {/* Row 3 */}
              {renderNumberButton('7')}
              {renderNumberButton('8')}
              {renderNumberButton('9')}
              
              {/* Row 4 */}
              <Button
                variant="outline"
                className="w-12 h-12 sm:w-14 sm:h-14 text-base sm:text-lg font-bold rounded-lg sm:rounded-xl border-2 border-gray-200 hover:border-red-300 hover:bg-red-50 transition-all duration-200 shadow-sm hover:shadow-md active:scale-95"
                onClick={handleClear}
                disabled={isLoading}
              >
                ×
              </Button>
              
              {renderNumberButton('0')}
              
              <Button
                variant="outline"
                className="w-12 h-12 sm:w-14 sm:h-14 text-sm font-bold rounded-lg sm:rounded-xl border-2 border-gray-200 hover:border-orange-300 hover:bg-orange-50 transition-all duration-200 shadow-sm hover:shadow-md active:scale-95"
                onClick={handleDelete}
                disabled={isLoading}
              >
                <Delete className="w-3 h-3 sm:w-4 sm:h-4" />
              </Button>
            </div>

            {/* Login Button */}
            <Button 
              className="w-full h-10 sm:h-11 text-sm sm:text-base font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg sm:rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => handlePINSubmit()}
              disabled={isLoading || pin.length !== 4}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Verifying...
                </div>
              ) : pin.length === 4 ? (
                'Logging in...'
              ) : (
                `Enter PIN (${pin.length}/4)`
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StaffPINEntry;
