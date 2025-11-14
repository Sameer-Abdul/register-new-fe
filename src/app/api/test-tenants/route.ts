import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/test-tenants`);
  return NextResponse.json(await res.json(), { status: res.status });
}
