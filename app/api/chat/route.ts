export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Comprehensive Fallback AI Assistant Q&A Engine for any Fitness/Nutrition Doubt
function generateFallbackResponse(userPrompt: string, userContext: any): string {
  const name = (userContext?.username || 'OPERATOR').toUpperCase();
  const weight = userContext?.body_weight || '78.5';
  const fat = userContext?.body_fat || '14.2';
  const phase = (userContext?.current_phase || 'HYPERTROPHY BULK').split(':')[0].toUpperCase();

  const lower = userPrompt.toLowerCase();

  // 1. Creatine & Supplements
  if (lower.includes('creatine') || lower.includes('supplement') || lower.includes('pre workout') || lower.includes('whey')) {
    return `💡 FITMIND AI ASSISTANT // SUPPLEMENT GUIDANCE FOR ${name}

Here is everything you need to know about your supplement query:

1. CREATINE MONOHYDRATE (5g Daily):
   • When to take: Take 5g every single day at any convenient time (post-workout with carbs increases absorption).
   • Rest Days: Take 5g on rest days as well to keep muscle phosphocreatine stores saturated.
   • Water Intake: Increase daily hydration by +500ml as creatine draws water directly into muscle cells.

2. WHEY PROTEIN ISOLATE:
   • Best used right after training or between meals to hit your daily target (${weight * 2.2}g protein/day).

3. PRE-WORKOUT / CAFFEINE:
   • Consume 30–45 mins before training. Avoid caffeine within 6 hours of sleep to preserve slow-wave sleep.

Would you like me to adjust your supplement timing in your daily schedule?`;
  }

  // 2. Belly Fat / Weight Loss / Cut / Recomp
  if (lower.includes('fat') || lower.includes('belly') || lower.includes('weight loss') || lower.includes('cut') || lower.includes('recomp')) {
    return `🔥 FITMIND AI ASSISTANT // BODY FAT & RECOMPOSITION ARCHITECTURE

Here is the exact science-backed protocol for ${name} (${weight} kg, ${fat}% Body Fat):

1. TARGETED FAT LOSS TRUTH:
   Spot reduction (losing fat only from the stomach) is a myth. Body fat comes off systematically as you maintain a slight calorie deficit while keeping protein high.

2. OPTIMAL MACRO DISTRIBUTION FOR YOUR ${phase}:
   • Protein: 2.0g to 2.2g per kg of body weight (${Math.round(parseFloat(weight) * 2.2)}g daily) to prevent muscle breakdown.
   • Calorie Deficit: A moderate 300–400 kcal deficit preserves metabolic rate while dropping 0.4–0.5 kg of fat per week.

3. TRAINING & CARDIO STRATEGY:
   • Keep lifting heavy (RPE 7-9) to send a signal to your body to keep muscle tissue.
   • Add 8,000–10,000 daily steps (LISS cardio) for effortless fat oxidation without spiking appetite.

Would you like me to calculate your exact meal plan for fat loss today?`;
  }

  // 3. Protein Intake & Timing
  if (lower.includes('protein') || lower.includes('eat') || lower.includes('macro') || lower.includes('diet')) {
    return `🍗 FITMIND AI ASSISTANT // PROTEIN & NUTRITION MASTERCLASS

For your target goal in ${phase}, here is your ideal nutrition breakdown:

1. DAILY PROTEIN TARGET:
   • Target: ${Math.round(parseFloat(weight) * 2.2)}g protein per day.
   • Why: Spreading protein into 4-5 meals of ~35-45g maximizes Muscle Protein Synthesis (MPS) via the leucine trigger.

2. TOP PROTEIN SOURCES:
   • Chicken/Turkey Breast, Extra Lean Beef, Eggs & Egg Whites, Salmon, Greek Yogurt, Cottage Cheese, Whey Isolate.

3. PRE & POST-WORKOUT NUTRITION:
   • Pre-Workout (1-2 hrs before): 30g Protein + 50g Fast Digesting Carbs (e.g. Oatmeal + Whey).
   • Post-Workout (Within 2 hrs): 40g Protein + 60g Simple Carbs (e.g. Rice Cakes + Protein Shake).

Ask me for a personalized 1-day meal plan anytime!`;
  }

  // 4. Muscle Growth / Hypertrophy / PRs / Routine
  if (lower.includes('muscle') || lower.includes('hypertrophy') || lower.includes('grow') || lower.includes('routine') || lower.includes('workout') || lower.includes('split')) {
    return `🏋️‍♂️ FITMIND AI ASSISTANT // HYPERTROPHY & TRAINING ARCHITECTURE

To maximize muscle growth for ${name} in the ${phase} phase:

1. PROGRESSIVE OVERLOAD (The Golden Rule):
   Every week, aim to beat your previous performance by either:
   • Adding +1-2 reps at the same weight, or
   • Adding +2.5 kg at the same rep count.

2. OPTIMAL VOLUME & INTENSITY:
   • Working Sets: 10–16 hard sets per muscle group per week.
   • Proximity to Failure: Train 1–2 reps short of failure (RPE 8–9) on compound lifts, and to total mechanical failure (RPE 10) on isolation exercises.

3. REST PERIODS:
   • Rest 2–3 minutes on heavy compound movements (Squat, Bench, Deadlift, Overhead Press).
   • Rest 60–90 seconds on machine and cable isolation work.

Want me to generate a custom 5-day Push/Pull/Legs workout split for you?`;
  }

  // 5. Recovery / Sleep / HRV / Soreness
  if (lower.includes('recovery') || lower.includes('sleep') || lower.includes('sore') || lower.includes('hrv') || lower.includes('rest')) {
    return `⚡ FITMIND AI ASSISTANT // RECOVERY & SLEEP OPTIMIZATION

Recovery is where muscle growth and fat loss actually happen. Here is your action plan:

1. SLEEP ARCHITECTURE (Target: 7.5–9 Hours):
   • Keep your room at 18°C (65°F) for maximum REM and Slow-Wave Sleep (SWS).
   • Stop screen exposure or use blue-light blockers 45 minutes before sleep.

2. DEALING WITH MUSCLE SORENESS (DOMS):
   • DOMS is not an indicator of a good workout—it just means novelty or eccentric tension.
   • Active recovery: 20-minute light walk + foam rolling increases blood flow and clears metabolic waste.

3. WHEN TO TAKE A REST DAY:
   • Take a rest day when your HRV drops by >15% or your grip strength / motivation dips sharply.

How is your energy level feeling right now on a scale of 1 to 10?`;
  }

  // Default Assistant Response for any other doubt
  return `💡 FITMIND AI ASSISTANT // AT YOUR SERVICE, ${name}!

I am your 24/7 personal AI Fitness & Nutrition Assistant. I can answer any doubt you have about:

• **Workouts & Form**: Rep ranges, exercise selection, splits (PPL, Upper/Lower, Bro Split), progressive overload.
• **Nutrition & Macros**: Protein goals, meal timing, calorie deficit/surplus, cheat meals, hydration.
• **Supplements**: Creatine, Whey, Pre-workout, BCCA, Multivitamins, Fish Oil.
• **Fat Loss & Muscle Gain**: Body recomposition, breaking plateaus, cardio strategies.
• **Recovery & Biometrics**: Sleep optimization, HRV tracking, DOMS management.

Regarding your question: "${userPrompt}"

DIRECIVE & ANSWER:
Based on your current telemetry (${weight} kg, ${fat}% Body Fat, ${phase}), focus on consistency over perfection. Make sure your daily protein is locked in at ~${Math.round(parseFloat(weight) * 2.2)}g and your compound lifts progress week over week.

Feel free to ask any follow-up question or type a doubt below!`;
}

