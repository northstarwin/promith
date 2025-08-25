/**
 * AI Performance Optimization Utilities
 * Implements various performance optimization patterns for AI features
 */

import React from 'react';
import logger from '@/components/utils/logger';

// Performance monitoring
interface PerformanceMetrics {
  requestCount: number;
  totalResponseTime: number;
  cacheHitRate: number;
  errorRate: number;
  lastRequestTime: number;
}

class AIPerformanceMonitor {
  private metrics: PerformanceMetrics = {
    requestCount: 0,
    totalResponseTime: 0,
    cacheHitRate: 0,
    errorRate: 0,
    lastRequestTime: 0
  };
  
  private cacheHits = 0;
  private errors = 0;
  
  recordRequest(responseTime: number, cached: boolean = false, error: boolean = false): void {
    this.metrics.requestCount++;
    this.metrics.totalResponseTime += responseTime;
    this.metrics.lastRequestTime = Date.now();
    
    if (cached) {
      this.cacheHits++;
    }
    
    if (error) {
      this.errors++;
    }
    
    // Update rates
    this.metrics.cacheHitRate = this.cacheHits / this.metrics.requestCount;
    this.metrics.errorRate = this.errors / this.metrics.requestCount;
  }
  
  getMetrics(): PerformanceMetrics & {
    averageResponseTime: number;
    requestsPerMinute: number;
  } {
    const averageResponseTime = this.metrics.requestCount > 0 
      ? this.metrics.totalResponseTime / this.metrics.requestCount 
      : 0;
    
    const timeSinceStart = Date.now() - (this.metrics.lastRequestTime - this.metrics.totalResponseTime);
    const requestsPerMinute = timeSinceStart > 0 
      ? (this.metrics.requestCount / timeSinceStart) * 60000 
      : 0;
    
    return {
      ...this.metrics,
      averageResponseTime,
      requestsPerMinute
    };
  }
  
  reset(): void {
    this.metrics = {
      requestCount: 0,
      totalResponseTime: 0,
      cacheHitRate: 0,
      errorRate: 0,
      lastRequestTime: 0
    };
    this.cacheHits = 0;
    this.errors = 0;
  }
}

// Global performance monitor
export const aiPerformanceMonitor = new AIPerformanceMonitor();

// Request throttling
class RequestThrottler {
  private requests: Map<string, number> = new Map();
  private readonly maxRequestsPerMinute: number;
  private readonly windowMs: number;
  
  constructor(maxRequestsPerMinute: number = 30) {
    this.maxRequestsPerMinute = maxRequestsPerMinute;
    this.windowMs = 60000; // 1 minute
  }
  
  canMakeRequest(userId: string = 'anonymous'): boolean {
    const now = Date.now();
    const userRequests = this.requests.get(userId) || 0;
    
    // Clean up old entries
    this.cleanup();
    
    if (userRequests >= this.maxRequestsPerMinute) {
      logger.warn('Request throttled', 'RequestThrottler', {
        userId,
        requests: userRequests,
        limit: this.maxRequestsPerMinute
      });
      return false;
    }
    
    this.requests.set(userId, userRequests + 1);
    return true;
  }
  
  private cleanup(): void {
    const now = Date.now();
    const cutoff = now - this.windowMs;
    
    // In a real implementation, you'd track timestamps per request
    // For simplicity, we'll reset the counter every minute
    if (this.requests.size > 0) {
      const oldestRequest = Math.min(...Array.from(this.requests.values()));
      if (now - oldestRequest > this.windowMs) {
        this.requests.clear();
      }
    }
  }
}

export const requestThrottler = new RequestThrottler();

// Memory optimization - cleanup utilities
export class AIMemoryManager {
  private static instance: AIMemoryManager;
  private cleanupTasks: (() => void)[] = [];
  private cleanupInterval: NodeJS.Timeout | null = null;
  
  static getInstance(): AIMemoryManager {
    if (!AIMemoryManager.instance) {
      AIMemoryManager.instance = new AIMemoryManager();
    }
    return AIMemoryManager.instance;
  }
  
  addCleanupTask(task: () => void): void {
    this.cleanupTasks.push(task);
  }
  
