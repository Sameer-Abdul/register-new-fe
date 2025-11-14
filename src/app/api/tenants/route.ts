import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

// Type definitions
interface ApiResponse {
  success: boolean;
  error?: string;
  data?: any;
  details?: string;
}

// Force dynamic route handling
export const dynamic = 'force-dynamic';
const apiUrl = process.env.NEXT_PUBLIC_API_URL;

// GET /api/tenants
export async function GET(request: Request) {
  try {
    if (!apiUrl) {
      throw new Error('NEXT_PUBLIC_API_URL is not configured');
    }

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const registerId = searchParams.get('registerId');

    if (!registerId) {
      return NextResponse.json(
        { success: false, error: 'registerId parameter is required' },
        { status: 400 }
      );
    }

    // Forward the request to the backend API
    const response = await fetch(`${apiUrl}/tenants?registerId=${encodeURIComponent(registerId)}`, {
      headers: {
        'Authorization': `Bearer ${(session.user as any)?.accessToken}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store'
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      const errorResponse: ApiResponse = {
        success: false,
        error: data.message || 'Failed to fetch tenant',
        details: data.details
      };
      return NextResponse.json(errorResponse, { status: response.status });
    }
    
    return NextResponse.json({
      success: true,
      data: data.data
    });
  } catch (error) {
    console.error('Error fetching tenant:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Failed to fetch tenant',
      details: error instanceof Error ? error.message : 'Unknown error'
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// POST /api/tenants
export async function POST(request: Request) {
  try {
    if (!apiUrl) {
      throw new Error('NEXT_PUBLIC_API_URL is not configured');
    }

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const requestData = await request.json();
    
    // Forward the request to the backend API
    const response = await fetch(`${apiUrl}/tenants`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${(session.user as any)?.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData)
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      const errorResponse: ApiResponse = {
        success: false,
        error: data.message || 'Failed to create tenant',
        details: data.details
      };
      return NextResponse.json(errorResponse, { status: response.status });
    }
    
    return NextResponse.json({
      success: true,
      data: data.data,
      message: 'Tenant created successfully'
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating tenant:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Failed to create tenant',
      details: error instanceof Error ? error.message : 'Unknown error'
    };
    return NextResponse.json(response, { status: 500 });
  }
}
