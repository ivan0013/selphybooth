// Temporary isolated preview-only verification. Never merge into main.
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  if (process.env.VERCEL_ENV !== 'preview') return Response.json({ status: 'not_found' }, { status: 404 });
  throw new Error('SelphyBooth controlled QA exception 2026-12-31');
}