  startPeriodicCleanup(intervalMs: number = 300000): void { // 5 minutes
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    
    this.cleanupInterval = setInterval(() => {
      this.runCleanup();
    }, intervalMs);
  }
  
  runCleanup(): void {
    logger.debug('Running AI memory cleanup', 'AIMemoryManager');
    
    this.cleanupTasks.forEach(task => {
      try {
        task();
      } catch (error) {
        logger.error('Cleanup task failed', 'AIMemoryManager', { error: error.message });
      }
    });
    
    // Force garbage collection if available (development only)
    if (process.env.NODE_ENV === 'development' && (window as any).gc) {
      (window as any).gc();
    }
  }
  
  stopCleanup(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }
}

// Response compression for large AI responses
export function compressResponse(response: string): string {
  // Simple compression - remove extra whitespace
  return response
    .replace(/\s+/g, ' ')
    .replace(/\n\s*\n/g, '\n')
    .trim();
}

// Efficient state updates for React components
export function createOptimizedUpdater<T>(
  setState: React.Dispatch<React.SetStateAction<T>>,
  shouldUpdate: (prev: T, next: T) => boolean = () => true
) {
  return (update: T | ((prev: T) => T)) => {
    setState(prev => {
      const next = typeof update === 'function' ? (update as (prev: T) => T)(prev) : update;
      return shouldUpdate(prev, next) ? next : prev;
    });
  };
}

// Intersection Observer for lazy loading
export function createIntersectionObserver(
  callback: (entries: IntersectionObserverEntry[]) => void,
  options: IntersectionObserverInit = {}
): IntersectionObserver {
  const defaultOptions: IntersectionObserverInit = {
    root: null,
    rootMargin: '50px',
    threshold: 0.1,
    ...options
  };
  
  return new IntersectionObserver(callback, defaultOptions);
}

// Preload critical AI resources
export async function preloadAIResources(): Promise<void> {
  try {
    // AI components disabled
    logger.info('AI resources disabled', 'AIPerformance');
  } catch (error) {
    logger.error('Failed to preload AI resources', 'AIPerformance', { error: error.message });
  }
}

// Performance timing utilities
export function measurePerformance<T>(
  operation: () => Promise<T>,
  operationName: string
): Promise<T> {
  return new Promise(async (resolve, reject) => {
    const startTime = performance.now();
    
    try {
      const result = await operation();
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      aiPerformanceMonitor.recordRequest(duration, false, false);
      
      logger.debug(`${operationName} completed`, 'Performance', {
        duration: `${duration.toFixed(2)}ms`
      });
      
      resolve(result);
    } catch (error) {
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      aiPerformanceMonitor.recordRequest(duration, false, true);
      
      logger.error(`${operationName} failed`, 'Performance', {
        duration: `${duration.toFixed(2)}ms`,
        error: error.message
      });
      
      reject(error);
    }
  });
}

// Initialize performance optimizations
export function initializeAIPerformanceOptimizations(): void {
  // Start memory management
  const memoryManager = AIMemoryManager.getInstance();
  memoryManager.startPeriodicCleanup();
  
  // Add cleanup tasks
  memoryManager.addCleanupTask(() => {
    // Clear old performance metrics
    const metrics = aiPerformanceMonitor.getMetrics();
    if (metrics.requestCount > 1000) {
      aiPerformanceMonitor.reset();
    }
  });
  
  // Preload resources if needed
  if (document.readyState === 'complete') {
    preloadAIResources();
  } else {
    window.addEventListener('load', preloadAIResources);
  }
  
  logger.info('AI performance optimizations initialized', 'AIPerformance');
}

// Cleanup on page unload
export function cleanupAIPerformanceOptimizations(): void {
  const memoryManager = AIMemoryManager.getInstance();
  memoryManager.stopCleanup();
  memoryManager.runCleanup();
  
  logger.info('AI performance optimizations cleaned up', 'AIPerformance');
}

// Export performance hooks for React components
export function useAIPerformance() {
  const [metrics, setMetrics] = React.useState(aiPerformanceMonitor.getMetrics());
  
  React.useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(aiPerformanceMonitor.getMetrics());
    }, 5000); // Update every 5 seconds
    
    return () => clearInterval(interval);
  }, []);
  
  return metrics;
}
