export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const { userContext } = await req.json();

    const name = userContext?.username || 'Operator';
    const phase = userContext?.current_phase || 'Hypertrophy Bulk';

    return new Response(
      JSON.stringify({
        directive: `Today is a high-readiness day for ${name}. Complete your Pull workout, consume 220g of protein, and hit 3.5L hydration to maximize lean hypertrophy. Target recomposition goal in ~18 days.`,
        warning: `Protein intake was -18g below target yesterday. Prioritize 45g protein for your next meal.`,
        priority: `Execute heavy Barbell Deadlifts (5x5 @ 140kg) during today's session.`,
        phase_tip: `Keep resting 2.5 minutes between heavy compound working sets to sustain peak force production.`,
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return new Response(JSON.stringify({ error: message }), { status: 500 });
  }
}
