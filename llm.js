// llm.js — Gemini (Google GenAI SDK) implementation
require('dotenv').config();
const { GoogleGenAI } = require('@google/genai'); // make sure @google/genai is installed

// Create client with API key
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

async function callLLM(problem) {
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

    // Correct extraction path based on SDK response shape
    const text = response?.candidates?.[0]?.content?.parts?.[0]?.text || '';

    // Extract the labeled sections robustly
    let brute = '', optimal = '';
    const bruteMatch = text.match(/BRUTE\s*FORCE\s*SOLUTION:\s*([\s\S]*?)(?=(OPTIMAL\s*SOLUTION:|$))/i);
    const optimalMatch = text.match(/OPTIMAL\s*SOLUTION:\s*([\s\S]*)/i);

    if (bruteMatch) brute = bruteMatch[1].trim();
    if (optimalMatch) optimal = optimalMatch[1].trim();

    // Fallback: if not found, return full text as 'brute' and empty optimal
    if (!brute && !optimal) {
      return { brute: text || 'No output', optimal: '' };
    }

    return {
      brute: brute || 'No brute solution found',
      optimal: optimal || 'No optimal solution found'
    };
  } catch (err) {
    console.error('Gemini API error (full):', err);
    try { console.error('Gemini response data:', err?.response?.data || err?.cause || '<no response>'); } catch(e) {}
    return { brute: 'Error', optimal: 'Error' };
  }
}

module.exports = { callLLM };
