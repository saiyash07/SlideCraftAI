/**
 * Safely parses JSON returned by an LLM, handling markdown code fences,
 * surrounding prose, and minor formatting issues.
 */
export function parseModelJson(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Empty response received from AI model.');
  }

  const trimmed = rawText
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .trim();

  // 1. Direct parse
  try {
    return JSON.parse(trimmed);
  } catch {
    // continue to recovery strategies
  }

  // 2. Strip ```json ... ``` or ``` ... ``` fences
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenceMatch && fenceMatch[1]) {
    try {
      return JSON.parse(fenceMatch[1].trim());
    } catch {
      // continue
    }
  }

  // 3. Extract outermost JSON object or array
  const firstBrace = trimmed.indexOf('{');
  const firstBracket = trimmed.indexOf('[');
  let startIdx = -1;
  let endChar = '}';

  if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
    startIdx = firstBrace;
    endChar = '}';
  } else if (firstBracket !== -1) {
    startIdx = firstBracket;
    endChar = ']';
  }

  if (startIdx !== -1) {
    const lastIdx = trimmed.lastIndexOf(endChar);
    if (lastIdx > startIdx) {
      const candidate = trimmed
        .slice(startIdx, lastIdx + 1)
        .replace(/,\s*([}\]])/g, '$1');
      try {
        return JSON.parse(candidate);
      } catch (err) {
        throw new Error(`Malformed JSON structure from AI model: ${err.message}`);
      }
    }
  }

  throw new Error('Could not locate valid JSON in AI model response.');
}