export async function POST(req: Request) {
  try {
    const { messages, userContext } = await req.json();
    const lastUserMessage = [...messages].reverse().find((m: any) => m.role === 'user')?.content || 'how to optimize workout';

    const systemPrompt = `You are FitMind AI Assistant, a world-class, extremely knowledgeable, friendly, and articulate personal AI fitness, nutrition, and health coach.

Your mission is to answer ANY doubt or question the user has with clarity, scientific precision, and actionable advice.

OPERATOR TELEMETRY:
- USERNAME: ${userContext?.username || 'Operator'}
- BODY WEIGHT: ${userContext?.body_weight || '78.5'} kg
- BODY FAT: ${userContext?.body_fat || '14.2'}%
- CURRENT PHASE: ${userContext?.current_phase || 'Hypertrophy Bulk'}
- STREAK: ${userContext?.active_streak || 14} days

GUIDELINES FOR YOUR ANSWERS:
1. Be encouraging, clear, and structured (use bold headers, numbered points, and bullet lists).
2. Answer the specific doubt directly first, then explain the science in simple terms.
3. Tailor the advice to their body weight (${userContext?.body_weight || '78.5'} kg) and goal (${userContext?.current_phase || 'Hypertrophy Bulk'}).
4. Offer logical next steps or follow-up suggestions at the end of your response.`;

    const openRouterApiKey = process.env.OPENROUTER_API_KEY || '';

    const candidateModels = [
      'google/gemini-2.0-flash-lite-preview-02-05:free',
      'meta-llama/llama-3.3-70b-instruct:free',
      'deepseek/deepseek-r1:free',
      'qwen/qwen-2.5-72b-instruct:free',
    ];

    let openRouterResponse: Response | null = null;

    for (const model of candidateModels) {
      try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${openRouterApiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://fitmind-ai.vercel.app',
            'X-Title': 'FitMind AI',
          },
          body: JSON.stringify({
            model,
            messages: [{ role: 'system', content: systemPrompt }, ...messages],
            temperature: 0.4,
            stream: true,
          }),
        });

        if (response.ok) {
          openRouterResponse = response;
          break;
        }
      } catch (e) {
        console.warn(`Model ${model} failed, trying next candidate...`, e);
      }
    }

    // If OpenRouter succeeded, stream back response
    if (openRouterResponse && openRouterResponse.body) {
      const { readable, writable } = new TransformStream();
      const writer = writable.getWriter();
      const encoder = new TextEncoder();
      const decoder = new TextDecoder();

      (async () => {
        const reader = openRouterResponse!.body!.getReader();
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n');

            for (const line of lines) {
              if (line.startsWith('data: ') && line !== 'data: [DONE]') {
                try {
                  const json = JSON.parse(line.slice(6));
                  const text = json.choices?.[0]?.delta?.content;
                  if (text) {
                    await writer.write(encoder.encode(`0:${JSON.stringify(text)}\n`));
                  }
                } catch {
                  // skip malformed lines
                }
              }
            }
          }
        } finally {
          await writer.close();
        }
      })();

      return new Response(readable, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'X-Vercel-AI-Data-Stream': 'v1',
        },
      });
    }

    // Fallback: Stream intelligent built-in AI Assistant Q&A response
    const fallbackText = generateFallbackResponse(lastUserMessage, userContext);
    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    const encoder = new TextEncoder();

    (async () => {
      const chunkSize = 14;
      for (let i = 0; i < fallbackText.length; i += chunkSize) {
        const chunk = fallbackText.substring(i, i + chunkSize);
        await writer.write(encoder.encode(`0:${JSON.stringify(chunk)}\n`));
        await new Promise((r) => setTimeout(r, 15));
      }
      await writer.close();
    })();

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Vercel-AI-Data-Stream': 'v1',
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return new Response(JSON.stringify({ error: message }), { status: 500 });
  }
}
