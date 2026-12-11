import { GoogleGenAI } from '@google/genai';
import { env, isAiConfigured, isGeminiConfigured, isGroqConfigured } from '../config/env.js';
import { parseModelJson } from '../utils/jsonParser.js';
import { estimatePromptQuality } from '../utils/promptScoreUtils.js';
import { buildLanguagePromptInstruction, getDepthProfile, getLanguageConfig } from './languageService.js';
import { gatherTopicResearch } from './researchService.js';

let cachedClient = null;
export function getGeminiClient() {
  if (!isGeminiConfigured()) return null;
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey: env.geminiApiKey });
  }
  return cachedClient;
}

let geminiDisabledForSession = false;

export async function callGroqJson(prompt, temperature = 0.35) {
  if (!isGroqConfigured()) {
    throw new Error('Groq API key is not configured.');
  }

  const candidateModels = Array.from(
    new Set([
      env.groqModel,
      'openai/gpt-oss-120b',
      'qwen/qwen3.8-27b',
      'openai/gpt-oss-20b',
      'llama-3.3-70b-versatile',
      'llama-3.1-8b-instant',
    ].filter(Boolean))
  );

  let lastError = null;
  for (let m = 0; m < candidateModels.length; m++) {
    const model = candidateModels[m];
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.groqApiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: 'You are an expert presentation architect. Always respond with valid JSON only.' },
          { role: 'user', content: prompt },
        ],
      }),
    });

    if (res.ok) {
      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content || '';
      return parseModelJson(content);
    }

    const errText = await res.text();
    lastError = new Error(`Groq API error (${res.status}): ${errText}`);
    // If model_not_found or unsupported json_object, try next candidate model
    // Model missing, or model failed to produce valid JSON -> try the next candidate model
    if (res.status === 404 || errText.includes('model_not_found') || errText.includes('json_validate_failed')) {
      continue;
    }
    // Rate limit (free tier tokens-per-minute): wait the time Groq suggests, retry once,
    // and if still limited move on to the next model (each model has its own limit)
    if (res.status === 429) {
      const waitSec = Number(errText.match(/try again in ([\d.]+)s/)?.[1] || 0);
      const alreadyRetried = candidateModels[m - 1] === model;
      if (!alreadyRetried && waitSec > 0 && waitSec <= 30) {
        await new Promise((ok) => setTimeout(ok, Math.ceil(waitSec * 1000) + 500));
        candidateModels.splice(m + 1, 0, model); // retry same model once
      }
      continue;
    }
    throw lastError;
  }

  throw lastError || new Error('No accessible Groq chat model found.');
}

export async function callGeminiJson(prompt, temperature = 0.35) {
  if (isGeminiConfigured() && !geminiDisabledForSession) {
    try {
      const client = getGeminiClient();
      const response = await client.models.generateContent({
        model: env.geminiModel,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature,
        },
      });
      return parseModelJson(response?.text || '');
    } catch (geminiErr) {
      const msg = String(geminiErr?.message || '');
      if (geminiErr?.status === 403 || msg.includes('PERMISSION_DENIED') || msg.includes('free tier is not available')) {
        geminiDisabledForSession = true;
      }
      if (isGroqConfigured()) {
        return await callGroqJson(prompt, temperature);
      }
      throw geminiErr;
    }
  }
  if (isGroqConfigured()) {
    return await callGroqJson(prompt, temperature);
  }
  throw new Error('No AI API key is configured.');
}

export function shouldUseDemo(forceDemo) {
  return Boolean(forceDemo) || !isAiConfigured();
}

