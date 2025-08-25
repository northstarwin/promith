/**
 * Mock file upload utility for local-only operation
 */

export interface UploadResponse {
  url: string;
  publicId: string;
  success: boolean;
}

// File upload utility function - returns mock data for local development
export const uploadFile = async (file: File, folder: string = 'uploads'): Promise<{ url: string; filename: string }> => {
  // Mock file upload for local-only operation
  return {
    url: URL.createObjectURL(file),
    filename: file.name
  };
};

// Compatibility function for different upload response format
export const uploadFileAdvanced = async (file: File): Promise<UploadResponse> => {
  // Mock file upload for local-only operation
  return {
    url: URL.createObjectURL(file),
    publicId: `local_${Date.now()}_${file.name}`,
    success: true
  };
};

// Image compression utility
export const compressImage = async (file: File, maxWidth: number = 800, quality: number = 0.7): Promise<File> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      const { width, height } = img;
      const ratio = Math.min(maxWidth / width, maxWidth / height);
      
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      
      ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      canvas.toBlob((blob) => {
        if (blob) {
          const compressedFile = new File([blob], file.name, {
            type: file.type,
            lastModified: Date.now()
          });
          resolve(compressedFile);
        } else {
          resolve(file);
        }
      }, file.type, quality);
    };
    
    img.src = URL.createObjectURL(file);
  });
};

// File validation utility
export const validateFile = (file: File, maxSize: number = 5 * 1024 * 1024, allowedTypes: string[] = ['image/jpeg', 'image/png', 'image/webp']): boolean => {
  if (file.size > maxSize) {
    return false;
  }
  
  if (!allowedTypes.includes(file.type)) {
    return false;
  }
  
  return true;
};

// Alias for backward compatibility
export const validateFileType = validateFile;
