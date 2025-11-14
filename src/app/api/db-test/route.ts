import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
const apiUrl = process.env.NEXT_PUBLIC_API_URL;

export async function GET() {
  try {
    if (!apiUrl) {
      throw new Error('NEXT_PUBLIC_API_URL is not configured');
    }
    
    // Forward the request to the backend API
    const response = await fetch(`${apiUrl}/test-db`);
    const data = await response.json();
    
    return NextResponse.json({
      success: true,
      data: {
        dbConnected: response.ok,
        ...data
      }
    });
  } catch (error) {
    console.error('Database test error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Database connection test failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
