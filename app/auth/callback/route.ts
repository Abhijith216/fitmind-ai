import { NextResponse } from 'next/server';
import { createClient } from '../../../utils/supabase/server';

export async function GET(request: Request) {
    const { searchParams, origin } = new URL(request.url);
    const code = searchParams.get('code');
    const next = searchParams.get('next') ?? '/';

    if (code) {
        const supabase = await createClient();
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (!error) {
            // Ensure a user_profiles row exists for this user (handles OAuth signups)
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data: existingProfile } = await supabase
                    .from('user_profiles')
                    .select('id')
                    .eq('id', user.id)
                    .single();

                if (!existingProfile) {
                    await supabase.from('user_profiles').upsert({
                        id: user.id,
                        username: user.email?.split('@')[0] || user.user_metadata?.name || 'user',
                        current_phase: 'cutting',
                        body_weight: 80,
                        body_fat: 15,
                        active_streak: 0,
                    }, { onConflict: 'id' });
                }
            }

            return NextResponse.redirect(`${origin}${next}`);
        }
    }

    // Return to login with error
    return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
}
