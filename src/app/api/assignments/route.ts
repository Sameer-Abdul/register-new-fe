// src/app/api/assignments/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

// API base URL from environment variables
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// Helper function to forward requests to the backend API
async function forwardRequest(endpoint: string, request: Request, session: any) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const headers = new Headers(request.headers);
  if (session?.user?.accessToken) {
    headers.set('Authorization', `Bearer ${session.user.accessToken}`);
  }

  try {
    const response = await fetch(url, {
      method: request.method,
      headers,
      body: request.body,
      // @ts-ignore - `duplex` is valid in Node.js 18+
      duplex: 'half',
    });

    const data = await response.json().catch(() => ({}));
    
    return new NextResponse(JSON.stringify(data), {
      status: response.status,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error: any) {
    console.error(`Error forwarding request to ${url}:`, error);
    return NextResponse.json(
      { error: 'Failed to forward request', message: error.message },
      { status: 500 }
    );
  }
}

// GET /api/assignments
export async function GET(request: Request) {
  console.log('GET /api/assignments called');
  
  const session = await getServerSession(authOptions);
  
  // Check if user is authenticated
  if (!session?.user?.email) {
    console.log('Unauthorized: No active session or user email');
    return NextResponse.json(
      { error: 'Unauthorized', message: 'You must be logged in to access this resource' },
      { status: 401 }
    );
  }

  return forwardRequest('/api/assignments', request, session);
}

// POST /api/assignments
export async function POST(request: Request) {
  console.log('POST /api/assignments called');
  
  const session = await getServerSession(authOptions);
  
  // Check if user is authenticated
  if (!session?.user?.email) {
    console.log('Unauthorized: No active session or user email');
    return NextResponse.json(
      { error: 'Unauthorized', message: 'You must be logged in to access this resource' },
      { status: 401 }
    );
  }

  return forwardRequest('/api/assignments', request, session);
}

// PUT /api/assignments
export async function PUT(request: Request) {
  console.log('PUT /api/assignments called');
  
  const session = await getServerSession(authOptions);
  
  // Check if user is authenticated
  if (!session?.user?.email) {
    console.log('Unauthorized: No active session or user email');
    return NextResponse.json(
      { error: 'Unauthorized', message: 'You must be logged in to access this resource' },
      { status: 401 }
    );
  }

  return forwardRequest('/api/assignments', request, session);
}

// DELETE /api/assignments
export async function DELETE(request: Request) {
  console.log('DELETE /api/assignments called');
  
  const session = await getServerSession(authOptions);
  
  // Check if user is authenticated
  if (!session?.user?.email) {
    console.log('Unauthorized: No active session or user email');
    return NextResponse.json(
      { error: 'Unauthorized', message: 'You must be logged in to access this resource' },
      { status: 401 }
    );
  }

  return forwardRequest('/api/assignments', request, session);
}

// This file handles the /api/assignments route
// Individual assignment operations are handled in [id]/route.ts