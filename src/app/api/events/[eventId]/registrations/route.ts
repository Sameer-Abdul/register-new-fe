import { NextResponse } from "next/server";

export async function GET(req: Request, { params }: any) {
  const { eventId } = params;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const res = await fetch(`${apiUrl}/events/${eventId}/registrations`);
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}

export async function POST(req: Request, { params }: any) {
  const { eventId } = params;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const body = await req.json();

  const res = await fetch(`${apiUrl}/events/${eventId}/registrations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
