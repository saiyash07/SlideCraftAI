import cors from 'cors';
import express from 'express';
import { env, isAiConfigured, isGeminiConfigured, isGroqConfigured } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import apiRoutes from './routes/api.js';

const app = express();

app.use(
  cors({
    origin: [env.clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);
app.use(express.json({ limit: '12mb' }));

app.use('/api', apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.port, () => {
  // Tell the developer clearly which AI provider will write the slides (never print the key itself).
  const providers = [
    isGeminiConfigured() ? `Gemini (${env.geminiModel})` : null,
    isGroqConfigured() ? `Groq (${env.groqModel})` : null,
  ].filter(Boolean);
  console.log(`[SlideCraft AI Server] Running on http://localhost:${env.port}`);
  console.log(
    isAiConfigured()
      ? `[SlideCraft AI Server] Live AI enabled: ${providers.join(' -> ')}`
      : '[SlideCraft AI Server] WARNING: no GEMINI_API_KEY or GROQ_API_KEY found in server/.env — slides will use offline templates.'
  );
});
