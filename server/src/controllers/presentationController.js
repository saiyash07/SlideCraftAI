import { env, isAiConfigured } from '../config/env.js';
import { ApiError, asyncHandler } from '../middleware/errorHandler.js';
import {
  analyseRequirements,
  fixPresentationIssues,
  generateInitialPrompt,
  generatePresentationFromPrompt,
  improvePromptStage,
  regenerateSingleSlide,
} from '../services/aiService.js';
import { PREDEFINED_TEST_CASES } from '../services/demoDataService.js';
import { generatePptxBuffer } from '../services/pptxService.js';
import { estimatePromptQuality, PROMPT_SCORING_CRITERIA } from '../utils/promptScoreUtils.js';
import { validatePresentationContent } from '../utils/validationEngine.js';
import { resolveImagesForDeckSlides, searchImagesForQuery } from '../services/imageService.js';
import { applyCoordinateLayoutToPresentation } from '../services/slideLayoutService.js';

export const getHealth = asyncHandler(async (_req, res) => {
  const aiConfigured = isAiConfigured();
  res.json({
    success: true,
    status: 'ok',
    aiConfigured,
    demoMode: !aiConfigured,
    model: env.geminiModel,
    timestamp: new Date().toISOString(),
  });
});

export const getTestCasesMetadata = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    testCases: PREDEFINED_TEST_CASES,
    scoringCriteria: PROMPT_SCORING_CRITERIA,
  });
});

export const handleAnalyseRequirements = asyncHandler(async (req, res) => {
  const forceDemo = Boolean(req.body?.forceDemo);
  const brief = await analyseRequirements(req.validatedRequirements, { forceDemo });
  res.json({
    success: true,
    brief,
    requirements: req.validatedRequirements,
    scoringCriteria: PROMPT_SCORING_CRITERIA,
  });
});

export const handleGeneratePrompt = asyncHandler(async (req, res) => {
  const forceDemo = Boolean(req.body?.forceDemo);
  const brief = req.body?.brief || null;
  const stage1 = await generateInitialPrompt(req.validatedRequirements, brief, { forceDemo });
  res.json({
    success: true,
    promptData: stage1,
    scoringCriteria: PROMPT_SCORING_CRITERIA,
  });
});

export const handleImprovePrompt = asyncHandler(async (req, res) => {
  const forceDemo = Boolean(req.body?.forceDemo);
  const brief = req.body?.brief || null;
  const targetStage = Number(req.body?.targetStage) === 3 ? 3 : 2;
  const previousPrompt = String(req.body?.previousPrompt || '').trim();

  if (!previousPrompt) {
    throw new ApiError(400, 'previousPrompt is required to perform prompt refinement.');
  }

  const improved = await improvePromptStage(
    req.validatedRequirements,
    brief,
    previousPrompt,
    targetStage,
    { forceDemo }
  );

  res.json({
    success: true,
    promptData: improved,
    scoringCriteria: PROMPT_SCORING_CRITERIA,
  });
});

export const handleScorePrompt = asyncHandler(async (req, res) => {
  const promptText = String(req.body?.prompt || '');
  const requirements = req.body?.requirements || {};
  const scores = estimatePromptQuality(promptText, requirements);
  res.json({
    success: true,
    scores,
    scoringCriteria: PROMPT_SCORING_CRITERIA,
  });
});

export const handleGeneratePresentation = asyncHandler(async (req, res) => {
  const forceDemo = Boolean(req.body?.forceDemo);
  const finalPrompt = String(req.body?.finalPrompt || '').trim();

  if (!finalPrompt || finalPrompt.length < 20) {
    throw new ApiError(400, 'A valid final optimised prompt is required to generate slides.');
  }

  const presentation = await generatePresentationFromPrompt(
    req.validatedRequirements,
    finalPrompt,
    { forceDemo }
  );

  const validation = validatePresentationContent(
    presentation.slides,
    req.validatedRequirements
  );

  res.json({
    success: true,
    presentation,
    validation,
  });
});

export const handleGenerateFullPipeline = asyncHandler(async (req, res) => {
  const forceDemo = Boolean(req.body?.forceDemo);
  const requirements = req.validatedRequirements;

  const brief = await analyseRequirements(requirements, { forceDemo });
  const v1 = await generateInitialPrompt(requirements, brief, { forceDemo });
  const v2 = await improvePromptStage(requirements, brief, v1.prompt, 2, { forceDemo });
  const v3 = await improvePromptStage(requirements, brief, v2.prompt, 3, { forceDemo });
  const presentation = await generatePresentationFromPrompt(requirements, v3.prompt, {
    forceDemo,
  });
  const validation = validatePresentationContent(presentation.slides, requirements);

  res.json({
    success: true,
    brief,
    prompts: { v1, v2, v3 },
    presentation,
    validation,
  });
});

export const handleRegenerateSlide = asyncHandler(async (req, res) => {
  const forceDemo = Boolean(req.body?.forceDemo);
  const slides = Array.isArray(req.body?.slides) ? req.body.slides : [];
  const slideIndex = Number(req.body?.slideIndex);
  const instruction = String(req.body?.instruction || '').trim();

  if (!Number.isInteger(slideIndex) || slideIndex < 0 || slideIndex >= slides.length) {
    throw new ApiError(400, 'Invalid slideIndex provided.');
  }

  const slide = await regenerateSingleSlide(
    req.validatedRequirements,
    slides,
    slideIndex,
    instruction,
    { forceDemo }
  );

  // Send the rewritten slide under "slide" — the editor reads res.slide
  res.json({
    success: true,
    slide,
  });
});

