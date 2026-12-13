import type { SupabaseClient } from '@supabase/supabase-js';
import { HttpError } from './server';

// PostgREST defaults to 1,000 rows. Stable pagination prevents silent loss.
export async function readLegacy(db: SupabaseClient, table: string, userId: string) {
  const rows: Record<string, unknown>[] = [];
  const maximum = table === 'food_entries' ? 20000 : 10000;
  for (let offset = 0; offset <= maximum; offset += 1000) {
    const { data, error } = await db
      .from(table)
      .select('*')
      .eq(table === 'user_profiles' ? 'id' : 'user_id', userId)
      .order('id', { ascending: true })
      .range(offset, offset + 999);
    if (error) {
      if (['42P01', 'PGRST205'].includes(error.code)) return [];
      throw new HttpError(
        503,
        'Existing records could not be loaded safely. No data has been changed.',
      );
    }
    rows.push(...(data || []));
    if (rows.length > maximum)
      throw new HttpError(
        413,
        'Your existing history exceeds the workspace limit. Export it before migrating.',
      );
    if (!data || data.length < 1000) return rows;
  }
  return rows;
}
