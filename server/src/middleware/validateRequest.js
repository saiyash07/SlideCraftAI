import { ApiError } from './errorHandler.js';

export const VALID_DEPTHS = ['Brief', 'Moderate', 'Detailed', 'Comprehensive'];
export const VALID_LANGUAGES = ['English', 'Hindi', 'Spanish', 'French'];

export function normalizeDepth(rawDepth, rawComplexity) {
  const candidate = String(rawDepth || '').trim().toLowerCase();
  const match = VALID_DEPTHS.find((d) => d.toLowerCase() === candidate);
  if (match) return match;
  const comp = String(rawComplexity || '').trim().toLowerCase();
  if (comp === 'beginner' || comp === 'brief') return 'Brief';
  if (comp === 'advanced' || comp === 'comprehensive') return 'Comprehensive';
  if (comp === 'detailed') return 'Detailed';
  return 'Moderate';
}

export function normalizeLanguage(rawLang) {
  const v = String(rawLang || '').trim().toLowerCase();
  if (v === 'hi' || v === 'hindi' || v === 'हिन्दी') return 'Hindi';
  if (v === 'es' || v === 'spanish' || v === 'español') return 'Spanish';
  if (v === 'fr' || v === 'french' || v === 'français') return 'French';
  return 'English';
}

export function validateRequirementsPayload(req, _res, next) {
  const body = req.body?.requirements || req.body || {};
  const errors = [];

  const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
  const audience = typeof body.audience === 'string' ? body.audience.trim() : 'General Audience';
  const additionalInfo = typeof body.additionalInfo === 'string'
    ? body.additionalInfo.trim()
    : typeof body.additionalInstructions === 'string'
    ? body.additionalInstructions.trim()
    : '';
  const rawObjective = typeof body.objective === 'string' ? body.objective.trim() : '';
  const slideCount = Number(body.slideCount || 8);
  const durationMinutes = Number(body.durationMinutes || Math.max(5, Math.round(slideCount * 1.25)));

  if (!topic || topic.length < 2 || topic.length > 180) {
    errors.push('Presentation Topic is required (2 to 180 characters).');
  }
  if (!audience || audience.length < 2 || audience.length > 120) {
    errors.push('Target Audience is required (2 to 120 characters).');
  }
  if (!Number.isInteger(slideCount) || slideCount < 3 || slideCount > 25) {
    errors.push('Number of Slides must be an integer between 3 and 25.');
  }
  if (!Number.isFinite(durationMinutes) || durationMinutes < 2 || durationMinutes > 180) {
    errors.push('Presentation Duration must be between 2 and 180 minutes.');
  }

  if (errors.length > 0) {
    return next(new ApiError(400, errors[0], { validationErrors: errors }));
  }

  const depth = normalizeDepth(body.depth, body.complexity);
  const language = normalizeLanguage(body.language);
  const objective =
    rawObjective.length >= 4
      ? rawObjective.slice(0, 500)
      : additionalInfo
      ? `Deliver a ${depth.toLowerCase()} presentation on ${topic} for ${audience}, covering: ${additionalInfo.slice(0, 220)}`
      : `Deliver a clear, structured ${depth.toLowerCase()} presentation on ${topic} tailored for ${audience}.`;

  req.validatedRequirements = {
    topic,
    audience,
    slideCount,
    durationMinutes,
    depth,
    complexity: (body.complexity || (depth === 'Brief' ? 'Beginner' : depth === 'Comprehensive' ? 'Advanced' : 'Intermediate')).trim(),
    language,
    objective,
    tone: (body.tone || 'Professional').trim(),
    style: (body.style || 'Editorial Modern Studio').trim(),
    theme: (body.theme || 'editorial').trim(),
    additionalInfo: additionalInfo.slice(0, 1500),
    additionalInstructions: (body.additionalInstructions || additionalInfo || '').trim().slice(0, 1500),
  };

  next();
}
