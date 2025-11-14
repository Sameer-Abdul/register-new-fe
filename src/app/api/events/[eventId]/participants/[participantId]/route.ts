import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

export const dynamic = 'force-dynamic';
const apiUrl = process.env.NEXT_PUBLIC_API_URL;

if (!apiUrl) {
  console.error('NEXT_PUBLIC_API_URL is not defined');
  throw new Error('API URL is not configured');
}

// GET /api/events/[eventId]/participants/[participantId] - Get a specific participant
export async function GET(
  request: Request,
  context: { params: Promise<{ eventId: string; participantId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { eventId, participantId } = await context.params;
    
    // Forward the request to the backend API
    const res = await fetch(`${apiUrl}/events/${eventId}/participants/${participantId}`, {
      headers: {
        'Authorization': `Bearer ${(session.user as any)?.accessToken}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store'
    });
    
    const data = await res.json();
    
    if (!res.ok) {
      return NextResponse.json(
        { success: false, error: data.message || 'Failed to fetch participant' },
        { status: res.status }
      );
    }
    
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching participant:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch participant' },
      { status: 500 }
    );
  }
}

// PUT /api/events/[eventId]/participants/[participantId] - Update a participant
export async function PUT(
  request: Request,
  context: { params: Promise<{ eventId: string; participantId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { eventId, participantId } = await context.params;
    const updates = await request.json();
    
    // Forward the request to the backend API
    const res = await fetch(`${apiUrl}/events/${eventId}/participants/${participantId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${(session.user as any)?.accessToken}`,
      },
      body: JSON.stringify(updates)
    });
    
    const data = await res.json();
    
    if (!res.ok) {
      return NextResponse.json(
        { success: false, error: data.message || 'Failed to update participant' },
        { status: res.status }
      );
    }
    
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error updating participant:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update participant' },
      { status: 500 }
    );
  }
}

// DELETE /api/events/[eventId]/participants/[participantId] - Delete a participant
export async function DELETE(
  request: Request,
  context: { params: Promise<{ eventId: string; participantId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { eventId, participantId } = await context.params;
    
    // Forward the request to the backend API
    const res = await fetch(`${apiUrl}/events/${eventId}/participants/${participantId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${(session.user as any)?.accessToken}`,
      },
    });
    
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return NextResponse.json(
        { success: false, error: data.message || 'Failed to delete participant' },
        { status: res.status }
      );
    }
    
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error('Error deleting participant:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete participant' },
      { status: 500 }
    );
  }
}
