import { AxiosError } from 'axios';
import type { ProblemDetail } from '../types';

export interface AppError {
  title: string;
  message: string;
  status?: number;
  fieldErrors?: Record<string, string>;
}

/**
 * Converts any thrown error into a predictable AppError shape.
 * Handles Spring Boot's RFC 9457 ProblemDetail format used by GlobalExceptionHandler.
 */
export function parseError(error: unknown): AppError {
  if (error instanceof AxiosError) {
    const data = error.response?.data as ProblemDetail | undefined;
    const status = error.response?.status;

    if (data?.title) {
      return {
        title: data.title,
        message: data.detail ?? error.message,
        status,
        fieldErrors: data.errors,
      };
    }

    if (!error.response) {
      return {
        title: 'Network Error',
        message: 'Could not reach the server. Please check your connection and that the API is running.',
      };
    }

    if (error.code === 'ECONNABORTED') {
      return {
        title: 'Timeout',
        message: 'The request took too long. Please try again.',
      };
    }

    return {
      title: 'Request Failed',
      message: error.message,
      status,
    };
  }

  if (error instanceof Error) {
    return { title: 'Error', message: error.message };
  }

  return { title: 'Unknown Error', message: 'Something unexpected happened.' };
}

export function getFieldError(error: AppError, field: string): string | undefined {
  return error.fieldErrors?.[field];
}
