/**
 * Environment Configuration Utility
 * Reads from both build-time (import.meta.env) and runtime (window.__ENV) variables
 * This allows Railway and other deployment platforms to inject variables at runtime
 */

// Extend global window interface to include __ENV
declare global {
  interface Window {
    __ENV?: Record<string, string>;
  }
}

/**
 * Gather environment variables from both build-time and runtime sources
 * Runtime variables (window.__ENV) take precedence over build-time variables
 */
const gatherEnv = (): Record<string, string> => {
  const runtimeEnv: Record<string, string> = window.__ENV || {};
  const buildEnv: Record<string, string> = {};
  
  // import.meta.env exists at build time; guard for type safety
  try {
    const env = import.meta.env || {};
    for (const key of Object.keys(env)) {
      // only include strings for display
      const value = env[key];
      if (typeof value === 'string') {
        buildEnv[key] = value;
      }
    }
  } catch {
    // Ignore errors when import.meta.env is not available
  }
  
  // Runtime environment variables take precedence
  return { ...buildEnv, ...runtimeEnv };
};

/**
 * Get all environment variables
 */
export const getAllEnv = (): Record<string, string> => {
  return gatherEnv();
};

/**
 * Get a specific environment variable with fallback
 */
export const getEnv = (key: string, fallback: string = ''): string => {
  const env = gatherEnv();
  return env[key] || fallback;
};

/**
 * Check if we're in development mode
 */
export const isDevelopment = (): boolean => {
  return getEnv('NODE_ENV') === 'development' || getEnv('DEV') === 'true' || import.meta.env.DEV;
};

/**
 * Check if we're in production mode
 */
export const isProduction = (): boolean => {
  return getEnv('NODE_ENV') === 'production';
};

/**
 * Get API URL with intelligent fallback
 */
export const getApiUrl = (): string => {
  // In development, check if backend is enabled
  if (isDevelopment()) {
    const useBackend = getEnv('VITE_BACKEND_AVAILABLE', 'false') === 'true';
    if (!useBackend) {
      return getEnv('API_GATEWAY_URL') || 'https://api-gateways.up.railway.app'; // Production gateway as fallback
    }
  }

  // Try various API URL environment variables in order of preference
  return getEnv('VITE_API_URL') || 
         getEnv('API_GATEWAY_URL') || 
         getEnv('NEXT_PUBLIC_API_URL') || 
         getEnv('API_URL') || 
         getEnv('BASE_API_URL') ||
         'https://api-gateways.up.railway.app'; // Default to production gateway
};

/**
 * Get port with fallback
 */
export const getPort = (): string => {
  return getEnv('PORT', '3000');
};

/**
 * Redact sensitive values for logging/display
 */
export const redactSensitive = (key: string, value: string): string => {
  const SENSITIVE_PATTERNS = /(SECRET|KEY|TOKEN|PASSWORD|PASS|API_KEY|PRIVATE|JWT|AUTH|SESSION|DATABASE_URL)/i;
  
  if (SENSITIVE_PATTERNS.test(key)) {
    if (!value) return '';
    if (value.length <= 6) return '•••';
    return `${value.slice(0, 2)}•••${value.slice(-2)}`;
  }
  
  return value;
};

/**
 * Get environment variables safe for display (with sensitive values redacted)
 */
export const getSafeEnvForDisplay = (): Record<string, string> => {
  const env = gatherEnv();
  const safeEnv: Record<string, string> = {};
  
  for (const [key, value] of Object.entries(env)) {
    safeEnv[key] = redactSensitive(key, value);
  }
  
  return safeEnv;
};

/**
 * Debug utility to log all environment variables (with sensitive values redacted)
 */
export const debugEnv = (): void => {
  if (isDevelopment()) {
    console.group('🌍 Environment Variables');
    const env = getSafeEnvForDisplay();
    const sortedKeys = Object.keys(env).sort();
    
    for (const key of sortedKeys) {
      console.log(`${key}:`, env[key]);
    }
    console.groupEnd();
  }
};

// Export commonly used environment variables as constants
export const ENV = {
  API_URL: getApiUrl(),
  NODE_ENV: getEnv('NODE_ENV', 'development'),
  PORT: getPort(),
  IS_DEV: isDevelopment(),
  IS_PROD: isProduction(),
} as const;
