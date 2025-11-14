import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
const apiUrl = process.env.NEXT_PUBLIC_API_URL;

export async function GET(request: Request) {
  try {
    if (!apiUrl) {
      throw new Error('NEXT_PUBLIC_API_URL is not configured');
    }

    const { searchParams } = new URL(request.url);
    const district = searchParams.get('district');

    if (!district) {
      return NextResponse.json(
        { success: false, error: 'District parameter is required' },
        { status: 400 }
      );
    }

    // Forward the request to the backend API
    const response = await fetch(`${apiUrl}/register/mandals?district=${encodeURIComponent(district)}`);
    const data = await response.json();
    
    if (!response.ok) {
      return NextResponse.json(
        { 
          success: false, 
          error: data.message || 'Failed to fetch mandals',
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
    console.error('Error fetching mandals:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch mandals',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
