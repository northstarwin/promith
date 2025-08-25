import React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import PasswordStrengthIndicator from '../ui/PasswordStrengthIndicator';
import { calculatePasswordStrength } from '../../utils/passwordStrength';

interface AccountStepProps {
  formData: {
    email: string;
    password: string;
    confirmPassword: string;
  };
  isPasswordVisible: boolean;
  isConfirmPasswordVisible: boolean;
  isSubmitting: boolean;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onPasswordVisibilityToggle: () => void;
  onConfirmPasswordVisibilityToggle: () => void;
  onNext: () => void;
}

const AccountStep: React.FC<AccountStepProps> = ({
  formData,
  isPasswordVisible,
  isConfirmPasswordVisible,
  isSubmitting,
  onInputChange,
  onPasswordVisibilityToggle,
  onConfirmPasswordVisibilityToggle,
  onNext
}) => {
  const passwordStrength = calculatePasswordStrength(formData.password);
  const isPasswordStrong = passwordStrength.score >= 3; // Require at least "Good" strength

  return (
    <div className="fade-in-up">
      <div className="max-w-md mx-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-3">
            Create Your Account
          </h2>
          <p className="text-slate-500">Let's get started with your RestroManager account.</p>
        </div>

      <div className="space-y-6">
        <div className="form-group">
          <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-2">
            Email Address
          </label>
          <input
            type="email"
            id="email"
            name="email"
            required
            className="form-input block w-full"
            placeholder="your@email.com"
            value={formData.email}
            onChange={onInputChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-2">
            Password
          </label>
          <div className="relative">
            <input
              type={isPasswordVisible ? "text" : "password"}
              id="password"
              name="password"
              required
              className="form-input block w-full pr-12"
              placeholder="Choose a strong password"
              value={formData.password}
              onChange={onInputChange}
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 flex items-center pr-3"
              onClick={onPasswordVisibilityToggle}
            >
              {isPasswordVisible ? (
                <EyeOff className="h-5 w-5 text-gray-400" />
              ) : (
                <Eye className="h-5 w-5 text-gray-400" />
              )}
            </button>
          </div>
          <PasswordStrengthIndicator password={formData.password} />
        </div>

        <div className="form-group">
          <label htmlFor="confirmPassword" className="block text-sm font-semibold text-slate-700 mb-2">
            Confirm Password
          </label>
          <div className="relative">
            <input
              type={isConfirmPasswordVisible ? "text" : "password"}
              id="confirmPassword"
              name="confirmPassword"
              required
              className={`form-input block w-full pr-12 ${
                formData.confirmPassword && formData.password !== formData.confirmPassword 
                  ? 'border-red-500 focus:border-red-500' 
                  : ''
              }`}
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={onInputChange}
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 flex items-center pr-3"
              onClick={onConfirmPasswordVisibilityToggle}
            >
              {isConfirmPasswordVisible ? (
                <EyeOff className="h-5 w-5 text-gray-400" />
              ) : (
                <Eye className="h-5 w-5 text-gray-400" />
              )}
            </button>
          </div>
          {formData.confirmPassword && formData.password !== formData.confirmPassword && (
            <p className="mt-1 text-sm text-red-600">Passwords do not match</p>
          )}
        </div>
      </div>

      <div className="mt-10 flex flex-col sm:items-end space-y-3">
        {formData.password && !isPasswordStrong && (
          <p className="text-sm text-amber-600 bg-amber-50 px-3 py-2 rounded-lg border border-amber-200">
            Please create a stronger password to continue
          </p>
        )}
        <button 
          type="button" 
          onClick={onNext} 
          disabled={
            isSubmitting || 
            !formData.email || 
            !formData.password || 
            !formData.confirmPassword || 
            formData.password !== formData.confirmPassword ||
            !isPasswordStrong
          } 
          className="w-full sm:w-auto btn-primary px-8 py-3"
        >
          <span className={`${isSubmitting ? 'hidden' : 'inline'}`}>Get Started</span>
          <span className={`${isSubmitting ? 'inline' : 'hidden'} flex items-center gap-2`}>
            <span className="loading-spinner"></span> Processing...
          </span>
        </button>
      </div>
      </div>
    </div>
  );
};

export default AccountStep;
