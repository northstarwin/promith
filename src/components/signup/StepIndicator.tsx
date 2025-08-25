import React from 'react';
import { Check } from 'lucide-react';

interface StepConfig {
  id: string;
  label: string;
}

interface StepIndicatorProps {
  steps: StepConfig[];
  currentStep: number;
}

const StepIndicator: React.FC<StepIndicatorProps> = ({ steps, currentStep }) => {
  return (
    <div className="w-full py-6">
      {/* Desktop Step Indicator */}
      <div className="hidden md:flex items-center">
        {steps.map((stepItem, index) => (
          <div 
            key={stepItem.id} 
            className={`flex-1 flex flex-col items-center relative ${
              index === currentStep - 1 ? 'active' : ''
            } ${index < currentStep - 1 ? 'completed' : ''}`}
          >
            <div 
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 relative z-10 transition-all duration-300 ${
                index === currentStep - 1
                  ? 'bg-indigo-600 border-indigo-600 text-white scale-110 shadow-lg' 
                  : index < currentStep - 1
                    ? 'bg-green-500 border-green-500 text-white shadow-md' 
                    : 'bg-white border-gray-300 text-gray-600 shadow-sm'
              }`}
            >
              {index < currentStep - 1 ? <Check className="w-5 h-5" /> : index + 1}
            </div>
            <div 
              className={`text-sm text-center mt-3 px-2 transition-all duration-300 ${
                index === currentStep - 1 || index < currentStep - 1
                  ? 'text-gray-800 font-semibold' 
                  : 'text-gray-500'
              }`}
            >
              {stepItem.label}
            </div>
            {index < steps.length - 1 && (
              <div 
                className={`h-1 w-full absolute top-5 left-1/2 transform -translate-y-1/2 transition-all duration-300 ${
                  index < currentStep - 1 ? 'bg-green-500' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Mobile Step Indicator */}
      <div className="md:hidden">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-medium text-gray-600">
            Step {currentStep} of {steps.length}
          </span>
          <span className="text-sm font-medium text-indigo-600">
            {steps[currentStep - 1]?.label}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${(currentStep / steps.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default StepIndicator;
