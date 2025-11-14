import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

export const dynamic = 'force-dynamic';
const apiUrl = process.env.NEXT_PUBLIC_API_URL;

if (!apiUrl) {
  console.error('NEXT_PUBLIC_API_URL is not defined');
  throw new Error('API URL is not configured');
}

// GET /api/events/[eventId]/participants - Get all participants for an event
export async function GET(
  request: Request,
  context: { params: Promise<{ eventId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { eventId } = await context.params;
    
    // Forward the request to the backend API
    const res = await fetch(`${apiUrl}/events/${eventId}/participants`, {
      headers: {
        'Authorization': `Bearer ${(session.user as any)?.accessToken}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store'
    });
    
    const data = await res.json();
    
    if (!res.ok) {
      return NextResponse.json(
        { success: false, error: data.message || 'Failed to fetch participants' },
        { status: res.status }
      );
    }
    
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error(`Error fetching participants:`, error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch participants' },
      { status: 500 }
    );
  }
}

// POST /api/events/[eventId]/participants - Add a new participant to an event
export async function POST(
  request: Request,
  context: { params: Promise<{ eventId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { eventId } = await context.params;
    const participantData = await request.json();
    
    // Forward the request to the backend API
    const res = await fetch(`${apiUrl}/events/${eventId}/participants`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${(session.user as any)?.accessToken}`,
      },
      body: JSON.stringify(participantData)
    });
    
    const data = await res.json();
    
    if (!res.ok) {
      return NextResponse.json(
        { success: false, error: data.message || 'Failed to add participant' },
        { status: res.status }
      );
    }
    
    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (error) {
    console.error('Error adding participant:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to add participant' },
      { status: 500 }
    );
  }
}
