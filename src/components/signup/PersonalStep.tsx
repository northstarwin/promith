import React, { useState, useRef, useEffect } from 'react';
import { getApiUrl } from '../../data/environment';

interface PersonalStepProps {
  formData: {
    firstName: string;
    lastName: string;
    phone: string;
    address: string;
    city: string;
    postcode: string;
  };
  termsChecked: boolean;
  isSubmitting: boolean;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onTermsChange: (checked: boolean) => void;
  onSubmit: (e: React.FormEvent) => void;
  onPrev: () => void;
}

interface AutocompleteSuggestion {
  address: string;
  url: string;
  id: string;
}

interface FullAddress {
  postcode: string;
  latitude: number;
  longitude: number;
  formatted_address: string[];
  thoroughfare: string;
  building_name: string;
  sub_building_name: string;
  sub_building_number: string;
  building_number: string;
  line_1: string;
  line_2: string;
  line_3: string;
  line_4: string;
  locality: string;
  town_or_city: string;
  county: string;
  district: string;
  country: string;
  residential: boolean;
}

const PersonalStep: React.FC<PersonalStepProps> = ({
  formData,
  termsChecked,
  isSubmitting,
  onInputChange,
  onTermsChange,
  onSubmit,
  onPrev
}) => {
  const [addressSuggestions, setAddressSuggestions] = useState<AutocompleteSuggestion[]>([]);
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const [showAddressList, setShowAddressList] = useState(false);
  const [addressSearch, setAddressSearch] = useState('');
  const addressListRef = useRef<HTMLDivElement>(null);

  // Close address list when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (addressListRef.current && !addressListRef.current.contains(event.target as Node)) {
        setShowAddressList(false);
      }
    };

    if (showAddressList) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showAddressList]);

  const fetchAutocompleteSuggestions = async (term: string) => {
    if (term.length < 3) {
      setAddressSuggestions([]);
      setShowAddressList(false);
      return;
    }

    setIsLoadingAddress(true);

    try {
      const response = await fetch(`${getApiUrl()}/api/operations/autocomplete/${encodeURIComponent(term)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        setAddressSuggestions(data.suggestions || []);
        setShowAddressList(data.suggestions && data.suggestions.length > 0);
      } else {
        setAddressSuggestions([]);
        setShowAddressList(false);
      }
    } catch (error) {
      console.error('Error fetching autocomplete suggestions:', error);
      setAddressSuggestions([]);
      setShowAddressList(false);
    } finally {
      setIsLoadingAddress(false);
    }
  };

  const getFullAddress = async (addressId: string) => {
    try {
      const response = await fetch(`${getApiUrl()}/api/operations/get-address/${addressId}`);
      const data = await response.json();
      
      if (response.ok && data.success) {
        return data.address as FullAddress;
      }
      return null;
    } catch (error) {
      console.error('Error fetching full address:', error);
      return null;
    }
  };

  const handleAddressInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setAddressSearch(value);
    
    // Clear previous state
    setAddressSuggestions([]);
    setShowAddressList(false);

    // Fetch suggestions if term is long enough
    if (value.trim().length >= 3) {
      fetchAutocompleteSuggestions(value.trim());
    }
  };

  const handleAddressSelect = async (selectedSuggestion: AutocompleteSuggestion) => {
    // Get full address details
    const fullAddress = await getFullAddress(selectedSuggestion.id);
    
    if (fullAddress) {
      // Update form with full address details
      const addressEvent = {
        target: { name: 'address', value: fullAddress.line_1 }
      } as React.ChangeEvent<HTMLInputElement>;
      
      const cityEvent = {
        target: { name: 'city', value: fullAddress.town_or_city }
      } as React.ChangeEvent<HTMLInputElement>;
      
      const postcodeEvent = {
        target: { name: 'postcode', value: fullAddress.postcode }
      } as React.ChangeEvent<HTMLInputElement>;
      
      onInputChange(addressEvent);
      onInputChange(cityEvent);
      onInputChange(postcodeEvent);
    } else {
      // Fallback to suggestion address
      const addressEvent = {
        target: { name: 'address', value: selectedSuggestion.address }
      } as React.ChangeEvent<HTMLInputElement>;
      
      onInputChange(addressEvent);
    }
    
    setShowAddressList(false);
    setAddressSuggestions([]);
    setAddressSearch('');
  };

  return (
    <div className="fade-in-up">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-3">
            Your Personal Details
          </h2>
          <p className="text-slate-500">We need this to verify your account.</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="form-group">
              <label htmlFor="first-name" className="block text-sm font-semibold text-slate-700 mb-2">
                First Name
              </label>
              <input
                type="text"
                id="first-name"
                name="firstName"
                required
                className="form-input block w-full"
                placeholder="Your first name"
                value={formData.firstName}
                onChange={onInputChange}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="last-name" className="block text-sm font-semibold text-slate-700 mb-2">
                Last Name
              </label>
              <input
                type="text"
                id="last-name"
                name="lastName"
                required
                className="form-input block w-full"
                placeholder="Your last name"
                value={formData.lastName}
                onChange={onInputChange}
              />
            </div>
            
            <div className="form-group md:col-span-2">
              <label htmlFor="phone" className="block text-sm font-semibold text-slate-700 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                required
                className="form-input block w-full"
                placeholder="e.g. 07123456789"
                value={formData.phone}
                onChange={onInputChange}
              />
            </div>
            
            <div className="form-group md:col-span-2 relative">
              <label htmlFor="address" className="block text-sm font-semibold text-slate-700 mb-2">
                Address
                <span className="ml-2 text-xs text-slate-500">(Start typing to search)</span>
                {formData.address && (
                  <span className="ml-2 text-xs text-green-600 font-normal">(Selected)</span>
                )}
              </label>
              <div className="relative">
                <input
                  type="text"
                  id="address"
                  name="address"
                  required
                  className={`form-input block w-full ${formData.address ? 'bg-green-50 border-green-200' : ''}`}
                  placeholder="Start typing your address..."
                  value={addressSearch || formData.address}
                  onChange={handleAddressInputChange}
                />
                {isLoadingAddress && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-indigo-600"></div>
                  </div>
                )}
              </div>
              
              {/* Address suggestions dropdown */}
              {showAddressList && addressSuggestions.length > 0 && (
                <div 
                  ref={addressListRef}
                  className="absolute z-10 w-full mt-1 bg-white border border-slate-300 rounded-md shadow-lg max-h-60 overflow-hidden"
                >
                  <div className="max-h-60 overflow-y-auto">
                    {addressSuggestions.map((suggestion, index) => (
                      <button
                        key={index}
                        type="button"
                        className="w-full px-4 py-3 text-left hover:bg-slate-50 focus:bg-slate-50 focus:outline-none border-b border-slate-100 last:border-b-0"
                        onClick={() => handleAddressSelect(suggestion)}
                      >
                        <div className="text-sm text-slate-900">
                          {suggestion.address}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="city" className="block text-sm font-semibold text-slate-700 mb-2">
                City
                {formData.city && (
                  <span className="ml-2 text-xs text-green-600 font-normal">(Auto-filled)</span>
                )}
              </label>
              <input
                type="text"
                id="city"
                name="city"
                required
                className={`form-input block w-full ${formData.city ? 'bg-green-50 border-green-200' : ''}`}
                placeholder="Your city"
                value={formData.city}
                onChange={onInputChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="postcode" className="block text-sm font-semibold text-slate-700 mb-2">
                Postcode
                {formData.postcode && (
                  <span className="ml-2 text-xs text-green-600 font-normal">(Auto-filled)</span>
                )}
              </label>
              <input
                type="text"
                id="postcode"
                name="postcode"
                required
                className={`form-input block w-full ${formData.postcode ? 'bg-green-50 border-green-200' : ''}`}
                placeholder="e.g. SW1A 0AA, M1 1AA, LS1 1AA"
                value={formData.postcode}
                onChange={onInputChange}
              />
            </div>
          </div>

          <div className="mt-8">
            <div className="flex items-center mb-6">
              <input
                type="checkbox"
                id="terms-checkbox"
                className="w-5 h-5 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                checked={termsChecked}
                onChange={(e) => onTermsChange(e.target.checked)}
              />
              <label htmlFor="terms-checkbox" className="ml-3 text-sm text-slate-600">
                I agree to the{' '}
                <a href="#" className="text-blue-600 hover:text-blue-800 font-medium">
                  Terms of Service
                </a>{' '}
                and{' '}
                <a href="#" className="text-blue-600 hover:text-blue-800 font-medium">
                  Privacy Policy
                </a>
              </label>
            </div>

            <div className="flex justify-between gap-4">
              <button
                type="button"
                onClick={onPrev}
                className="flex-1 bg-slate-100 text-slate-700 py-3 px-6 rounded-lg font-semibold hover:bg-slate-200 transition-colors duration-200"
              >
                Previous
              </button>
              <button
                type="submit"
                disabled={!termsChecked || isSubmitting}
                className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                {isSubmitting ? 'Creating Account...' : 'Create Account'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PersonalStep;
