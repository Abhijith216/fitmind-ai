import { NextResponse } from 'next/server';
import { z } from 'zod';
import { apiError, checkOrigin, HttpError, readJson, requireUser } from '@/lib/server';
export const dynamic = 'force-dynamic';
async function run(
  operation: string,
  alias: string | null = null,
  target_id: string | null = null,
) {
  const { db } = await requireUser();
  const { data, error } = await db.rpc('fitmind_community', { operation, alias, target_id });
  if (error) {
    if (error.code === 'P0001') throw new HttpError(400, error.message);
    throw new HttpError(
      503,
      'Community service is unavailable. Your private workspace is unaffected.',
    );
  }
  return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store' } });
}
export async function GET() {
  try {
    return await run('read');
  } catch (error) {
    return apiError(error);
  }
}
export async function POST(req: Request) {
  try {
    checkOrigin(req);
    const input = z
      .object({
        operation: z.enum(['join', 'leave', 'kudos', 'challenge', 'accept', 'decline']),
        alias: z.string().trim().min(1).max(40).optional(),
        target_id: z.uuid().optional(),
      })
      .safeParse(await readJson(req, 2000));
    if (!input.success) throw new HttpError(400, 'Check your community action and alias.');
    return await run(input.data.operation, input.data.alias || null, input.data.target_id || null);
  } catch (error) {
    return apiError(error);
  }
}
