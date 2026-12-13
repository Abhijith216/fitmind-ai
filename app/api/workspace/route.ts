import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  emptyWorkspace,
  workspaceSchema,
  foodInputSchema,
  bodyInputSchema,
  scheduleInputSchema,
} from '@/lib/domain';
import { apiError, checkOrigin, HttpError, readJson, requireUser } from '@/lib/server';
import { readLegacy } from '@/lib/legacy';

export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    const { db, user } = await requireUser();
    const { data, error } = await db
      .from('fitmind_workspaces')
      .select('data,revision')
      .eq('user_id', user.id)
      .maybeSingle();
    if (error)
      throw new HttpError(
        503,
        'Cloud storage is unavailable. Check the database setup before saving.',
      );
    if (data)
      return NextResponse.json({ data: workspaceSchema.parse(data.data), revision: data.revision });
    // Read-only bridge: preserve legacy tables and import existing records.
    const fresh = emptyWorkspace(user.email?.split('@')[0] || 'Athlete');
    const tables = ['user_profiles', 'food_entries', 'body_stats', 'scheduled_protocols'];
    const results = await Promise.all(tables.map((table) => readLegacy(db, table, user.id)));
    const old = results[0][0];
    if (old) {
      const legacyName = String(old.username || fresh.profile.username);
      const generatedSuffix = `_${user.id}`;
      fresh.profile.username = (
        legacyName.endsWith(generatedSuffix)
          ? legacyName.slice(0, -generatedSuffix.length)
          : legacyName
      ).slice(0, 120);
      const phase = String(old.current_phase).toLowerCase();
      fresh.profile.current_phase = phase.includes('cut')
        ? 'cutting'
        : phase.includes('bulk')
          ? 'building'
          : 'maintenance';
      for (const key of [
        'daily_calories',
        'protein_target',
        'carbs_target',
        'fats_target',
        'target_weight',
      ] as const) {
        const number = Number(old[key]);
        if (number > 0) fresh.profile[key] = number;
      }
    }
    fresh.food = results[1].map((row) => ({
      ...foodInputSchema.parse({
        ...row,
        meal_type:
          ['Breakfast', 'Lunch', 'Dinner'].find(
            (m) => m.toLowerCase() === String(row.meal_type).toLowerCase(),
          ) || 'Snack',
      }),
      id: String(row.id),
    }));
    const dates = new Set<string>();
    fresh.body = results[2]
      .sort((a, b) => String(b.created_at || b.id).localeCompare(String(a.created_at || a.id)))
      .filter((row) => {
        if (dates.has(String(row.log_date))) return false;
        dates.add(String(row.log_date));
        return true;
      })
      .map((row) => ({
        ...bodyInputSchema.parse({
          ...row,
          fat_percentage: row.fat_percentage ?? null,
          hrv_score: row.hrv_score || null,
        }),
        id: String(row.id),
      }));
    fresh.schedule = results[3].map((row) => ({
      ...scheduleInputSchema.parse({ ...row, notes: row.notes || '' }),
      id: String(row.id),
    }));
    return NextResponse.json({ data: workspaceSchema.parse(fresh), revision: 0 });
  } catch (error) {
    return apiError(error);
  }
}
export async function PUT(req: Request) {
  try {
    checkOrigin(req);
    const { db, user } = await requireUser();
    const parsed = z
      .object({
        data: z.record(z.string(), z.unknown()),
        revision: z
          .number()
          .int()
          .min(0)
          .max(Number.MAX_SAFE_INTEGER - 1),
      })
      .safeParse(await readJson(req));
    if (!parsed.success)
      throw new HttpError(400, 'Invalid workspace data. Please check your entries.');
    const { revision } = parsed.data;
    let candidate = parsed.data.data;
    if (revision > 0) {
      const previous = await db
        .from('fitmind_workspaces')
        .select('data,revision')
        .eq('user_id', user.id)
        .maybeSingle();
      if (previous.error) throw new HttpError(503, 'Cloud storage is unavailable.');
      if (!previous.data || previous.data.revision !== revision)
        throw new HttpError(409, 'Another tab saved newer data. Reload before saving.');
      // Older open clients must not erase newly restored modules on a save.
      candidate = {
        ...previous.data.data,
        ...candidate,
        profile: {
          ...previous.data.data.profile,
          ...(candidate.profile as Record<string, unknown>),
        },
      };
    }
    const validated = workspaceSchema.safeParse(candidate);
    if (!validated.success)
      throw new HttpError(400, 'Invalid workspace data. Please check your entries.');
    const data = validated.data;
    if (revision === 0) {
      const result = await db
        .from('fitmind_workspaces')
        .insert({ user_id: user.id, data, revision: 1 })
        .select('revision')
        .single();
      if (result.error?.code === '23505')
        throw new HttpError(409, 'Another tab saved newer data. Reload before saving.');
      if (result.error)
        throw new HttpError(503, 'Cloud save failed. Your changes have not been saved.');
      return NextResponse.json({ revision: 1 });
    }
    const result = await db
      .from('fitmind_workspaces')
      .update({ data, revision: revision + 1 })
      .eq('user_id', user.id)
      .eq('revision', revision)
      .select('revision')
      .maybeSingle();
    if (result.error)
      throw new HttpError(503, 'Cloud save failed. Your changes have not been saved.');
    if (!result.data)
      throw new HttpError(409, 'Another tab saved newer data. Reload before saving.');
    return NextResponse.json(result.data);
  } catch (error) {
    return apiError(error);
  }
}
