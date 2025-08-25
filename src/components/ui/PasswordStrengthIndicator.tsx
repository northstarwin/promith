import React, { useState } from 'react';
import { Check, X, ChevronDown, ChevronUp } from 'lucide-react';
import { calculatePasswordStrength, getPasswordRequirements } from '../../utils/passwordStrength.ts';

interface PasswordStrengthIndicatorProps {
  password: string;
}

const PasswordStrengthIndicator: React.FC<PasswordStrengthIndicatorProps> = ({ password }) => {
  const [showDetails, setShowDetails] = useState(false);
  const strength = calculatePasswordStrength(password);
  const requirements = getPasswordRequirements(password);

  if (!password) return null;

  return (
    <div className="mt-3 space-y-3">
      {/* Strength Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-700">Password Strength</span>
          <span className={`text-sm font-medium ${
            strength.score <= 1 ? 'text-red-600' :
            strength.score <= 2 ? 'text-yellow-600' :
            strength.score <= 3 ? 'text-blue-600' : 'text-green-600'
          }`}>
            {strength.feedback.split(' - ')[0]}
          </span>
        </div>
        
        {/* Progress Bar Container */}
        <div className="relative">
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div 
              className={`h-2 rounded-full transition-all duration-500 ease-out strength-bar ${strength.color} ${
                strength.score === 4 ? 'strength-excellent' : ''
              }`}
              style={{ width: strength.width }}
            />
          </div>
          
          {/* Strength Level Markers */}
          <div className="absolute top-0 left-0 w-full h-2 flex">
            {[0, 1, 2, 3, 4].map((level) => (
              <div key={level} className="flex-1 relative">
                {level > 0 && (
                  <div className="absolute left-0 top-0 w-px h-2 bg-white opacity-50" />
                )}
              </div>
            ))}
          </div>
        </div>
        
        {/* Strength Labels */}
        <div className="flex justify-between text-xs text-slate-500">
          <span>Weak</span>
          <span>Fair</span>
          <span>Good</span>
          <span>Strong</span>
        </div>
      </div>

      {/* Expandable Requirements */}
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <button
          type="button"
          onClick={() => setShowDetails(!showDetails)}
          className="w-full flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
        >
          <span className="text-sm font-medium text-slate-700">
            Password Requirements
          </span>
          {showDetails ? (
            <ChevronUp className="h-4 w-4 text-slate-500" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-500" />
          )}
        </button>
        
        {showDetails && (
          <div className="p-3 bg-white border-t border-slate-200">
            <div className="space-y-2">
              {requirements.map((req: { text: string; met: boolean }, index: number) => (
                <div key={index} className="flex items-center gap-2">
                  <div className={`flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center ${
                    req.met ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    {req.met ? (
                      <Check className="h-3 w-3 text-green-600" />
                    ) : (
                      <X className="h-3 w-3 text-red-600" />
                    )}
                  </div>
                  <span className={`text-sm ${
                    req.met ? 'text-green-700' : 'text-red-700'
                  }`}>
                    {req.text}
                  </span>
                </div>
              ))}
            </div>
            
            {/* Additional Tips */}
            <div className="mt-3 pt-3 border-t border-slate-200">
              <p className="text-xs text-slate-600">
                <strong>Tips:</strong> Use a mix of uppercase, lowercase, numbers, and symbols. 
                Avoid common words or personal information.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Feedback Message */}
      <div className={`text-sm ${
        strength.score <= 1 ? 'text-red-600' :
        strength.score <= 2 ? 'text-yellow-600' :
        strength.score <= 3 ? 'text-blue-600' : 'text-green-600'
      }`}>
        {strength.feedback}
      </div>
    </div>
  );
};

export default PasswordStrengthIndicator;
