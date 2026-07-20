const fs = require('fs');
const env = fs.readFileSync('.env.local', 'utf8');
const keyMatch = env.match(/NVIDIA_API_KEY=(.+)/);
process.env.NVIDIA_API_KEY = keyMatch ? keyMatch[1].trim().replace(/^"|"$/g, '') : '';

async function test() {
  const systemPrompt = `You are FitMind AI's metrics computation engine.
Your goal is to calculate missing body composition values.
Standard Lean Body Mass (LBM) is often roughly equivalent to Muscle Mass output on typical smart scales. 
The mathematical relationship is: Lean Body Mass = Weight * (1 - (Body Fat % / 100)).
Respond ONLY with a JSON object. No explanation.
Example response: { "value": 68.4 }`;

  const userMessage = `Calculate the 'muscle' value for an athlete with the following knowns:
Weight: 80kg
Body Fat: 15%
Muscle Mass: Unknown

Return the calculated number for 'muscle' rounded to 1 decimal place inside JSON.`;

  try {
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

    const data = await response.json();
    console.log(JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Error:", err);
  }
}

test();
