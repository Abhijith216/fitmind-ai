import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { target, weight, fat, muscle } = await req.json();

    const systemPrompt = `You are FitMind AI's metrics computation engine.
Your goal is to calculate missing body composition values.
Standard Lean Body Mass (LBM) is often roughly equivalent to Muscle Mass output on typical smart scales. 
The mathematical relationship is: Lean Body Mass = Weight * (1 - (Body Fat % / 100)).
Respond ONLY with a JSON object. No explanation.
Example response: { "value": 68.4 }`;

    const userMessage = `Calculate the '${target}' value for an athlete with the following knowns:
Weight: ${weight ? `${weight}kg` : 'Unknown'}
Body Fat: ${fat ? `${fat}%` : 'Unknown'}
Muscle Mass: ${muscle ? `${muscle}kg` : 'Unknown'}

Return the calculated number for '${target}' rounded to 1 decimal place inside JSON.`;

    const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.NVIDIA_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'meta/llama3-70b-instruct',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
        temperature: 0.1,
        response_format: { type: "json_object" },
        stream: false,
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
