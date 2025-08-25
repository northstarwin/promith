(function(){
  // Frontend runtime environment configuration - PRODUCTION
  window.__ENV = {
    // API Configuration - Production Railway URLs
    VITE_API_URL: "https://api-gateways.up.railway.app",
    API_GATEWAY_URL: "https://api-gateways.up.railway.app", 
    NEXT_PUBLIC_API_URL: "https://api-gateways.up.railway.app",
    API_URL: "https://api-gateways.up.railway.app",
    BASE_API_URL: "https://api-gateways.up.railway.app",
    
    // Service URLs for production
    VITE_API_GATEWAY_URL: "https://api-gateways.up.railway.app",
    VITE_AUTH_API_URL: "https://authservices.up.railway.app",
    VITE_ANALYTICS_API_URL: "https://analytics-production-d435.up.railway.app", 
    VITE_STAFF_API_URL: "https://staffs.up.railway.app",
    VITE_TASKS_API_URL: "https://tasks-module.up.railway.app",
    VITE_OPERATIONS_API_URL: "https://operations.up.railway.app",
    
    // Environment
    PORT: "3000",
    NODE_ENV: "production",
    ENVIRONMENT: "production",
    
    // Feature flags
    ENABLE_LOGS: "true",
    ENABLE_DEBUG: "false"
  };
  
  console.log("[ENV] Frontend environment loaded (PRODUCTION):", window.__ENV);
})();
