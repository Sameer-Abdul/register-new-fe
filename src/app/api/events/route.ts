import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import type { Event, Participant } from '@/types/event';

export const dynamic = 'force-dynamic';
const apiUrl = process.env.NEXT_PUBLIC_API_URL;

if (!apiUrl) {
  console.error('NEXT_PUBLIC_API_URL is not defined');
  throw new Error('API URL is not configured');
}

interface ZoomMeetingDetails {
  join_url: string;
  start_url: string;
  password: string;
  meeting_id?: string;
  host_email?: string;
}

// GET /api/events - Get all events or a single event by ID
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('id');
    
    // Forward the request to the backend API
    const url = eventId 
      ? `${apiUrl}/events?id=${eventId}`
      : `${apiUrl}/events`;
    
    const res = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${(session.user as any)?.accessToken}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store'
    });
    
    const data = await res.json();
    
    if (!res.ok) {
      return NextResponse.json(
        { success: false, error: data.message || 'Failed to fetch events' },
        { status: res.status }
      );
    }
    
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching events:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch events' },
      { status: 500 }
    );
  }
}

// POST /api/events - Create a new event
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const eventData = await request.json();
    
    // Basic validation
    const requiredFields = ['name', 'date', 'start_time', 'end_time', 'venue', 'organization_name', 'organization_contact'];
    const missingFields = requiredFields.filter(field => {
      const value = eventData[field];
      return value === undefined || value === null || value === '';
    });
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { success: false, error: `Missing required fields: ${missingFields.join(', ')}` },
        { status: 400 }
      );
    }
    
    // Forward the request to the backend API
    const res = await fetch(`${apiUrl}/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${(session.user as any)?.accessToken}`,
      },
      body: JSON.stringify({
        ...eventData,
        created_by: Number(session.user.id)
      })
    });
    
    const data = await res.json();
    
    if (!res.ok) {
      return NextResponse.json(
        { success: false, error: data.message || 'Failed to create event' },
        { status: res.status }
      );
    }
    
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error creating event:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create event' },
      { status: 500 }
    );
  }
}

// PUT /api/events - Update an existing event
export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const eventData = await request.json();
    
    if (!eventData.id) {
      return NextResponse.json(
        { success: false, error: 'Event ID is required' },
        { status: 400 }
      );
    }
    
    // Forward the request to the backend API
    const res = await fetch(`${apiUrl}/events/${eventData.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${(session.user as any)?.accessToken}`,
      },
      body: JSON.stringify(eventData)
    });
    
    const data = await res.json();
    
    if (!res.ok) {
      return NextResponse.json(
        { success: false, error: data.message || 'Failed to update event' },
        { status: res.status }
      );
    }
    
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error updating event:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update event' },
      { status: 500 }
    );
  }
}

// DELETE /api/events - Delete an event
export async function DELETE(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('id');
    
    if (!eventId) {
      return NextResponse.json(
        { success: false, error: 'Event ID is required' },
        { status: 400 }
      );
    }
    
    // Forward the request to the backend API
    const res = await fetch(`${apiUrl}/events/${eventId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${(session.user as any)?.accessToken}`,
      }
    });
    
    if (!res.ok) {
      return NextResponse.json(
        { success: false, error: 'Failed to delete event' },
        { status: res.status }
      );
    }
    
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error('Error deleting event:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete event' },
      { status: 500 }
    );
  }
}
