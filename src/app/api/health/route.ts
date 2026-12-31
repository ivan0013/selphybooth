import { NextResponse } from 'next/server';
export const runtime = 'nodejs';
export function GET() {
  return NextResponse.json({ status: 'ok', app: 'selphybooth' }, { headers: { 'Cache-Control': 'no-store' } });
}
