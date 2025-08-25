import React from 'react';
import { OnboardingProvider } from '@/components/contexts/OnboardingContext';
import OnboardingWizard from '@/components/onboarding/OnboardingWizard';

const OnboardingWizardPage: React.FC = () => {
  return (
    <OnboardingProvider>
      <OnboardingWizard />
    </OnboardingProvider>
  );
};

export default OnboardingWizardPage;
