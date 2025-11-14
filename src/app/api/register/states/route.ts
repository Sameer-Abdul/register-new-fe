import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
const apiUrl = process.env.NEXT_PUBLIC_API_URL;

export async function GET() {
  try {
    if (!apiUrl) {
      throw new Error('NEXT_PUBLIC_API_URL is not configured');
    }

    // Forward the request to the backend API
    const response = await fetch(`${apiUrl}/register/states`);
    const data = await response.json();
    
    if (!response.ok) {
      return NextResponse.json(
        { 
          success: false, 
          error: data.message || 'Failed to fetch states',
          details: data.details
        },
        { status: response.status }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: data.data || []
    });
  } catch (error) {
    console.error('Error fetching states:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch states',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
