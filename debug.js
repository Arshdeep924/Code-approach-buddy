require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function test() {
  try {
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-pro',
      contents: [{ role: 'user', parts: [{ text: 'Say hello' }] }],
      temperature: 0,
      maxOutputTokens: 100,
    });
    console.log("Full Gemini response:", JSON.stringify(response, null, 2));
  } catch (err) {
    console.error("Gemini API error full:", err);
    try { console.error(err?.response?.data); } catch(e){ }
  }
}

test();
