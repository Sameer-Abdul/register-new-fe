// src/lib/api-client.ts
import { getServerSession } from 'next-auth/next';
import { authOptions } from './auth';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  error?: string;
}

export async function apiFetch<T = any>(
  endpoint: string, 
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...(options.headers || {}),
      },
      credentials: 'include',
    });

    const data: ApiResponse<T> = await response.json().catch(() => ({}));
    
    if (!response.ok) {
      throw new Error(data.message || data.error || 'Something went wrong');
    }

    // Return the data property if it exists, otherwise return the whole response
    return data.data !== undefined ? data.data : data as T;
  } catch (error: any) {
    console.error(`API request to ${url} failed:`, error);
    throw new Error(error.message || 'Failed to fetch data');
  }
}

export async function authenticatedFetch<T = any>(
  endpoint: string, 
  options: RequestInit = {}
): Promise<T> {
  const session = await getServerSession(authOptions);
  
  const accessToken = (session?.user as any)?.accessToken;
  
  if (!accessToken) {
    throw new Error('No access token found. Please log in again.');
  }
  
  return apiFetch<T>(endpoint, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${accessToken}`,
    },
  });
}

// Helper function to handle form data
interface FormDataOptions {
  body: FormData;
  headers?: Record<string, string>;
}

export function createFormData(data: Record<string, any>): FormDataOptions {
  const formData = new FormData();
  
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      if (value instanceof File || value instanceof Blob) {
        formData.append(key, value);
      } else if (Array.isArray(value)) {
        value.forEach(item => formData.append(key, String(item)));
      } else {
        formData.append(key, String(value));
      }
    }
  });

  return {
    body: formData,
    headers: {
      // Let the browser set the correct Content-Type with boundary
    },
  };
}
