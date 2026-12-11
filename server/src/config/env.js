import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  port: Number(process.env.PORT) || 5001,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim(),
  groqApiKey: (process.env.GROQ_API_KEY || '').trim(),
  groqModel: (process.env.GROQ_MODEL || 'openai/gpt-oss-120b').trim(),
  unsplashAccessKey: (process.env.UNSPLASH_ACCESS_KEY || '').trim(),
  pexelsApiKey: (process.env.PEXELS_API_KEY || '').trim(),
  pixabayApiKey: (process.env.PIXABAY_API_KEY || '').trim(),
  authSecret: (process.env.AUTH_SECRET || 'slidecraft-local-studio-secret-v2').trim(),
};

export function isGeminiConfigured() {
  return Boolean(
    env.geminiApiKey &&
      env.geminiApiKey !== 'your_gemini_api_key_here' &&
      env.geminiApiKey.length > 10
  );
}

export function isGroqConfigured() {
  return Boolean(
    env.groqApiKey &&
      env.groqApiKey !== 'your_groq_api_key_here' &&
      env.groqApiKey.length > 10
  );
}

export function isAiConfigured() {
  return isGeminiConfigured() || isGroqConfigured();
}
