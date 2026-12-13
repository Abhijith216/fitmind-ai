import { NextResponse } from 'next/server';
import { supabaseConfig } from '@/lib/config';
export async function GET() {
  return NextResponse.json(
    {
      status: 'ok',
      storage: { local: true, cloudConfigured: Boolean(supabaseConfig()) },
      aiConfigured: Boolean(process.env.OPENROUTER_API_KEY && process.env.OPENROUTER_MODEL),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
