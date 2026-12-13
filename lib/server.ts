import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function requireUser() {
  const db = await createClient();
  if (!db) throw new HttpError(503, 'Cloud accounts are not configured. Use local mode.');
  try {
    const {
      data: { user },
      error,
    } = await db.auth.getUser();
    if (error && (error.status === undefined || error.status >= 500))
      throw new HttpError(503, 'Account service is unavailable. Please try again.');
    if (error || !user) throw new HttpError(401, 'Your session has expired. Sign in again.');
    return { db, user };
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(503, 'Account service is unavailable. Please try again.');
  }
}
export function checkOrigin(req: Request) {
  const origin = req.headers.get('origin');
  const expected = process.env.APP_ORIGIN
    ? new URL(process.env.APP_ORIGIN).origin
    : new URL(req.url).origin;
  if (origin && origin !== expected)
    throw new HttpError(403, 'Cross-site requests are not allowed.');
}
export async function readJson(req: Request, limit = 2_000_000): Promise<unknown> {
  if (!req.headers.get('content-type')?.includes('application/json'))
    throw new HttpError(415, 'Send JSON content.');
  if (Number(req.headers.get('content-length')) > limit)
    throw new HttpError(413, 'This request is too large.');
  const reader = req.body?.getReader();
  if (!reader) throw new HttpError(400, 'Request body is required.');
  let size = 0;
  const chunks: Uint8Array[] = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      throw new HttpError(413, 'This request is too large.');
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let position = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, position);
    position += chunk.length;
  }
  try {
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new HttpError(400, 'Invalid JSON.');
  }
}
export function apiError(error: unknown) {
  if (error instanceof HttpError)
    return NextResponse.json({ error: error.message }, { status: error.status });
  return NextResponse.json(
    { error: 'The service could not complete your request. Please try again.' },
    { status: 500 },
  );
}
