require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function listModels() {
  try {
    const response = await ai.models.list();
    console.log("Available models:\n", JSON.stringify(response, null, 2));
  } catch (err) {
    console.error("Error listing models:", err);
  }
}

listModels();
