// src/lib/api-client.ts
import { getServerSession } from 'next-auth/next';
import { authOptions } from './auth';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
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

    const data = await response.json().catch(() => ({}));
    
    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  } catch (error: any) {
    console.error('API request failed:', error);
    throw error;
  }
}

export async function authenticatedFetch(endpoint: string, options: RequestInit = {}) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.accessToken) {
    throw new Error('No access token found');
  }
  
  return apiFetch(endpoint, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${session.user.accessToken}`,
    },
  });
}
