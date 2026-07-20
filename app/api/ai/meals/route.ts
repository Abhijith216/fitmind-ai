import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { userContext, foodEntries, targetCalories } = await req.json();

    const systemPrompt = `You are FitMind AI, a precision nutritional intelligence engine.
Analyze the operator's food log against their caloric and macro targets.
Return ONLY valid JSON. No markdown, no explanation outside the JSON.`;

    // Summarize food entries
    const logSummary = (foodEntries || [])
      .slice(0, 15)
      .map((e: { food_name?: string; calories?: number; protein?: number; carbs?: number; fat?: number }) =>
        `${e.food_name || 'Unknown'}: ${e.calories || 0}kcal, P:${e.protein || 0}g C:${e.carbs || 0}g F:${e.fat || 0}g`
      )
      .join('\n') || 'No food logged today.';

    const totalCals = (foodEntries || []).reduce((sum: number, e: { calories?: number }) => sum + (e.calories || 0), 0);
    const totalProtein = (foodEntries || []).reduce((sum: number, e: { protein?: number }) => sum + (e.protein || 0), 0);
    const totalCarbs = (foodEntries || []).reduce((sum: number, e: { carbs?: number }) => sum + (e.carbs || 0), 0);
    const totalFat = (foodEntries || []).reduce((sum: number, e: { fat?: number }) => sum + (e.fat || 0), 0);

    const userMessage = `Analyze this athlete's daily nutrition intake vs their targets.

OPERATOR PROFILE:
- Phase: ${userContext?.current_phase}
- Body Weight: ${userContext?.body_weight}kg
- Caloric Target: ${targetCalories || 2500}kcal
- Protein Target: ~${Math.round((userContext?.body_weight || 80) * 2.2)}g (2.2g/kg bodyweight)

TODAY'S LOG (${foodEntries?.length || 0} entries):
${logSummary}

TOTALS SO FAR:
- Calories: ${totalCals}kcal / ${targetCalories || 2500}kcal
- Protein: ${totalProtein}g
- Carbs: ${totalCarbs}g
- Fat: ${totalFat}g

Return a JSON object with exactly this structure:
{
  "status": "ON_TRACK" | "DEFICIT" | "SURPLUS" | "CRITICAL",
  "headline": "One ultra-specific, data-driven sentence about their nutrition status today. Include numbers. Max 20 words.",
  "protein_gap": "Specific protein gap analysis with food recommendation. E.g.: 'You are 55g short. Add 250g grilled chicken breast post-workout.' Max 25 words.",
  "calorie_gap": "Specific calorie balance note. Include exact number and a concrete food fix. Max 25 words.",
  "priority_food": "One specific food item they should eat right now with exact quantity and macro breakdown. Max 20 words.",
  "timing_note": "Meal timing recommendation based on their phase and current intake. Max 20 words."
}

Be brutally specific. Include grams and food names. Return ONLY the JSON.`;

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://fitmind-ai.vercel.app',
        'X-Title': 'FitMind AI',
      },
      body: JSON.stringify({
        model: 'nvidia/llama-3.1-nemotron-70b-instruct',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      return NextResponse.json({ error }, { status: response.status });
    }

    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content || '{}';
    const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
    const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
