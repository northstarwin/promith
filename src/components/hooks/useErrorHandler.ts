/**
 * Standardized Error Handling Hook
 * 
 * Provides consistent error handling across the application with:
 * - Centralized logging
 * - User-friendly toast notifications
 * - Type-safe error processing
 */

import { useCallback } from 'react';
import { toast } from '@/components/hooks/use-toast';
import logger from '@/components/utils/logger';

interface ErrorContext {
  component: string;
  operation?: string;
  data?: any;
}

interface ErrorHandlerOptions {
  showToast?: boolean;
  logLevel?: 'error' | 'warn';
  customMessage?: string;
}

export const useErrorHandler = () => {
  const handleError = useCallback((
    error: unknown,
    context: ErrorContext,
    options: ErrorHandlerOptions = {}
  ) => {
    const {
      showToast = true,
      logLevel = 'error',
      customMessage
    } = options;

    // Extract error message
    const errorMessage = error instanceof Error 
      ? error.message 
      : typeof error === 'string'
        ? error
        : 'An unexpected error occurred';

    // Log the error with context
    const logContext = context.operation 
      ? `${context.component}.${context.operation}`
      : context.component;

    logger[logLevel](
      `Error in ${logContext}: ${errorMessage}`,
      context.component,
      { 
        error: error instanceof Error ? {
          message: error.message,
          stack: error.stack,
          name: error.name
        } : error,
        context: context.data
      }
    );

    // Show user-friendly toast notification
    if (showToast) {
      toast({
        title: 'Error',
        description: customMessage || errorMessage,
        variant: 'destructive',
      });
    }

    return errorMessage;
  }, []);

  const handleAsyncError = useCallback(async <T>(
    asyncOperation: () => Promise<T>,
    context: ErrorContext,
    options: ErrorHandlerOptions = {}
  ): Promise<T | null> => {
    try {
      return await asyncOperation();
    } catch (error) {
      handleError(error, context, options);
      return null;
    }
  }, [handleError]);

  const handleSuccess = useCallback((
    message: string,
    context: ErrorContext,
    data?: any
  ) => {
    logger.info(
      `Success in ${context.component}: ${message}`,
      context.component,
      data
    );

    toast({
      title: 'Success',
      description: message,
    });
  }, []);

  return {
    handleError,
    handleAsyncError,
    handleSuccess
  };
};

export default useErrorHandler;
