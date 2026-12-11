/**
 * Evaluates a presentation prompt against transparent, rule-based rubric criteria.
 * Note: These are deterministic *estimated* prompt quality scores based on
 * explicit structural signals present in the prompt text (not arbitrary AI numbers).
 */

export const PROMPT_SCORING_CRITERIA = [
  {
    key: 'clarity',
    label: 'Clarity',
    description:
      'Checks for an explicit AI role definition, clear task instruction, unambiguous action verbs, and structured formatting.',
  },
  {
    key: 'specificity',
    label: 'Specificity',
    description:
      'Checks for exact slide count, duration/pacing, bullet count limits, title rules, and concrete output schema constraints.',
  },
  {
    key: 'audienceRelevance',
    label: 'Audience Relevance',
    description:
      'Checks whether target audience, complexity level, language register, and relatable examples are explicitly specified.',
  },
  {
    key: 'logicalOrganisation',
    label: 'Logical Organisation',
    description:
      'Checks for slide-by-slide sequencing guidance, narrative progression (intro -> core -> synthesis -> conclusion), and pacing.',
  },
  {
    key: 'contentCompleteness',
    label: 'Content Completeness',
    description:
      'Checks for speaker notes instructions, explanations, concrete examples, visual/graphic suggestions, and conclusion/reference rules.',
  },
  {
    key: 'repetitionControl',
    label: 'Repetition Control',
    description:
      'Checks for explicit anti-repetition directives, distinct slide-role assignments, and accuracy/filler-avoidance checks.',
  },
];

function scoreSignals(text, patterns) {
  let hits = 0;
  for (const regex of patterns) {
    if (regex.test(text)) hits += 1;
  }
  return hits / patterns.length;
}

export function estimatePromptQuality(promptText = '', requirements = {}) {
  const text = String(promptText || '');
  const lower = text.toLowerCase();
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  const lengthBonus = Math.min(20, Math.round((wordCount / 180) * 20));

  const clarityRatio = scoreSignals(lower, [
    /act as|you are (an?|the)/,
    /objective|goal|purpose/,
    /structure|format|json|slide-by-slide/,
    /role|expert|educator|designer|strategist/,
  ]);

  const specificityRatio = scoreSignals(lower, [
    new RegExp(`\\b${requirements.slideCount || '\\d+'}\\s*slides?\\b`),
    /minute|duration|pacing/,
    /bullet|max(imum)?\s*\d|concise/,
    /title|heading/,
    /schema|fields?|each slide must/,
  ]);

  const audienceRatio = scoreSignals(lower, [
    /audience/,
    requirements.audience
      ? new RegExp(requirements.audience.toLowerCase().split(/\s+/)[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      : /student|professional|general|beginner|advanced/,
    /tone|register|complexity|level/,
    /example|case study|analogy|real-world/,
  ]);

  const organisationRatio = scoreSignals(lower, [
    /sequence|progression|flow|logical/,
    /introduction|background|context/,
    /conclusion|takeaway|summary/,
    /slide\s*1|slide-by-slide|distribution|section/,
  ]);

  const completenessRatio = scoreSignals(lower, [
    /speaker notes?/,
    /explanation|explain/,
    /visual|graphic|diagram|chart/,
    /example|evidence/,
    /reference|source|conclusion/,
  ]);

  const repetitionRatio = scoreSignals(lower, [
    /avoid repetit|no repetit|do not repeat|non-repetitive|unique/,
    /distinct|different angle|no filler|concise/,
    /accuracy|factual|unsupported|verify|check/,
    /every slide contributes|align.*objective/,
  ]);

  const toScore = (ratio, base = 22) =>
    Math.min(98, Math.max(18, Math.round(base + ratio * 58 + lengthBonus)));

  const scores = {
    clarity: toScore(clarityRatio, 24),
    specificity: toScore(specificityRatio, 18),
    audienceRelevance: toScore(audienceRatio, 20),
    logicalOrganisation: toScore(organisationRatio, 18),
    contentCompleteness: toScore(completenessRatio, 16),
    repetitionControl: toScore(repetitionRatio, 14),
  };

  const overall = Math.round(
    Object.values(scores).reduce((sum, val) => sum + val, 0) / 6
  );

  return {
    ...scores,
    overall,
    wordCount,
    isEstimated: true,
    note: 'Estimated prompt quality scores derived deterministically from structural prompt-engineering criteria present in the prompt text.',
  };
}
