import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { useOnboarding } from '@/components/contexts/OnboardingContext';
import { Alert, AlertDescription } from '@/components/ui/alert';

// Import step components (will create these next)
import WelcomeStep from './WelcomeStep';
import CategoriesStep from './CategoriesStep';
import MenuItemsStep from './MenuItemsStep';
import InventoryStep from './InventoryStep';
import StaffStep from './StaffStep';
import CompletionStep from './CompletionStep';

const OnboardingWizard: React.FC = () => {
  const {
    currentStep,
    totalSteps,
    steps,
    isLoading,
    error,
    nextStep,
    prevStep,
    validateCurrentStep,
    getStepErrors,
    saveProgress,
  } = useOnboarding();

  const currentStepData = steps[currentStep];
  const progress = ((currentStep + 1) / totalSteps) * 100;
  const canGoNext = validateCurrentStep();
  const stepErrors = getStepErrors();

  const handleNext = async () => {
    if (canGoNext) {
      await saveProgress();
      nextStep();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      prevStep();
    }
  };

  const renderCurrentStep = () => {
    switch (currentStepData.id) {
      case 'welcome':
        return <WelcomeStep />;
      case 'categories':
        return <CategoriesStep />;
      case 'menu-items':
        return <MenuItemsStep />;
      case 'inventory':
        return <InventoryStep />;
      case 'staff':
        return <StaffStep />;
      case 'completion':
        return <CompletionStep />;
      default:
        return <div>Step not found</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome to RestroManage
          </h1>
          <p className="text-gray-600">
            Let's set up your restaurant in just a few simple steps
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm font-medium text-gray-700">
              Step {currentStep + 1} of {totalSteps}
            </span>
            <span className="text-sm text-gray-600">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Steps Navigation */}
        <div className="flex justify-center mb-8">
          <div className="flex space-x-4">
            {steps.map((step, index) => (
              <div
                key={step.id}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  step.isActive
                    ? 'bg-blue-100 text-blue-800'
                    : step.isCompleted
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    step.isActive
                      ? 'bg-blue-600 text-white'
                      : step.isCompleted
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-300 text-gray-600'
                  }`}
                >
                  {step.isCompleted ? (
                    <Check size={14} />
                  ) : (
                    index + 1
                  )}
                </div>
                <span className="hidden sm:inline">{step.title}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Main Content Card */}
        <Card className="shadow-lg">
          <CardHeader className="bg-white border-b">
            <CardTitle className="text-xl text-center">
              {currentStepData.title}
            </CardTitle>
            <p className="text-gray-600 text-center">
              {currentStepData.description}
            </p>
          </CardHeader>

          <CardContent className="p-6">
            {/* Error Display */}
            {error && (
              <Alert className="mb-4 border-red-200 bg-red-50">
                <AlertDescription className="text-red-800">
                  {error}
                </AlertDescription>
              </Alert>
            )}

            {/* Validation Errors */}
            {stepErrors.length > 0 && (
              <Alert className="mb-4 border-yellow-200 bg-yellow-50">
                <AlertDescription className="text-yellow-800">
                  <strong>Please complete the following:</strong>
                  <ul className="mt-2 list-disc list-inside">
                    {stepErrors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}

            {/* Step Content */}
            <div className="min-h-[400px]">
              {renderCurrentStep()}
            </div>

            {/* Loading Overlay */}
            {isLoading && (
              <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                  <p className="text-gray-600">Saving progress...</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8">
          <Button
            variant="outline"
            onClick={handlePrev}
            disabled={currentStep === 0 || isLoading}
            className="flex items-center space-x-2"
          >
            <ChevronLeft size={16} />
            <span>Previous</span>
          </Button>

          <Button
            onClick={handleNext}
            disabled={!canGoNext || isLoading}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700"
          >
            <span>
              {currentStep === totalSteps - 1 ? 'Complete Setup' : 'Next Step'}
            </span>
            <ChevronRight size={16} />
          </Button>
        </div>

        {/* Help Text */}
        <div className="text-center mt-6 text-sm text-gray-600">
          <p>
            Need help? Contact our support team at{' '}
            <a href="mailto:support@restromanage.com" className="text-blue-600 hover:underline">
              support@restromanage.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default OnboardingWizard;
