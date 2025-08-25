/**
 * Performance Optimization Utilities
 * 
 * Provides React performance optimization hooks and utilities:
 * - Component memoization helpers
 * - Debounced state management
 * - Optimized callback creation
 * - Memory leak prevention
 * - Performance monitoring
 */

import { useCallback, useMemo, useRef, useEffect, useState } from 'react';
import logger from '@/components/utils/logger';

// Debounced value hook for performance optimization
export const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// Optimized callback hook that prevents unnecessary re-renders
export const useStableCallback = <T extends (...args: any[]) => any>(
  callback: T
): T => {
  const callbackRef = useRef(callback);
  
  useEffect(() => {
    callbackRef.current = callback;
  });

  return useCallback(((...args) => {
    return callbackRef.current(...args);
  }) as T, []);
};

// Memory leak prevention for async operations
export const useMountedRef = () => {
  const mountedRef = useRef(true);
  
  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  return mountedRef;
};

// Safe async state setter that prevents memory leaks
export const useSafeAsyncState = <T>(
  initialState: T
): [T, (newState: T | ((prev: T) => T)) => void] => {
  const [state, setState] = useState<T>(initialState);
  const mountedRef = useMountedRef();

  const safeSetState = useCallback((newState: T | ((prev: T) => T)) => {
    if (mountedRef.current) {
      setState(newState);
    } else {
      logger.warn(
        'Attempted to set state on unmounted component',
        'useSafeAsyncState'
      );
    }
  }, [mountedRef]);

  return [state, safeSetState];
};

// Optimized object comparison for useMemo dependencies
export const useDeepCompareMemo = <T>(
  factory: () => T,
  deps: React.DependencyList
): T => {
  const ref = useRef<{
    deps: React.DependencyList;
    result: T;
  }>();

  const hasChanged = !ref.current || 
    deps.length !== ref.current.deps.length ||
    deps.some((dep, index) => 
      JSON.stringify(dep) !== JSON.stringify(ref.current!.deps[index])
    );

  if (hasChanged) {
    ref.current = {
      deps,
      result: factory()
    };
  }

  return ref.current.result;
};

// Performance monitoring hook
export const usePerformanceMonitor = (componentName: string, options?: {
  logRenders?: boolean;
  logRenderTime?: boolean;
  maxRenderCount?: number;
}) => {
  const {
    logRenders = process.env.NODE_ENV === 'development',
    logRenderTime = process.env.NODE_ENV === 'development',
    maxRenderCount = 100
  } = options || {};

  const renderCount = useRef(0);
  const startTime = useRef(Date.now());
  const totalRenderTime = useRef(0);

  useEffect(() => {
    renderCount.current += 1;
    
    if (logRenderTime) {
      const renderTime = Date.now() - startTime.current;
      totalRenderTime.current += renderTime;
      
      if (renderCount.current > 1 && logRenders) {
        logger.debug(
          `Component rendered`,
          `Performance.${componentName}`,
          {
            renderCount: renderCount.current,
            renderTime: `${renderTime}ms`,
            avgRenderTime: `${(totalRenderTime.current / renderCount.current).toFixed(2)}ms`
          }
        );
      }
    }

    // Warn about excessive re-renders
    if (renderCount.current > maxRenderCount) {
      logger.warn(
        `Excessive re-renders detected (${renderCount.current} renders)`,
        `Performance.${componentName}`,
        { renderCount: renderCount.current }
      );
    }
    
    startTime.current = Date.now();
  });

  return {
    renderCount: renderCount.current,
    averageRenderTime: totalRenderTime.current / Math.max(renderCount.current, 1)
  };
};

// Virtualization helper for large lists
export const useVirtualization = <T>(
  items: T[],
  itemHeight: number,
  containerHeight: number
) => {
  const [scrollTop, setScrollTop] = useState(0);

  const visibleItems = useMemo(() => {
    const startIndex = Math.floor(scrollTop / itemHeight);
    const endIndex = Math.min(
      startIndex + Math.ceil(containerHeight / itemHeight) + 1,
      items.length
    );

    return {
      startIndex,
      endIndex,
      items: items.slice(startIndex, endIndex),
      totalHeight: items.length * itemHeight,
      offsetY: startIndex * itemHeight
    };
  }, [items, itemHeight, containerHeight, scrollTop]);

  const handleScroll = useCallback((event: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(event.currentTarget.scrollTop);
  }, []);

  return {
    visibleItems,
    handleScroll
  };
};

// Throttled function execution
export const useThrottle = <T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T => {
  const lastCall = useRef(0);
  const lastCallTimer = useRef<NodeJS.Timeout>();

  return useCallback(((...args: any[]) => {
    const now = Date.now();
    
    if (now - lastCall.current >= delay) {
      lastCall.current = now;
      return callback(...args);
    } else {
      clearTimeout(lastCallTimer.current);
      lastCallTimer.current = setTimeout(() => {
        lastCall.current = Date.now();
        callback(...args);
      }, delay - (now - lastCall.current));
    }
  }) as T, [callback, delay]);
};

// Batch state updates for performance
export const useBatchedState = <T>(initialState: T) => {
  const [state, setState] = useState<T>(initialState);
  const batchedUpdates = useRef<((prev: T) => T)[]>([]);
  const batchTimeout = useRef<NodeJS.Timeout>();

  const batchedSetState = useCallback((updater: (prev: T) => T) => {
    batchedUpdates.current.push(updater);
    
    if (batchTimeout.current) {
      clearTimeout(batchTimeout.current);
    }
    
    batchTimeout.current = setTimeout(() => {
      setState(prevState => {
        let newState = prevState;
        batchedUpdates.current.forEach(update => {
          newState = update(newState);
        });
        batchedUpdates.current = [];
        return newState;
      });
    }, 16); // Next animation frame
  }, []);

  return [state, batchedSetState] as const;
};

export default {
  useDebounce,
  useStableCallback,
  useMountedRef,
  useSafeAsyncState,
  useDeepCompareMemo,
  usePerformanceMonitor,
  useVirtualization,
  useThrottle,
  useBatchedState
};
