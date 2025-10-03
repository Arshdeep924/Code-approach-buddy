require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function debug() {
  const problem = "Two Sum";
  const prompt = `You are a concise coding assistant. Given the problem: ${problem}
Provide two approaches:
BRUTE FORCE SOLUTION:
- Short pseudocode
- Complexity
OPTIMAL SOLUTION:
- Short pseudocode
- Complexity
Do NOT provide full code.`;

  try {
    const modelName = process.env.GEMINI_MODEL || 'models/gemini-2.5-pro';
    const response = await ai.models.generateContent({
      model: modelName,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      temperature: 0,
      maxOutputTokens: 600,
    });

    console.log("Full raw response:\n", JSON.stringify(response, null, 2));
    const text = response?.candidates?.[0]?.content?.[0]?.text;
    console.log("\nExtracted text:\n", text);

  } catch (err) {
    console.error('Gemini API error:', err);
  }
}

debug();
