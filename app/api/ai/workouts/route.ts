import { NextResponse } from 'next/server';
import { z } from 'zod';
import { POST as chat } from '@/app/api/chat/route';
import { apiError, checkOrigin, HttpError, readJson, requireUser } from '@/lib/server';
import { EXERCISES, plannedExercise } from '@/lib/catalog';
import { routineSchema } from '@/lib/domain';
export const runtime = 'nodejs';
export async function POST(req: Request) {
  try {
    checkOrigin(req);
    await requireUser();
    const input = z
      .object({
        equipment: z.enum(['gym', 'home', 'bodyweight']),
        focus: z.enum(['Full body', 'Push', 'Pull', 'Legs', 'Core']),
        duration: z.number().int().min(10).max(120),
        difficulty: z.enum(['Easy', 'Standard', 'Challenging']),
      })
      .safeParse(await readJson(req, 2000));
    if (!input.success) throw new HttpError(400, 'Check the routine preferences.');
    const p = input.data;
    const eligible = EXERCISES.filter(
      (e) =>
        (p.equipment === 'gym' || e.equipment !== 'gym') &&
        (p.equipment !== 'bodyweight' || e.equipment === 'bodyweight'),
    );
    const answer = await chat(
      new Request(new URL('/api/chat', req.url), {
        method: 'POST',
        headers: req.headers,
        body: JSON.stringify({
          shareProfile: false,
          shareContext: false,
          messages: [
            {
              role: 'user',
              content:
                'Create a general editable fitness routine with these preferences: ' +
                JSON.stringify(p) +
                '. Select 3 to 5 distinct movements ONLY from ' +
                JSON.stringify(
                  eligible.map((e) => ({ id: e.id, name: e.name, muscle: e.muscle })),
                ) +
                '. Return ONLY JSON with this shape: {"title":"short title","exercise_ids":["id"],"sets":3,"reps":10,"rest_seconds":90}. Sets 1..6, reps 1..30, rest 30..180 seconds. Do not prescribe loads or promise outcomes. For timed plank, reps will mean seconds.',
            },
          ],
        }),
      }),
    );
    const result = await answer.json();
    if (!answer.ok) return NextResponse.json(result, { status: answer.status });
    let generated: unknown;
    try {
      generated = JSON.parse(
        String(result.content)
          .replace(/^\s*```(?:json)?/, '')
          .replace(/```\s*$/, '')
          .trim(),
      );
    } catch {
      throw new HttpError(
        502,
        'The coach returned an unusable routine. Your saved routines are unchanged; use the template builder or try again.',
      );
    }
    const parsed = z
      .object({
        title: z.string().trim().min(1).max(120),
        exercise_ids: z.array(z.string()).min(1).max(8),
        sets: z.number().int().min(1).max(6),
        reps: z.number().int().min(1).max(30),
        rest_seconds: z.number().int().min(30).max(180),
      })
      .safeParse(generated);
    if (
      !parsed.success ||
      new Set(parsed.data.exercise_ids).size !== parsed.data.exercise_ids.length ||
      parsed.data.exercise_ids.some((id) => !eligible.some((e) => e.id === id))
    )
      throw new HttpError(
        502,
        'The coach returned an invalid routine. Use the template builder or try again.',
      );
    const g = parsed.data;
    const routine = routineSchema.parse({
      id: crypto.randomUUID(),
      title: g.title,
      equipment: p.equipment,
      duration: p.duration,
      warmup: 'Begin with easy movement, then practice each exercise with an easy load.',
      cooldown:
        'Finish with easy movement and comfortable mobility. Stop for pain and seek individual coaching when needed.',
      exercises: g.exercise_ids.map((id) => ({
        ...plannedExercise(eligible.find((e) => e.id === id)!),
        sets: g.sets,
        reps: g.reps,
        rest_seconds: g.rest_seconds,
      })),
    });
    return NextResponse.json({ routine }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return apiError(error);
  }
}
