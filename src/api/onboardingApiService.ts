// Mock onboarding API service for local-only development
import { OnboardingData } from '@/components/contexts/OnboardingContext';

export interface OnboardingResponse {
  success: boolean;
  message: string;
  restaurantId?: string;
  data?: any;
}

export interface BusinessValidationResponse {
  isValid: boolean;
  companyName?: string;
  address?: string;
  registrationNumber?: string;
  message?: string;
}

class OnboardingApiService {
  async createRestaurant(data: OnboardingData): Promise<OnboardingResponse> {
    // Mock delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return {
      success: true,
      message: 'Restaurant created successfully (mock)',
      restaurantId: `mock_${Date.now()}`,
      data: {
        restaurantCode: 'MOCK123',
        ownerPin: '1234'
      }
    };
  }

  async submitRegistrationForm(formData: FormData): Promise<OnboardingResponse> {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    return {
      success: true,
      message: 'Registration form submitted successfully (mock)',
      restaurantId: `mock_reg_${Date.now()}`
    };
  }

  async checkBusinessRegistration(registrationNumber: string): Promise<BusinessValidationResponse> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      isValid: true,
      companyName: 'Mock Restaurant Ltd',
      address: '123 Mock Street, Mock City',
      registrationNumber: registrationNumber,
      message: 'Business registration validated (mock)'
    };
  }

  async uploadBusinessDocuments(files: FileList): Promise<OnboardingResponse> {
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    return {
      success: true,
      message: 'Business documents uploaded successfully (mock)',
      data: {
        uploadedFiles: Array.from(files).map(file => file.name)
      }
    };
  }

  async finalizeOnboarding(restaurantId: string): Promise<OnboardingResponse> {
    await new Promise(resolve => setTimeout(resolve, 600));
    
    return {
      success: true,
      message: 'Onboarding finalized successfully (mock)',
      restaurantId,
      data: {
        status: 'completed',
        accessLevel: 'full'
      }
    };
  }

  async checkHealth(): Promise<{ status: string; timestamp: string }> {
    return {
      status: 'healthy (mock)',
      timestamp: new Date().toISOString()
    };
  }
}

const onboardingApiService = new OnboardingApiService();

// Named export for compatibility
export { onboardingApiService };

// Default export
export default onboardingApiService;
