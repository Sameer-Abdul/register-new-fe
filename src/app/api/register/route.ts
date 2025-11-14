import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
const apiUrl = process.env.NEXT_PUBLIC_API_URL;

export async function POST(request: Request) {
  try {
    if (!apiUrl) {
      throw new Error('NEXT_PUBLIC_API_URL is not configured');
    }

    const formData = await request.json();
    
    // Forward the request to the backend API
    const response = await fetch(`${apiUrl}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData)
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      return NextResponse.json(
        { 
          success: false, 
          error: data.message || 'Registration failed',
          details: data.details
        },
        { status: response.status }
      );
    }
    
    return NextResponse.json({ 
      success: true, 
      data,
      message: 'Registration successful' 
    }, { status: 201 });
    
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Registration failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
