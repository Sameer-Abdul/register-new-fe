import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

// Route configuration
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const maxDuration = 30; // seconds
export const fetchCache = 'force-no-store';

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

interface ErrorWithMessage extends Error {
  message: string;
}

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

    // Forward the form data to the backend API
    const formData = await request.formData();
    
    const response = await fetch(`${apiUrl}/payments`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${(session.user as any)?.accessToken}`,
      },
      body: formData
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      return NextResponse.json(
        { 
          success: false, 
          error: data.message || 'Payment submission failed',
          details: data.details
        },
        { status: response.status }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: data.data,
      message: 'Payment submitted successfully'
    });
    
  } catch (error) {
    console.error('Error processing payment:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to process payment',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
