import { NextResponse } from 'next/server';
import { createClient } from '../../../utils/supabase/server';

// Temporary debug endpoint — DELETE after fixing the issue
// Visit: http://localhost:3000/api/debug-db
export async function GET() {
  const results: Record<string, unknown> = {};

  try {
    const supabase = await createClient();

    // 1. Check if we can reach the database at all
    const { data: authUser, error: authError } = await supabase.auth.getUser();
    results.auth = authError
      ? { error: authError.message, code: authError.code }
      : { userId: authUser?.user?.id, email: authUser?.user?.email };

    // 2. Check if user_profiles table exists and is accessible
    const { data: profiles, error: profilesError } = await supabase
      .from('user_profiles')
      .select('id')
      .limit(1);
    results.user_profiles_table = profilesError
      ? { error: profilesError.message, code: profilesError.code, details: profilesError.details, hint: profilesError.hint }
      : { accessible: true, rowCount: profiles?.length ?? 0 };

    // 3. If we have a user, try to read their profile
    if (authUser?.user?.id) {
      const { data: myProfile, error: myProfileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', authUser.user.id)
        .single();
      results.my_profile = myProfileError
        ? { error: myProfileError.message, code: myProfileError.code, details: myProfileError.details, hint: myProfileError.hint }
        : { exists: true, data: myProfile };

      // 4. If no profile, try inserting one
      if (myProfileError?.code === 'PGRST116') {
        const { data: insertedProfile, error: insertError } = await supabase
          .from('user_profiles')
          .upsert({
            id: authUser.user.id,
            username: authUser.user.email?.split('@')[0] || 'testuser',
            current_phase: 'cutting',
            body_weight: 80,
            body_fat: 15,
            active_streak: 0,
          }, { onConflict: 'id' })
          .select()
          .single();
        results.profile_insert = insertError
          ? { error: insertError.message, code: insertError.code, details: insertError.details, hint: insertError.hint }
          : { success: true, data: insertedProfile };
      }
    }

    // 5. Check all tables exist
    for (const table of ['body_stats', 'food_entries', 'scheduled_protocols', 'exercise_library']) {
      const { error } = await supabase.from(table).select('id').limit(0);
      results[`table_${table}`] = error
        ? { error: error.message, code: error.code }
        : { accessible: true };
    }

  } catch (e: unknown) {
    results.exception = e instanceof Error ? e.message : String(e);
  }

  return NextResponse.json(results, { status: 200 });
}
