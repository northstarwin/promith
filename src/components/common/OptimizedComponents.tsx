/**
 * Performance-Optimized Component Wrappers
 * 
 * High-order components and wrappers for performance optimization:
 * - Memoized components
 * - Error boundaries
 * - Loading states
 * - Performance monitoring
 */

import React, { Suspense, memo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import logger from '@/components/utils/logger';
import { usePerformanceMonitor } from '@/components/hooks/usePerformance';

// Error Fallback Component
interface ErrorFallbackProps {
  error: Error;
  resetErrorBoundary: () => void;
  componentName?: string;
}

const ErrorFallback: React.FC<ErrorFallbackProps> = ({ 
  error, 
  resetErrorBoundary, 
  componentName = 'Component' 
}) => {
  React.useEffect(() => {
    logger.error(`Error boundary caught error in ${componentName}`, 'ErrorBoundary', {
      error: error.message,
      stack: error.stack
    });
  }, [error, componentName]);

  return (
    <Alert variant="destructive" className="m-4">
      <AlertTriangle className="h-4 w-4" />
      <AlertDescription className="flex flex-col gap-2">
        <span>Something went wrong in {componentName}</span>
        <span className="text-sm opacity-70">{error.message}</span>
        <Button
          variant="outline"
          size="sm"
          onClick={resetErrorBoundary}
          className="w-fit"
        >
          <RefreshCw className="h-3 w-3 mr-1" />
          Try again
        </Button>
      </AlertDescription>
    </Alert>
  );
};

// Loading Fallback Component
interface LoadingFallbackProps {
  message?: string;
  rows?: number;
}

const LoadingFallback: React.FC<LoadingFallbackProps> = ({ 
  message = "Loading...", 
  rows = 3 
}) => (
  <div className="space-y-4 p-4">
    <div className="space-y-2">
      <Skeleton className="h-4 w-[250px]" />
      <Skeleton className="h-4 w-[200px]" />
    </div>
    {Array.from({ length: rows }).map((_, i) => (
      <Skeleton key={i} className="h-12 w-full" />
    ))}
    <div className="text-center text-sm text-muted-foreground">
      {message}
    </div>
  </div>
);

// Simple Error Boundary Class Component
class SimpleErrorBoundary extends React.Component<
  { children: React.ReactNode; componentName?: string; onError?: (error: Error) => void },
  { hasError: boolean; error?: Error }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    logger.error(
      `Error boundary triggered in ${this.props.componentName || 'Component'}`,
      'ErrorBoundary',
      { error: error.message, errorInfo }
    );
    
    if (this.props.onError) {
      this.props.onError(error);
    }
  }

  render() {
    if (this.state.hasError && this.state.error) {
      return (
        <ErrorFallback
          error={this.state.error}
          resetErrorBoundary={() => this.setState({ hasError: false, error: undefined })}
          componentName={this.props.componentName}
        />
      );
    }

    return this.props.children;
  }
}

// Performance Monitoring Wrapper
interface PerformanceWrapperProps {
  children: React.ReactNode;
  componentName: string;
}

const PerformanceWrapper: React.FC<PerformanceWrapperProps> = ({ children, componentName }) => {
  usePerformanceMonitor(componentName);
  return <>{children}</>;
};

// Memoized Card Component for Lists
export const OptimizedCard = memo(({ 
  children, 
  className = "", 
  ...props 
}: React.ComponentProps<'div'>) => (
  <div className={`rounded-lg border bg-card text-card-foreground shadow-sm ${className}`} {...props}>
    {children}
  </div>
));

OptimizedCard.displayName = 'OptimizedCard';

// Memoized List Item Component
export const OptimizedListItem = memo(({ 
  children, 
  onClick,
  className = "",
  ...props 
}: React.ComponentProps<'div'> & { onClick?: () => void }) => (
  <div 
    className={`p-2 hover:bg-accent hover:text-accent-foreground rounded-md transition-colors ${onClick ? 'cursor-pointer' : ''} ${className}`}
    onClick={onClick}
    {...props}
  >
    {children}
  </div>
));

OptimizedListItem.displayName = 'OptimizedListItem';

// Wrapper for Components with All Optimizations
interface OptimizedComponentWrapperProps {
  children: React.ReactNode;
  componentName?: string;
  withErrorBoundary?: boolean;
  withPerformanceMonitoring?: boolean;
  withSuspense?: boolean;
  loadingFallback?: React.ReactNode;
  onError?: (error: Error) => void;
}

export const OptimizedComponentWrapper: React.FC<OptimizedComponentWrapperProps> = ({
  children,
  componentName = 'Component',
  withErrorBoundary = true,
  withPerformanceMonitoring = process.env.NODE_ENV === 'development',
  withSuspense = false,
  loadingFallback,
  onError
}) => {
  let content = children;

  // Wrap with performance monitoring
  if (withPerformanceMonitoring) {
    content = (
      <PerformanceWrapper componentName={componentName}>
        {content}
      </PerformanceWrapper>
    );
  }

  // Wrap with Suspense
  if (withSuspense) {
    content = (
      <Suspense fallback={loadingFallback || <LoadingFallback message={`Loading ${componentName}...`} />}>
        {content}
      </Suspense>
    );
  }

  // Wrap with Error Boundary
  if (withErrorBoundary) {
    content = (
      <SimpleErrorBoundary componentName={componentName} onError={onError}>
        {content}
      </SimpleErrorBoundary>
    );
  }

  return <>{content}</>;
};

export {
  ErrorFallback,
  LoadingFallback,
  SimpleErrorBoundary,
  PerformanceWrapper
};
