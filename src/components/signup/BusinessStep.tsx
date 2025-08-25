import React, { useState } from 'react';
import { Upload, X } from 'lucide-react';

interface BusinessStepProps {
  formData: {
    businessName: string;
    businessAddress: string;
    businessType: string;
    annualRevenue: string;
    cuisines: string[];
    minPrice: number;
    maxPrice: number;
    logoFile: File | null;
  };
  isSubmitting: boolean;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onCheckboxChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onPriceChange: (type: 'min' | 'max', value: number) => void;
  onFileChange: (file: File | null) => void;
  onNext: () => void;
  onPrev: () => void;
}

const BusinessStep: React.FC<BusinessStepProps> = ({
  formData,
  isSubmitting,
  onInputChange,
  onCheckboxChange,
  onPriceChange,
  onFileChange,
  onNext,
  onPrev
}) => {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        onFileChange(file);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type.startsWith('image/')) {
        onFileChange(file);
      }
    }
  };

  return (
    <div className="fade-in-up">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-3">
            Tell Us About Your Business
          </h2>
          <p className="text-slate-500">Help us understand your restaurant better.</p>
        </div>
      
      <div className="space-y-6">
        {/* Logo Upload */}
        <div className="form-group">
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Restaurant Logo
          </label>
          <div
            className={`relative border-2 border-dashed rounded-lg p-6 transition-colors ${
              dragActive 
                ? 'border-blue-400 bg-blue-50' 
                : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            {formData.logoFile ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <img
                    src={URL.createObjectURL(formData.logoFile)}
                    alt="Logo preview"
                    className="w-12 h-12 object-cover rounded-lg"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{formData.logoFile.name}</p>
                    <p className="text-xs text-gray-500">
                      {(formData.logoFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onFileChange(null)}
                  className="text-red-500 hover:text-red-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="text-center">
                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                <div className="mt-4">
                  <label htmlFor="logo-upload" className="cursor-pointer">
                    <span className="mt-2 block text-sm font-medium text-gray-900">
                      Drop your logo here, or <span className="text-blue-600">browse</span>
                    </span>
                    <span className="mt-1 block text-xs text-gray-500">
                      PNG, JPG, GIF up to 10MB
                    </span>
                  </label>
                  <input
                    id="logo-upload"
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="business-name" className="block text-sm font-semibold text-slate-700 mb-2">
            Business Name
          </label>
          <input
            type="text"
            id="business-name"
            name="businessName"
            required
            className="form-input block w-full"
            placeholder="Your restaurant name"
            value={formData.businessName}
            onChange={onInputChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="business-address" className="block text-sm font-semibold text-slate-700 mb-2">
            Business Address
          </label>
          <input
            type="text"
            id="business-address"
            name="businessAddress"
            required
            className="form-input block w-full"
            placeholder="123 Main Street, City, State, ZIP"
            value={formData.businessAddress}
            onChange={onInputChange}
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="business-type" className="block text-sm font-semibold text-slate-700 mb-2">
            Business Type
          </label>
          <select
            id="business-type"
            name="businessType"
            required
            className="form-input block w-full"
            value={formData.businessType}
            onChange={onInputChange}
          >
            <option value="">Select your business type</option>
            <option value="fine-dining">Fine Dining</option>
            <option value="casual-dining">Casual Dining</option>
            <option value="fast-casual">Fast Casual</option>
            <option value="cafe">Cafe</option>
            <option value="bar">Bar/Pub</option>
            <option value="food-truck">Food Truck</option>
            <option value="catering">Catering</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="annual-revenue" className="block text-sm font-semibold text-slate-700 mb-2">
            Annual Revenue
          </label>
          <select
            id="annual-revenue"
            name="annualRevenue"
            required
            className="form-input block w-full"
            value={formData.annualRevenue}
            onChange={onInputChange}
          >
            <option value="">Select revenue range</option>
            <option value="under-100k">Under £100,000</option>
            <option value="100k-250k">£100,000 - £250,000</option>
            <option value="250k-500k">£250,000 - £500,000</option>
            <option value="500k-1m">£500,000 - £1,000,000</option>
            <option value="1m-plus">£1,000,000+</option>
          </select>
        </div>

        <div className="form-group">
          <label className="block text-sm font-semibold text-slate-700 mb-3">Cuisine Types</label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {['British', 'Italian', 'Indian', 'Chinese', 'French', 'Mexican', 'Japanese', 'Thai', 'Mediterranean', 'American', 'Vegetarian', 'Other'].map((cuisine) => (
              <label key={cuisine} className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="cuisine"
                  value={cuisine}
                  checked={formData.cuisines.includes(cuisine)}
                  onChange={onCheckboxChange}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-slate-600">{cuisine}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="block text-sm font-semibold text-slate-700 mb-3">
            Average Price Range per Person
          </label>
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <label className="text-xs text-slate-500">Minimum £</label>
              <input
                type="range"
                id="min-price"
                name="minPrice"
                min="5"
                max="100"
                value={formData.minPrice}
                onChange={(e) => onPriceChange('min', parseInt(e.target.value))}
                className="w-full"
              />
              <span className="text-sm font-semibold text-slate-700">£{formData.minPrice}</span>
            </div>
            <div className="flex-1">
              <label className="text-xs text-slate-500">Maximum £</label>
              <input
                type="range"
                id="max-price"
                name="maxPrice"
                min="10"
                max="200"
                value={formData.maxPrice}
                onChange={(e) => onPriceChange('max', parseInt(e.target.value))}
                className="w-full"
              />
              <span className="text-sm font-semibold text-slate-700">£{formData.maxPrice}</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-10 flex flex-col-reverse sm:flex-row sm:justify-between items-center gap-4">
        <button type="button" onClick={onPrev} className="w-full sm:w-auto btn-secondary px-6 py-3">
          Back
        </button>
        <button type="button" onClick={onNext} disabled={isSubmitting} className="w-full sm:w-auto btn-primary px-8 py-3">
          <span className={`${isSubmitting ? 'hidden' : 'inline'}`}>Next Step</span>
          <span className={`${isSubmitting ? 'inline' : 'hidden'} flex items-center gap-2`}>
            <span className="loading-spinner"></span> Processing...
          </span>
        </button>
      </div>
      </div>
    </div>
  );
};

export default BusinessStep;