export const handleValidatePresentation = asyncHandler(async (req, res) => {
  const slides = Array.isArray(req.body?.slides) ? req.body.slides : [];
  const requirements = req.body?.requirements || {};

  if (slides.length === 0) {
    throw new ApiError(400, 'At least one slide is required for content validation.');
  }

  const validation = validatePresentationContent(slides, requirements);
  res.json({
    success: true,
    validation,
  });
});

export const handleFixValidation = asyncHandler(async (req, res) => {
  const forceDemo = Boolean(req.body?.forceDemo);
  const slides = Array.isArray(req.body?.slides) ? req.body.slides : [];
  const validationReport = req.body?.validation || null;

  if (slides.length === 0) {
    throw new ApiError(400, 'Slides array is required to fix issues.');
  }

  const fixed = await fixPresentationIssues(
    req.validatedRequirements,
    slides,
    validationReport,
    { forceDemo }
  );

  const updatedValidation = validatePresentationContent(
    fixed.slides,
    req.validatedRequirements
  );

  res.json({
    success: true,
    slides: fixed.slides,
    isDemo: fixed.isDemo,
    mode: fixed.mode,
    validation: updatedValidation,
  });
});

export const handleRunTestCases = asyncHandler(async (req, res) => {
  const forceDemo = Boolean(req.body?.forceDemo);
  const requestedId = req.body?.testCaseId || null;

  const casesToRun = requestedId
    ? PREDEFINED_TEST_CASES.filter((tc) => tc.id === requestedId)
    : PREDEFINED_TEST_CASES;

  if (casesToRun.length === 0) {
    throw new ApiError(404, `Test case "${requestedId}" not found.`);
  }

  const results = [];

  for (const tc of casesToRun) {
    const requirements = {
      topic: tc.topic,
      audience: tc.audience,
      slideCount: tc.slideCount,
      durationMinutes: tc.durationMinutes,
      objective: tc.objective,
      tone: tc.tone,
      complexity: tc.complexity,
      language: tc.language,
      style: 'Clean Modern Academic / SaaS',
      additionalInstructions: '',
    };

    const brief = await analyseRequirements(requirements, { forceDemo });
    const v1 = await generateInitialPrompt(requirements, brief, { forceDemo });
    const v2 = await improvePromptStage(requirements, brief, v1.prompt, 2, { forceDemo });
    const v3 = await improvePromptStage(requirements, brief, v2.prompt, 3, { forceDemo });
    const presentation = await generatePresentationFromPrompt(requirements, v3.prompt, {
      forceDemo,
    });
    const validation = validatePresentationContent(presentation.slides, requirements);

    results.push({
      id: tc.id,
      name: tc.name,
      topic: tc.topic,
      audience: tc.audience,
      durationMinutes: tc.durationMinutes,
      objective: tc.objective,
      requestedSlides: tc.slideCount,
      generatedSlides: presentation.slides.length,
      promptOptimisationStatus:
        v3.scores.overall > v1.scores.overall ? 'OPTIMISED (V1 -> V3)' : 'COMPLETED',
      contentValidationStatus: validation.overallStatus,
      repetitionStatus: validation.repetitionStatus,
      overallResult:
        validation.failedCount === 0
          ? validation.warningCount === 0
            ? 'PASS'
            : 'PASS (WITH WARNINGS)'
          : 'NEEDS REVIEW',
      mode: presentation.mode,
      isDemo: presentation.isDemo,
      prompts: { v1, v2, v3 },
      brief,
      presentation,
      validation,
      executedAt: new Date().toISOString(),
    });
  }

  res.json({
    success: true,
    results,
    executedCount: results.length,
  });
});

export const handleRefreshSlideImages = asyncHandler(async (req, res) => {
  const slides = Array.isArray(req.body?.slides) ? req.body.slides : [];
  const requirements = req.body?.requirements || {};
  if (slides.length === 0) {
    throw new ApiError(400, 'Slides array is required.');
  }
  const topic = String(requirements.topic || '').trim();
  const refreshedRaw = await resolveImagesForDeckSlides(
    slides.map((s) => ({ ...s, imageLocked: false })),
    topic
  );
  const synced = applyCoordinateLayoutToPresentation(
    {
      title: topic || 'Presentation',
      theme: requirements.theme || 'editorial',
      slides: refreshedRaw.map((s) => ({ ...s, elements: undefined })),
    },
    requirements.theme || 'editorial'
  );
  res.json({ success: true, slides: synced.slides });
});

export const handleResolveImages = asyncHandler(async (req, res) => {
  const q = String(req.query?.q || '').trim();
  const topic = String(req.query?.topic || '').trim();
  const limit = Math.min(12, Math.max(1, Number(req.query?.limit) || 8));
  if (!q) {
    return res.json({ success: true, images: [] });
  }
  const images = await searchImagesForQuery(q, limit, topic);
  res.json({ success: true, images });
});

export const handleExportPresentation = asyncHandler(async (req, res) => {
  const { presentation, requirements } = req.body || {};

  if (!presentation || !Array.isArray(presentation.slides) || presentation.slides.length === 0) {
    throw new ApiError(400, 'Presentation slides are required for PPTX export.');
  }

  const buffer = await generatePptxBuffer(presentation, requirements || {});
  const safeName = (presentation.title || requirements?.topic || 'slidecraft-presentation')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);

  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  );
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${safeName || 'presentation'}.pptx"`
  );
  res.send(Buffer.from(buffer));
});