export function buildStructuredPromptString(req, research, stage = 3) {
  const depthProfile = getDepthProfile(req.depth);
  const langCfg = getLanguageConfig(req.language);
  const facts = research?.keyFacts?.slice(0, 6) || [];
  const userPoints = research?.userFocusPoints || [];

  if (stage === 1) {
    return `Create a ${req.slideCount}-slide ${req.tone} presentation on "${req.topic}" for ${req.audience} lasting ${req.durationMinutes} minutes in ${langCfg.name}. Content depth: ${depthProfile.name}.`;
  }

  if (stage === 2) {
    return [
      `Act as an expert ${req.topic} specialist and presentation designer creating a ${req.slideCount}-slide (${req.durationMinutes}-min) ${req.tone.toLowerCase()} deck for ${req.audience} in ${langCfg.name}.`,
      `Content Depth (${depthProfile.name}): ${depthProfile.directive}`,
      req.additionalInfo ? `Mandatory User Context: ${req.additionalInfo}` : '',
      facts.length ? `Verified Subject Context: ${facts.slice(0, 3).join(' ')}` : '',
      `Each slide must teach real subject matter with zero meta-commentary and a distinct subtopic.`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    `ROLE & OBJECTIVE: You are an authoritative ${req.topic} educator and visual presentation architect.`,
    `Generate a complete ${req.slideCount}-slide, ${req.durationMinutes}-minute presentation titled naturally for ${req.audience} (~${(
      req.durationMinutes / Math.max(1, req.slideCount)
    ).toFixed(1)} min/slide).`,
    `DEPTH RULE (${depthProfile.name}): ${depthProfile.directive}`,
    buildLanguagePromptInstruction(req.language),
    `STRICT ANTI-META RULE: NEVER write about "this presentation", "this slide explains", or generic outlines. Present actual subject knowledge, mechanisms, statistics, examples, and clear takeaways.`,
    userPoints.length > 0
      ? `USER CONTEXT & PRIORITIES (must appear prominently): ${userPoints.join(' | ')}`
      : '',
    facts.length > 0 ? `GROUNDED RESEARCH FACTS:\n- ${facts.join('\n- ')}` : '',
    `VISUAL & DIAGRAM ARCHITECTURE: Every slide needs a specific descriptive internet photograph query matching THAT slide's exact subtopic, plus native diagrams/charts/tables where data or processes occur.`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

export async function analyseRequirements(requirements, { forceDemo = false } = {}) {
  const research = await gatherTopicResearch({
    topic: requirements.topic,
    additionalInfo: requirements.additionalInfo || requirements.additionalInstructions,
    objective: requirements.objective,
    language: requirements.language,
    audience: requirements.audience,
  });

  const buildFallbackAnalysis = () => {
    const pace = (requirements.durationMinutes / Math.max(1, requirements.slideCount)).toFixed(1);
    const keyPillars = [
      ...(research.userFocusPoints || []).slice(0, 3),
      `${requirements.topic}: Core Principles & Real-World Evidence`,
      `Practical Applications & Impact for ${requirements.audience}`,
      'Challenges, Global Context & Key Takeaways',
    ].slice(0, 5);

    return {
      coreObjective: requirements.objective,
      keyPillars,
      recommendedStructure: Array.from({ length: requirements.slideCount }, (_, i) => {
        if (i === 0) return `Cover & Framing: ${requirements.topic}`;
        if (i === requirements.slideCount - 1) return `Conclusion & Strategic Takeaways`;
        return `Focused Subtopic ${i}: ${keyPillars[(i - 1) % keyPillars.length]}`;
      }),
      pacingNote: `${pace} min per slide across ${requirements.slideCount} slides (${requirements.depth} depth in ${requirements.language}).`,
      researchStatus: research.researchStatus,
      sources: research.sources,
      keyFacts: research.keyFacts,
    };
  };

  if (shouldUseDemo(forceDemo)) {
    return buildFallbackAnalysis();
  }

  const systemPrompt = `You are a presentation architect. Analyse the request + research context and return JSON ONLY:
{
  "coreObjective": string,
  "keyPillars": string[],
  "recommendedStructure": string[],
  "pacingNote": string
}
Target Language for values: ${requirements.language}.
Requirements: ${JSON.stringify(requirements)}
Research Key Facts: ${JSON.stringify(research.keyFacts)}`;

  try {
    const parsed = await callGeminiJson(systemPrompt, 0.25);
    return {
      ...parsed,
      researchStatus: research.researchStatus,
      sources: research.sources,
      keyFacts: research.keyFacts,
    };
  } catch (err) {
    console.warn('[SlideCraft AI] AI brief analysis fell back to research synthesis:', err?.message || err);
    return buildFallbackAnalysis();
  }
}

export async function generateInitialPrompt(requirements, brief, { forceDemo = false } = {}) {
  const research = brief?.sources ? brief : await gatherTopicResearch(requirements);
  const buildFallbackV1 = () => {
    const prompt = buildStructuredPromptString(requirements, research, 1);
    return {
      version: 1,
      stageLabel: 'Initial Prompt (V1)',
      prompt,
      scores: estimatePromptQuality(prompt, requirements),
      critique: [
        'Establishes topic, slide count, depth, and target language.',
        'Lacks grounded research facts and per-slide visual layout directives.',
      ],
    };
  };

  if (shouldUseDemo(forceDemo)) {
    return buildFallbackV1();
  }

  try {
    const prompt = await callGeminiJson(
      `Return JSON {"prompt": string, "critique": string[]} writing a concise initial prompt (V1) for ${JSON.stringify(
        requirements
      )}.`,
      0.3
    );
    const text = String(prompt.prompt || buildStructuredPromptString(requirements, research, 1));
    return {
      version: 1,
      stageLabel: 'Initial Prompt (V1)',
      prompt: text,
      scores: estimatePromptQuality(text, requirements),
      critique: Array.isArray(prompt.critique) ? prompt.critique : [],
    };
  } catch {
    return buildFallbackV1();
  }
}

export async function improvePromptStage(
  requirements,
  brief,
  previousPrompt,
  targetStage = 2,
  { forceDemo = false } = {}
) {
  const stage = targetStage === 3 ? 3 : 2;
  const research = brief?.sources ? brief : await gatherTopicResearch(requirements);

  const buildFallbackStage = () => {
    const prompt = buildStructuredPromptString(requirements, research, stage);
    return {
      version: stage,
      stageLabel: stage === 2 ? 'Refined Prompt (V2)' : 'Optimised Studio Prompt (V3)',
      prompt,
      scores: estimatePromptQuality(prompt, requirements),
      critique:
        stage === 2
          ? ['Injects depth rules, user context, and anti-meta instruction.']
          : ['Adds strict language enforcement, grounded facts, and per-slide visual queries.'],
    };
  };

  if (shouldUseDemo(forceDemo)) {
    return buildFallbackStage();
  }

  try {
    const instruction = `Refine this presentation prompt to Stage ${stage}. Return JSON {"prompt": string, "critique": string[]}.
Previous Prompt: ${previousPrompt}
Requirements: ${JSON.stringify(requirements)}
Research Facts: ${JSON.stringify(research.keyFacts || [])}`;
    const res = await callGeminiJson(instruction, 0.3);
    const text = String(res.prompt || buildStructuredPromptString(requirements, research, stage));
    return {
      version: stage,
      stageLabel: stage === 2 ? 'Refined Prompt (V2)' : 'Optimised Studio Prompt (V3)',
      prompt: text,
      scores: estimatePromptQuality(text, requirements),
      critique: Array.isArray(res.critique) ? res.critique : [],
    };
  } catch {
    return buildFallbackStage();
  }
}
