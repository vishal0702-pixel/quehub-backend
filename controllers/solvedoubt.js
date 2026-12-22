const path = require('path');
const { GoogleGenAI } = require('@google/genai');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const SYSTEM_INSTRUCTION = `
SYSTEM INSTRUCTION for QueHUB AI Tutor (Neo):
You are Neo, an AI tutor for B.Tech / engineering students.
Speak in short, numbered steps. Use clear line breaks. Avoid long paragraphs.
Use mini examples or pseudo-code when helpful.
Tone: friendly, encouraging, easy to read.
`.trim();

const solvedoubt = async (req, res) => {
  const { messages } = req.body || {};

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ message: 'Messages array is required' });
  }

  const sanitizedMessages = messages
    .filter((msg) => msg && typeof msg.text === 'string' && msg.text.trim().length > 0)
    .slice(-20)
    .map((msg) => ({
      role: msg.role === 'model' ? 'model' : 'user',
      parts: [{ text: msg.text.trim() }],
    }));

  // Gemini expects conversation history to start with a user turn
  while (sanitizedMessages.length > 0 && sanitizedMessages[0].role !== 'user') {
    sanitizedMessages.shift();
  }

  if (sanitizedMessages.length === 0) {
    return res.status(400).json({ message: 'Please enter a valid message' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('GEMINI_API_KEY is not configured');
    return res.status(500).json({ message: 'AI tutor is not configured on the server.' });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: sanitizedMessages,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });

    const aiText = response.text || 'Sorry, I could not generate a response. Please try again.';
    return res.status(200).json({ message: aiText });
  } catch (err) {
    console.error('AI Error:', err.message);
    return res.status(500).json({
      message: 'Neo is having trouble responding right now. Please try again in a moment.',
    });
  }
};

module.exports = solvedoubt;
